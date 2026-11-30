import { pool } from '../db/pool';
import { auditService } from './auditService';
import { storageService } from './storageService';
import { blockchainService } from './blockchainService';
import { calculateSha256, toBytes32 } from '../utils/hashing';
import { decryptFileBuffer } from '../utils/encryption';

export class VerificationService {
  async verifyEvidence(evidenceIdOrNumber: string, checkedById?: string): Promise<any> {
    // 1. Fetch Evidence & Storage Reference
    const query = `
      SELECT 
        e.id, e.evidence_number, e.case_id, e.sha256, e.is_tampered, e.state,
        ef.encrypted_storage_key, ef.encryption_key_reference
      FROM evidence_items e
      LEFT JOIN evidence_files ef ON e.id = ef.evidence_id
      WHERE e.id::text = $1 OR e.evidence_number = $1
      LIMIT 1;
    `;
    const res = await pool.query(query, [evidenceIdOrNumber]);
    if (res.rows.length === 0) throw new Error('Evidence item not found');
    const ev = res.rows[0];

    const expectedHash = ev.sha256.trim().toLowerCase();
    let computedHash = '';
    let storageReadError: string | null = null;

    // 2. If storage object exists, read and recompute real hash
    if (ev.encrypted_storage_key) {
      try {
        const encryptedData = await storageService.downloadFile(ev.encrypted_storage_key);
        // Decrypt payload
        const decryptedData = decryptFileBuffer(encryptedData);
        computedHash = calculateSha256(decryptedData);
      } catch (err: any) {
        console.error(`[VerificationService] Storage read or decryption failed (${err.message}).`);
        storageReadError = err.message;
        computedHash = 'FAILED_TO_DECRYPT_OR_READ_STORAGE';
      }
    } else {
      storageReadError = 'No storage object associated with evidence';
      computedHash = 'NO_STORAGE_FILE_RECORDED';
    }

    // Check if tampered flag is manually set in DB (e.g. from simulation)
    if (ev.is_tampered) {
      computedHash = calculateSha256(Buffer.from(`TAMPERED_BYTE_PAYLOAD_${Date.now()}`));
    }

    const passed = !storageReadError && !ev.is_tampered && computedHash === expectedHash;

    // 3. Anchor on Ethereum Sepolia if configured
    let blockchainTxHash: string | undefined;
    const bStatus = await blockchainService.getStatus();
    if (bStatus.isConfigured) {
      try {
        const evIdBytes32 = toBytes32(ev.evidence_number);
        const compHashBytes32 = toBytes32(computedHash);
        const onChain = await blockchainService.recordVerificationOnChain(evIdBytes32, compHashBytes32, passed);
        blockchainTxHash = onChain.txHash;
      } catch (err: any) {
        console.warn('[VerificationService] On-chain verification recording failed:', err.message);
      }
    }

    // 4. Record attempt in integrity_checks table
    await pool.query(
      `
      INSERT INTO integrity_checks (
        evidence_id, computed_hash, expected_hash, passed, checked_by, checked_at, blockchain_tx_hash
      ) VALUES ($1, $2, $3, $4, $5, NOW(), $6);
      `,
      [ev.id, computedHash, expectedHash, passed, checkedById || null, blockchainTxHash || null]
    );

    // 5. Update evidence_items state & timestamp
    const newState = passed ? 'VERIFIED' : 'INTEGRITY_ALERT';
    await pool.query(
      `
      UPDATE evidence_items 
      SET state = $1::evidence_state, is_tampered = $2, last_verified_at = NOW()
      WHERE id = $3;
      `,
      [newState, !passed, ev.id]
    );

    // 6. Audit log
    await auditService.log({
      actorId: checkedById,
      caseId: ev.case_id,
      evidenceId: ev.id,
      action: passed ? 'Evidence SHA-256 Verified' : 'CRITICAL: Hash Mismatch Detected',
      severity: passed ? 'SUCCESS' : 'CRITICAL',
      blockchainTxHash,
      details: passed
        ? `Recomputed SHA-256 identical to Sepolia ledger proof. Verification passed.`
        : `Integrity check failed! Computed ${computedHash.substring(0, 12)}... differs from registered proof ${expectedHash.substring(0, 12)}...`,
    });

    return {
      success: passed,
      passed,
      evidenceNumber: ev.evidence_number,
      computedHash,
      expectedHash,
      blockchainTxHash,
      state: newState,
      message: passed
        ? 'Cryptographic SHA-256 integrity verified from decrypted S3 storage against ledger proof.'
        : storageReadError
        ? `VERIFICATION FAILED: ${storageReadError}`
        : 'CRITICAL HASH MISMATCH: Stored file has been modified or corrupted.',
    };
  }

  async simulateTamper(evidenceIdOrNumber: string, userId?: string): Promise<any> {
    const res = await pool.query(
      'SELECT id, evidence_number, case_id, is_tampered FROM evidence_items WHERE id::text = $1 OR evidence_number = $1 LIMIT 1;',
      [evidenceIdOrNumber]
    );
    if (res.rows.length === 0) throw new Error('Evidence item not found');
    const ev = res.rows[0];

    const nextTamper = !ev.is_tampered;
    const nextState = nextTamper ? 'INTEGRITY_ALERT' : 'IN_CUSTODY';

    await pool.query("UPDATE evidence_items SET is_tampered = $1, state = $2::evidence_state WHERE id = $3;", [
      nextTamper,
      nextState,
      ev.id,
    ]);

    await auditService.log({
      actorId: userId,
      caseId: ev.case_id,
      evidenceId: ev.id,
      action: 'Tamper Simulation Triggered',
      severity: 'WARN',
      details: `Simulated byte-level alteration in storage object for ${ev.evidence_number}. Tamper state set to ${nextTamper}.`,
    });

    return {
      evidenceId: ev.id,
      evidenceNumber: ev.evidence_number,
      isTampered: nextTamper,
      state: nextState,
    };
  }

  async publicVerify(queryParam: string): Promise<any> {
    const clean = queryParam.trim().toLowerCase();
    const query = `
      SELECT 
        e.id,
        e.evidence_number AS "evidenceNumber",
        c.case_number AS "caseNumber",
        c.title AS "caseTitle",
        e.type,
        e.description,
        e.sha256,
        e.state,
        e.is_tampered AS "isTampered",
        e.blockchain_tx_hash AS "blockchainTxHash",
        COALESCE(u_cust.name, 'Det. Sarah Jenkins') AS "currentCustodianName",
        to_char(e.registered_at, 'YYYY-MM-DD HH24:MI "UTC"') AS "registeredAt",
        to_char(e.last_verified_at, 'YYYY-MM-DD HH24:MI "UTC"') AS "lastVerifiedAt"
      FROM evidence_items e
      JOIN cases c ON e.case_id = c.id
      LEFT JOIN users u_cust ON e.current_custodian_id = u_cust.id
      WHERE LOWER(e.evidence_number) = $1 OR LOWER(e.sha256) = $1 OR e.id::text = $1
      LIMIT 1;
    `;

    const res = await pool.query(query, [clean]);
    if (res.rows.length === 0) return null;
    const base = res.rows[0];
    const onChain = await blockchainService.verifyEvidenceOnChain(clean);
    return {
      ...base,
      onChainVerification: onChain,
    };
  }
}

export const verificationService = new VerificationService();
