import crypto from 'node:crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16;
const AUTH_TAG_LENGTH = 16;
const KEY_REF = 'ev_master_key_v1';

function getMasterKey(): Buffer {
  const secret = process.env.EVIDENCE_ENCRYPTION_SECRET || process.env.JWT_SECRET || 'ev-default-secure-evidence-vault-master-secret-key-32';
  return crypto.createHash('sha256').update(secret).digest();
}

export interface EncryptedPayload {
  encryptedBuffer: Buffer;
  keyReference: string;
}

/**
 * Encrypts a buffer using AES-256-GCM.
 * Output format: [16-byte IV][16-byte Auth Tag][Ciphertext]
 */
export function encryptFileBuffer(data: Buffer): EncryptedPayload {
  const iv = crypto.randomBytes(IV_LENGTH);
  const key = getMasterKey();
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  const encrypted = Buffer.concat([cipher.update(data), cipher.final()]);
  const authTag = cipher.getAuthTag();

  const finalBuffer = Buffer.concat([iv, authTag, encrypted]);

  return {
    encryptedBuffer: finalBuffer,
    keyReference: KEY_REF,
  };
}

/**
 * Decrypts a buffer encrypted with AES-256-GCM.
 * Expects input format: [16-byte IV][16-byte Auth Tag][Ciphertext]
 */
export function decryptFileBuffer(data: Buffer): Buffer {
  if (data.length < IV_LENGTH + AUTH_TAG_LENGTH) {
    throw new Error('Invalid encrypted payload: buffer too short');
  }

  const iv = data.subarray(0, IV_LENGTH);
  const authTag = data.subarray(IV_LENGTH, IV_LENGTH + AUTH_TAG_LENGTH);
  const ciphertext = data.subarray(IV_LENGTH + AUTH_TAG_LENGTH);

  const key = getMasterKey();
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);

  return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
}
