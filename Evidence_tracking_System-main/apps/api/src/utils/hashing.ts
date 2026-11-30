import crypto from 'node:crypto';

/**
 * Calculates SHA-256 hash formatted as a 64-character lowercase hex string.
 */
export function calculateSha256(data: Buffer | string): string {
  return crypto.createHash('sha256').update(data).digest('hex').toLowerCase();
}

/**
 * Formats a 64-char hex string (or arbitrary identifier) into a valid 0x-prefixed bytes32 for EVM contracts.
 */
export function toBytes32(hexOrText: string): string {
  const cleaned = hexOrText.startsWith('0x') ? hexOrText.slice(2) : hexOrText;
  if (cleaned.length === 64 && /^[0-9a-fA-F]{64}$/.test(cleaned)) {
    return `0x${cleaned.toLowerCase()}`;
  }
  // If it's a shorter ID or text (like caseNumber 'INV-2024-089'), hash it or pad to 32 bytes
  return `0x${crypto.createHash('sha256').update(hexOrText).digest('hex').toLowerCase()}`;
}
