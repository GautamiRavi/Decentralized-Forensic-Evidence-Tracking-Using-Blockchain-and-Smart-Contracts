import { S3Client, HeadBucketCommand, CreateBucketCommand, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const endpoint = process.env.S3_ENDPOINT || 'http://localhost:9000';
const accessKeyId = process.env.S3_ACCESS_KEY || 'evidence_minio_user';
const secretAccessKey = process.env.S3_SECRET_KEY || 'evidence_minio_password';
const bucket = process.env.S3_BUCKET || 'evidence-originals';

console.log('Testing S3 connection:');
console.log('Endpoint:', endpoint);
console.log('Access Key ID:', accessKeyId);
console.log('Bucket:', bucket);

const s3 = new S3Client({
  endpoint,
  region: 'us-east-1',
  credentials: {
    accessKeyId,
    secretAccessKey,
  },
  forcePathStyle: true,
});

async function run() {
  try {
    console.log('Checking bucket with HeadBucket...');
    await s3.send(new HeadBucketCommand({ Bucket: bucket }));
    console.log('Bucket exists!');
  } catch (err) {
    console.log('HeadBucket error:', err.name, err.message, 'HTTP status:', err.$metadata?.httpStatusCode);
    if (err.name === 'NotFound' || err.$metadata?.httpStatusCode === 404) {
      console.log('Creating bucket:', bucket);
      try {
        await s3.send(new CreateBucketCommand({ Bucket: bucket }));
        console.log('Bucket created successfully!');
      } catch (cErr) {
        console.error('CreateBucket error:', cErr);
      }
    }
  }

  // Upload test file
  const testKey = `test-probe-${Date.now()}.txt`;
  const testData = Buffer.from('Forensic Evidence Integrity Test ' + Date.now(), 'utf-8');

  console.log('Uploading test object:', testKey);
  try {
    await s3.send(new PutObjectCommand({
      Bucket: bucket,
      Key: testKey,
      Body: testData,
      ContentType: 'text/plain',
    }));
    console.log('PutObject successful!');

    console.log('Downloading test object...');
    const res = await s3.send(new GetObjectCommand({
      Bucket: bucket,
      Key: testKey,
    }));

    const chunks = [];
    for await (const chunk of res.Body) {
      chunks.push(Buffer.from(chunk));
    }
    const downloaded = Buffer.concat(chunks);
    const matches = Buffer.compare(testData, downloaded) === 0;
    console.log('Downloaded bytes match uploaded bytes:', matches);

    console.log('Cleaning up test object...');
    await s3.send(new DeleteObjectCommand({
      Bucket: bucket,
      Key: testKey,
    }));
    console.log('Test object cleaned up successfully!');
  } catch (err) {
    console.error('Object operation failed:', err);
  }
}

run().catch(console.error);
