import { pool } from '../db/pool';

export interface CreateAuditInput {
  actorId?: string;
  caseId?: string;
  evidenceId?: string;
  action: string;
  severity?: 'INFO' | 'WARN' | 'CRITICAL' | 'SUCCESS';
  blockchainTxHash?: string;
  details?: string;
  metadata?: Record<string, any>;
}

export class AuditService {
  async log(input: CreateAuditInput): Promise<any> {
    try {
      const query = `
        INSERT INTO audit_events (
          actor_id, case_id, evidence_id, action, severity, blockchain_tx_hash, details, metadata
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *;
      `;
      const values = [
        input.actorId || null,
        input.caseId || null,
        input.evidenceId || null,
        input.action,
        input.severity || 'INFO',
        input.blockchainTxHash || null,
        input.details || null,
        JSON.stringify(input.metadata || {}),
      ];

      const res = await pool.query(query, values);
      return res.rows[0];
    } catch (err: any) {
      console.error('[AuditService] Failed to insert audit log:', err.message);
      return null;
    }
  }

  async list(filters?: { severity?: string; limit?: number }): Promise<any[]> {
    try {
      let query = `
        SELECT 
          a.id,
          to_char(a.occurred_at, 'YYYY-MM-DD HH24:MI:SS "UTC"') AS "occurredAt",
          COALESCE(u.name, 'Authorized Operator') AS "actorName",
          COALESCE(r.name, 'SYSTEM') AS "actorRole",
          a.action,
          c.case_number AS "caseNumber",
          e.evidence_number AS "evidenceNumber",
          a.severity,
          a.blockchain_tx_hash AS "blockchainTxHash",
          a.details
        FROM audit_events a
        LEFT JOIN users u ON a.actor_id = u.id
        LEFT JOIN user_roles ur ON u.id = ur.user_id
        LEFT JOIN roles r ON ur.role_id = r.id
        LEFT JOIN cases c ON a.case_id = c.id
        LEFT JOIN evidence_items e ON a.evidence_id = e.id
      `;

      const params: any[] = [];
      if (filters?.severity && filters.severity !== 'ALL') {
        params.push(filters.severity);
        query += ` WHERE a.severity = $${params.length}`;
      }

      query += ` ORDER BY a.occurred_at DESC LIMIT $${params.length + 1};`;
      params.push(filters?.limit || 100);

      const res = await pool.query(query, params);
      return res.rows;
    } catch (err: any) {
      console.error('[AuditService] Failed to list audit logs:', err.message);
      return [];
    }
  }
}

export const auditService = new AuditService();
