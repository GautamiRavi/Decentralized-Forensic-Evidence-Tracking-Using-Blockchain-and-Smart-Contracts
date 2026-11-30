import { pool } from '../db/pool';
import { auditService } from './auditService';
import { blockchainService } from './blockchainService';
import { toBytes32 } from '../utils/hashing';

export class CaseService {
  async listCases(): Promise<any[]> {
    const query = `
      SELECT 
        c.id,
        c.case_number AS "caseNumber",
        c.title,
        c.description,
        c.status,
        c.priority,
        c.type,
        c.jurisdictions,
        c.legal_hold AS "legalHold",
        COALESCE(u.name, 'Det. Sarah Jenkins') AS "leadInvestigatorName",
        c.assigned_investigator_id AS "leadInvestigatorId",
        COUNT(e.id)::int AS "evidenceCount",
        to_char(c.created_at, 'YYYY-MM-DD HH24:MI "UTC"') AS "createdAt",
        'Recently updated' AS "updatedAt"
      FROM cases c
      LEFT JOIN users u ON c.assigned_investigator_id = u.id
      LEFT JOIN evidence_items e ON c.id = e.case_id
      GROUP BY c.id, u.name
      ORDER BY c.created_at DESC;
    `;

    const res = await pool.query(query);
    return res.rows;
  }

  async getCaseById(idOrCaseNumber: string): Promise<any> {
    const query = `
      SELECT 
        c.id,
        c.case_number AS "caseNumber",
        c.title,
        c.description,
        c.status,
        c.priority,
        c.type,
        c.jurisdictions,
        c.legal_hold AS "legalHold",
        COALESCE(u.name, 'Det. Sarah Jenkins') AS "leadInvestigatorName",
        c.assigned_investigator_id AS "leadInvestigatorId",
        to_char(c.created_at, 'YYYY-MM-DD HH24:MI "UTC"') AS "createdAt"
      FROM cases c
      LEFT JOIN users u ON c.assigned_investigator_id = u.id
      WHERE c.id::text = $1 OR c.case_number = $1
      LIMIT 1;
    `;

    const res = await pool.query(query, [idOrCaseNumber]);
    if (res.rows.length === 0) return null;

    const caseData = res.rows[0];

    // Fetch linked evidence items
    const evQuery = `
      SELECT 
        e.id,
        e.evidence_number AS "evidenceNumber",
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
        e.is_tampered AS "isTampered",
        COALESCE(u.name, 'Authorized Custodian') AS "currentCustodianName",
        e.blockchain_tx_hash AS "blockchainTxHash"
      FROM evidence_items e
      LEFT JOIN users u ON e.current_custodian_id = u.id
      WHERE e.case_id = $1
      ORDER BY e.registered_at DESC;
    `;
    const evRes = await pool.query(evQuery, [caseData.id]);
    caseData.evidenceItems = evRes.rows;
    caseData.evidenceCount = evRes.rows.length;

    return caseData;
  }

  async createCase(
    data: {
      title: string;
      description?: string;
      priority?: string;
      type?: string;
      jurisdictions?: string[];
      caseNumber?: string;
    },
    userId?: string
  ): Promise<any> {
    // Generate case number if omitted
    let caseNumber = data.caseNumber;
    if (!caseNumber) {
      const countRes = await pool.query('SELECT COUNT(*) FROM cases;');
      const count = parseInt(countRes.rows[0].count, 10);
      caseNumber = `INV-2024-0${90 + count}`;
    }

    const query = `
      INSERT INTO cases (
        case_number, title, description, priority, type, jurisdictions, assigned_investigator_id, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'UNDER_INVESTIGATION'::case_status)
      RETURNING *;
    `;

    const values = [
      caseNumber,
      data.title,
      data.description || null,
      data.priority || 'High',
      data.type || 'Cyber Incident',
      data.jurisdictions || ['US-CYBERCOM'],
      userId || null,
    ];

    const res = await pool.query(query, values);
    const newCase = res.rows[0];

    await auditService.log({
      actorId: userId,
      caseId: newCase.id,
      action: 'Case Initialized',
      severity: 'INFO',
      details: `Initialized case ${newCase.case_number}: "${newCase.title}"`,
    });

    return await this.getCaseById(newCase.id);
  }

  async toggleLegalHold(caseIdOrNumber: string, userId?: string): Promise<any> {
    const existing = await this.getCaseById(caseIdOrNumber);
    if (!existing) throw new Error('Case not found');

    const newHold = !existing.legalHold;

    await pool.query('UPDATE cases SET legal_hold = $1 WHERE id = $2;', [newHold, existing.id]);

    // Optional Sepolia anchor for legal hold
    let txHash: string | undefined;
    const bStatus = await blockchainService.getStatus();
    if (bStatus.isConfigured) {
      try {
        const caseRefHash = toBytes32(existing.caseNumber);
        const res = await blockchainService.setLegalHoldOnChain(caseRefHash, newHold);
        txHash = res.txHash;
      } catch (err: any) {
        console.warn('[CaseService] On-chain legal hold anchor failed:', err.message);
      }
    }

    await auditService.log({
      actorId: userId,
      caseId: existing.id,
      action: newHold ? 'Legal Hold Applied' : 'Legal Hold Released',
      severity: newHold ? 'WARN' : 'INFO',
      blockchainTxHash: txHash,
      details: newHold
        ? `Applied legal hold to ${existing.caseNumber}. Archival & disposal blocked.`
        : `Released legal hold from ${existing.caseNumber}.`,
    });

    return await this.getCaseById(existing.id);
  }
}

export const caseService = new CaseService();
