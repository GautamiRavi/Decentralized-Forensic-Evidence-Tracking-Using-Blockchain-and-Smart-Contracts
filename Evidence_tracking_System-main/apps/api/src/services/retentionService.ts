import { pool } from '../db/pool';

export class RetentionService {
  async listRetentionPolicies(): Promise<any[]> {
    const query = `
      SELECT 
        id,
        name,
        closed_case_retention_days AS "closedCaseRetentionDays",
        archive_after_days AS "archiveAfterDays",
        disposal_rule AS "disposalRule"
      FROM retention_policies
      ORDER BY name ASC;
    `;
    const res = await pool.query(query);
    return res.rows;
  }
}

export const retentionService = new RetentionService();
