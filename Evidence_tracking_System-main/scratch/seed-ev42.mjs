import dotenv from 'dotenv';
dotenv.config({ path: '.env' });
import crypto from 'node:crypto';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import pg from 'pg';

const { Pool } = pg;

async function main() {
  const rawBytes = Buffer.from('FORENSIC BITSTREAM DISK CAPTURE IMAGE SVR-01: SEIZED OCT 12 2024');
  const sha256 = crypto.createHash('sha256').update(rawBytes).digest('hex');

  // AES-256-GCM matching apps/api/src/utils/encryption.ts
  const ALGORITHM = 'aes-256-gcm';
  const IV_LENGTH = 16;
  const secret = process.env.EVIDENCE_ENCRYPTION_SECRET || process.env.JWT_SECRET || 'ev-default-secure-evidence-vault-master-secret-key-32';
  const key = crypto.createHash('sha256').update(secret).digest();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(rawBytes), cipher.final()]);
  const authTag = cipher.getAuthTag();
  const encryptedBuffer = Buffer.concat([iv, authTag, encrypted]);

  const s3 = new S3Client({
    endpoint: process.env.S3_ENDPOINT || 'http://localhost:9000',
    region: 'us-east-1',
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY || 'evidence_minio_user',
      secretAccessKey: process.env.S3_SECRET_KEY || 'evidence_minio_password'
    },
    forcePathStyle: true
  });

  await s3.send(new PutObjectCommand({
    Bucket: 'evidence-originals',
    Key: 'evidence-originals/INV-2024-089/EV-IMG-0042.enc',
    Body: encryptedBuffer,
    ContentType: 'application/octet-stream'
  }));

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgresql://evidence_user:evidence_password@localhost:5432/evidence_tracker'
  });

  await pool.query(
    `UPDATE evidence_items 
     SET sha256 = $1, is_tampered = false, state = 'IN_CUSTODY'::evidence_state 
     WHERE evidence_number = $2;`,
    [sha256, 'EV-IMG-0042']
  );
  await pool.query(
    'UPDATE evidence_files SET size_bytes = $1 WHERE encrypted_storage_key = $2;',
    [rawBytes.length, 'evidence-originals/INV-2024-089/EV-IMG-0042.enc']
  );
  await pool.end();

  console.log('Successfully re-encrypted and seeded EV-IMG-0042 into S3 and updated DB sha256:', sha256);
}

main().catch(console.error);
