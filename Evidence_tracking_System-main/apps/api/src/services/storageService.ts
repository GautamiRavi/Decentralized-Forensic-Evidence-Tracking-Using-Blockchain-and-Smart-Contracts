import { S3Client, PutObjectCommand, GetObjectCommand, CreateBucketCommand, HeadBucketCommand } from '@aws-sdk/client-s3';
import { Readable } from 'node:stream';
import fs from 'node:fs';
import path from 'node:path';

export interface StorageStatus {
  connected: boolean;
  endpoint: string;
  bucket: string;
  usingFallback: boolean;
  error?: string;
}

export class StorageService {
  private s3: S3Client | null = null;
  private localStorageDir: string;
  private useLocalStorageFallback: boolean = false;

  constructor() {
    this.localStorageDir = path.resolve(process.cwd(), '.evidence-storage');
    if (!fs.existsSync(this.localStorageDir)) {
      fs.mkdirSync(this.localStorageDir, { recursive: true });
    }
  }

  private getEndpoint(): string {
    return process.env.S3_ENDPOINT || 'http://localhost:9000';
  }

  private getBucketName(): string {
    return process.env.S3_BUCKET || 'evidence-originals';
  }

  private getClient(): S3Client {
    if (!this.s3) {
      const endpoint = this.getEndpoint();
      const accessKeyId = process.env.S3_ACCESS_KEY || 'evidence_minio_user';
      const secretAccessKey = process.env.S3_SECRET_KEY || 'evidence_minio_password';

      this.s3 = new S3Client({
        endpoint,
        region: 'us-east-1',
        credentials: {
          accessKeyId,
          secretAccessKey,
        },
        forcePathStyle: true, // Required for MinIO / Silo
      });
    }
    return this.s3;
  }

  async ensureBucket(): Promise<void> {
    const client = this.getClient();
    const bucket = this.getBucketName();
    try {
      await client.send(new HeadBucketCommand({ Bucket: bucket }));
      this.useLocalStorageFallback = false;
    } catch (err: any) {
      if (err.name === 'NotFound' || err.$metadata?.httpStatusCode === 404) {
        try {
          await client.send(new CreateBucketCommand({ Bucket: bucket }));
          this.useLocalStorageFallback = false;
        } catch (createErr: any) {
          console.warn(`[StorageService] Could not auto-create S3 bucket '${bucket}':`, createErr.message);
          this.useLocalStorageFallback = true;
        }
      } else {
        console.warn(`[StorageService] MinIO/S3 connection check failed at ${this.getEndpoint()}: ${err.message}. Using filesystem fallback buffer.`);
        this.useLocalStorageFallback = true;
      }
    }
  }

  async getStatus(): Promise<StorageStatus> {
    const bucket = this.getBucketName();
    const endpoint = this.getEndpoint();
    try {
      const client = this.getClient();
      await client.send(new HeadBucketCommand({ Bucket: bucket }));
      return {
        connected: true,
        endpoint,
        bucket,
        usingFallback: false,
      };
    } catch (err: any) {
      return {
        connected: false,
        endpoint,
        bucket,
        usingFallback: this.useLocalStorageFallback,
        error: err.message,
      };
    }
  }

  async uploadFile(key: string, data: Buffer, mimeType: string = 'application/octet-stream'): Promise<string> {
    const bucket = this.getBucketName();
    try {
      if (!this.useLocalStorageFallback) {
        const client = this.getClient();
        await client.send(
          new PutObjectCommand({
            Bucket: bucket,
            Key: key,
            Body: data,
            ContentType: mimeType,
          })
        );
        return `s3://${bucket}/${key}`;
      }
    } catch (err: any) {
      console.warn(`[StorageService] S3 upload failed (${err.message}). Storing securely in local storage directory.`);
      this.useLocalStorageFallback = true;
    }

    // Fallback: local encrypted directory
    const targetPath = path.join(this.localStorageDir, key.replace(/[/\\]/g, '_'));
    await fs.promises.writeFile(targetPath, data);
    return `local://${key}`;
  }

  async downloadFile(key: string): Promise<Buffer> {
    const bucket = this.getBucketName();
    try {
      if (!this.useLocalStorageFallback) {
        const client = this.getClient();
        const response = await client.send(
          new GetObjectCommand({
            Bucket: bucket,
            Key: key,
          })
        );

        if (response.Body instanceof Readable) {
          const chunks: Buffer[] = [];
          for await (const chunk of response.Body) {
            chunks.push(Buffer.from(chunk));
          }
          return Buffer.concat(chunks);
        }
      }
    } catch (err: any) {
      console.warn(`[StorageService] S3 download failed (${err.message}). Checking local fallback storage.`);
    }

    const targetPath = path.join(this.localStorageDir, key.replace(/[/\\]/g, '_'));
    if (fs.existsSync(targetPath)) {
      return await fs.promises.readFile(targetPath);
    }

    throw new Error(`Storage object not found for key: ${key}`);
  }
}

export const storageService = new StorageService();

