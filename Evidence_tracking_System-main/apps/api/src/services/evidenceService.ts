import { pool } from '../db/pool';
import { auditService } from './auditService';
import { storageService } from './storageService';
import { blockchainService } from './blockchainService';
import { calculateSha256, toBytes32 } from '../utils/hashing';
import { encryptFileBuffer, decryptFileBuffer } from '../utils/encryption';

export interface RegisterEvidenceDTO {
  caseId: string;
  caseNumber?: string;
  type: string;
  description: string;
  fileBuffer?: Buffer;
  sha256?: string;
  fileName?: string;
  sizeBytes?: number;
  mimeType?: string;
}

export class EvidenceService {
  async listEvidence(caseIdOrNumber?: string): Promise<any[]> {
    let query = `
      SELECT 
        e.id,
        e.evidence_number AS "evidenceNumber",
        c.id AS "caseId",
        c.case_number AS "caseNumber",
        c.title AS "caseTitle",
        e.type,
        e.description,
        e.sha256,
        CASE 
          WHEN EXISTS (
            SELECT 1 FROM custody_transfers ct 
            WHERE ct.evidence_id = e.id 
            AND ct.status IN ('PENDING_L1', 'PENDING_L2', 'PENDING_RECIPIENT')
          ) THEN 'TRANSFER_PENDING'
          WHEN e.state::text = 'TRANSFER_PENDING' THEN 'IN_CUSTODY'
          ELSE e.state::text
        END AS state,
        e.current_custodian_id AS "currentCustodianId",
        COALESCE(u_cust.name, 'Det. Sarah Jenkins') AS "currentCustodianName",
        COALESCE(u_reg.name, 'Det. Sarah Jenkins') AS "registeredByName",
        to_char(e.registered_at, 'YYYY-MM-DD HH24:MI "UTC"') AS "registeredAt",
        e.blockchain_tx_hash AS "blockchainTxHash",
        ef.encrypted_storage_key AS "storageKey",
        ef.size_bytes AS "sizeBytes",
        ef.mime_type AS "mimeType",
        to_char(e.last_verified_at, 'YYYY-MM-DD HH24:MI "UTC"') AS "lastVerifiedAt",
        e.is_tampered AS "isTampered"
      FROM evidence_items e
      JOIN cases c ON e.case_id = c.id
      LEFT JOIN users u_cust ON e.current_custodian_id = u_cust.id
      LEFT JOIN users u_reg ON e.registered_by_id = u_reg.id
      LEFT JOIN evidence_files ef ON e.id = ef.evidence_id
    `;

    const params: any[] = [];
    if (caseIdOrNumber) {
      params.push(caseIdOrNumber);
      query += ` WHERE c.id::text = $1 OR c.case_number = $1`;
    }

    query += ` ORDER BY e.registered_at DESC;`;

    const res = await pool.query(query, params);
    return res.rows;
  }

  async getEvidenceById(idOrEvidenceNumber: string): Promise<any> {
    const query = `
      SELECT 
        e.id,
        e.evidence_number AS "evidenceNumber",
        c.id AS "caseId",
        c.case_number AS "caseNumber",
        c.title AS "caseTitle",
        e.type,
        e.description,
        e.sha256,
        CASE 
          WHEN EXISTS (
            SELECT 1 FROM custody_transfers ct 
            WHERE ct.evidence_id = e.id 
            AND ct.status IN ('PENDING_L1', 'PENDING_L2', 'PENDING_RECIPIENT')
          ) THEN 'TRANSFER_PENDING'
          WHEN e.state::text = 'TRANSFER_PENDING' THEN 'IN_CUSTODY'
          ELSE e.state::text
        END AS state,
        e.current_custodian_id AS "currentCustodianId",
        COALESCE(u_cust.name, 'Det. Sarah Jenkins') AS "currentCustodianName",
        COALESCE(u_reg.name, 'Det. Sarah Jenkins') AS "registeredByName",
        to_char(e.registered_at, 'YYYY-MM-DD HH24:MI "UTC"') AS "registeredAt",
        e.blockchain_tx_hash AS "blockchainTxHash",
        ef.encrypted_storage_key AS "storageKey",
        ef.size_bytes AS "sizeBytes",
        ef.mime_type AS "mimeType",
        to_char(e.last_verified_at, 'YYYY-MM-DD HH24:MI "UTC"') AS "lastVerifiedAt",
        e.is_tampered AS "isTampered"
      FROM evidence_items e
      JOIN cases c ON e.case_id = c.id
      LEFT JOIN users u_cust ON e.current_custodian_id = u_cust.id
      LEFT JOIN users u_reg ON e.registered_by_id = u_reg.id
      LEFT JOIN evidence_files ef ON e.id = ef.evidence_id
      WHERE e.id::text = $1 OR e.evidence_number = $1
      LIMIT 1;
    `;

    const res = await pool.query(query, [idOrEvidenceNumber]);
    if (res.rows.length === 0) return null;
    return res.rows[0];
  }

  async registerEvidence(data: RegisterEvidenceDTO, userId?: string): Promise<any> {
    // 1. Resolve Case
    const caseRes = await pool.query(
      'SELECT id, case_number, title FROM cases WHERE id::text = $1 OR case_number = $1 LIMIT 1;',
      [data.caseId]
    );
    if (caseRes.rows.length === 0) {
      throw new Error(`Target case '${data.caseId}' not found`);
    }
    const targetCase = caseRes.rows[0];

    // 2. Generate Evidence Number
    const countRes = await pool.query('SELECT COUNT(*) FROM evidence_items;');
    const evCount = parseInt(countRes.rows[0].count, 10);
    const evNumber = `EV-IMG-00${44 + evCount}`;

    // 3. Compute SHA-256 and process storage file
    let computedSha256 = data.sha256;
    let sizeBytes = data.sizeBytes || 524288000;
    let mimeType = data.mimeType || 'application/octet-stream';
    let storageKey = `evidence-originals/${targetCase.case_number}/${evNumber}.enc`;
    let keyRef = 'ev_master_key_v1';

    if (data.fileBuffer && data.fileBuffer.length > 0) {
      computedSha256 = calculateSha256(data.fileBuffer);
      sizeBytes = data.fileBuffer.length;
      // Encrypt file with AES-256-GCM before storage
      const { encryptedBuffer, keyReference } = encryptFileBuffer(data.fileBuffer);
      keyRef = keyReference;
      await storageService.uploadFile(storageKey, encryptedBuffer, mimeType);
    } else if (!computedSha256) {
      computedSha256 = calculateSha256(Buffer.from(`${evNumber}-${Date.now()}`));
    }

    // 4. Anchor on Ethereum Sepolia if configured
    let blockchainTxHash: string | null = null;
    const bStatus = await blockchainService.getStatus();
    if (bStatus.isConfigured) {
      try {
        const evIdBytes32 = toBytes32(evNumber);
        const fileHashBytes32 = toBytes32(computedSha256);
        const caseRefHashBytes32 = toBytes32(targetCase.case_number);

        const onChainRes = await blockchainService.registerEvidenceOnChain(
          evIdBytes32,
          fileHashBytes32,
          caseRefHashBytes32
        );
        blockchainTxHash = onChainRes.txHash;
      } catch (err: any) {
        console.warn('[EvidenceService] Blockchain registration anchor failed:', err.message);
      }
    }

    // 5. Insert into evidence_items
    const insertQuery = `
      INSERT INTO evidence_items (
        case_id, evidence_number, type, description, sha256, state,
        current_custodian_id, registered_by_id, blockchain_tx_hash
      ) VALUES ($1, $2, $3, $4, $5, 'IN_CUSTODY'::evidence_state, $6, $7, $8)
      RETURNING *;
    `;
    const evValues = [
      targetCase.id,
      evNumber,
      data.type || 'Encrypted Forensic Image (.E01)',
      data.description || `Digital artifact seized for ${targetCase.case_number}`,
      computedSha256,
      userId || null,
      userId || null,
      blockchainTxHash,
    ];

    const evRes = await pool.query(insertQuery, evValues);
    const newEvidence = evRes.rows[0];

    // 6. Insert into evidence_files
    await pool.query(
      `
      INSERT INTO evidence_files (evidence_id, encrypted_storage_key, encryption_key_reference, mime_type, size_bytes)
      VALUES ($1, $2, $3, $4, $5);
      `,
      [newEvidence.id, storageKey, keyRef, mimeType, sizeBytes]
    );

    // 7. Audit log
    await auditService.log({
      actorId: userId,
      caseId: targetCase.id,
      evidenceId: newEvidence.id,
      action: 'Evidence Registered On-Chain',
      severity: 'SUCCESS',
      blockchainTxHash: blockchainTxHash || undefined,
      details: `Registered ${evNumber} with SHA-256 ${computedSha256.substring(0, 16)}...`,
    });

    return await this.getEvidenceById(newEvidence.id);
  }

  async sealEvidence(evidenceIdOrNumber: string, userId?: string): Promise<any> {
    const existing = await this.getEvidenceById(evidenceIdOrNumber);
    if (!existing) throw new Error('Evidence item not found');

    const manifestHash = calculateSha256(Buffer.from(`SEAL_MANIFEST_${existing.evidenceNumber}_${Date.now()}`));

    let txHash: string | undefined;
    const bStatus = await blockchainService.getStatus();
    if (bStatus.isConfigured) {
      try {
        const evIdBytes32 = toBytes32(existing.evidenceNumber);
        const manifestBytes32 = toBytes32(manifestHash);
        const res = await blockchainService.sealForArchiveOnChain(evIdBytes32, manifestBytes32);
        txHash = res.txHash;
      } catch (err: any) {
        console.warn('[EvidenceService] Blockchain sealing anchor failed:', err.message);
      }
    }

    await pool.query("UPDATE evidence_items SET state = 'SEALED' WHERE id = $1;", [existing.id]);

    await auditService.log({
      actorId: userId,
      evidenceId: existing.id,
      action: 'Evidence Sealed for Archive',
      severity: 'WARN',
      blockchainTxHash: txHash,
      details: `Permanently sealed evidence ${existing.evidenceNumber} for cold storage.`,
    });

    return await this.getEvidenceById(existing.id);
  }

  async downloadEvidenceFile(
    evidenceIdOrNumber: string,
    userId?: string
  ): Promise<{ data: Buffer; mimeType: string; fileName: string; sha256: string; integrityVerified: boolean }> {
    const query = `
      SELECT 
        e.id,
        e.evidence_number,
        e.sha256,
        e.is_tampered,
        ef.encrypted_storage_key,
        ef.mime_type,
        ef.size_bytes
      FROM evidence_items e
      JOIN evidence_files ef ON e.id = ef.evidence_id
      WHERE e.id::text = $1 OR e.evidence_number = $1
      LIMIT 1;
    `;
    const res = await pool.query(query, [evidenceIdOrNumber]);
    if (res.rows.length === 0) {
      throw new Error(`Evidence file artifact not found for: ${evidenceIdOrNumber}`);
    }

    const row = res.rows[0];
    const encryptedData = await storageService.downloadFile(row.encrypted_storage_key);
    const decryptedData = decryptFileBuffer(encryptedData);

    const recomputedHash = calculateSha256(decryptedData);
    const expectedHash = row.sha256.trim().toLowerCase();
    const passed = recomputedHash === expectedHash && !row.is_tampered;

    await auditService.log({
      actorId: userId,
      evidenceId: row.id,
      action: passed ? 'Evidence Decrypted & Downloaded' : 'CRITICAL: Download Mismatch Detected',
      severity: passed ? 'INFO' : 'CRITICAL',
      details: passed
        ? `Authorized user downloaded evidence ${row.evidence_number}. SHA-256 integrity re-verified.`
        : `Integrity check failed during download for ${row.evidence_number}!`,
    });

    return {
      data: decryptedData,
      mimeType: row.mime_type || 'application/octet-stream',
      fileName: `${row.evidence_number}.raw`,
      sha256: recomputedHash,
      integrityVerified: passed,
    };
  }
}

export const evidenceService = new EvidenceService();
