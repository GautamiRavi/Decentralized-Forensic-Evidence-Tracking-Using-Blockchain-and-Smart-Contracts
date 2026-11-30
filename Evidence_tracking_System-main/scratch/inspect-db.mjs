import { pool } from '../apps/api/dist/db/pool.js';

async function main() {
  const cases = await pool.query("SELECT id, case_number, title FROM cases WHERE case_number IN ('INV-2024-089', 'INV-2024-0100', 'INV-2024-088')");
  console.log('Cases:', cases.rows);

  const evRes = await pool.query(`
    SELECT e.id, e.case_id, c.case_number, e.evidence_number, e.state
    FROM evidence_items e
    JOIN cases c ON e.case_id = c.id
    WHERE c.case_number IN ('INV-2024-089', 'INV-2024-0100', 'INV-2024-088')
  `);
  console.log('Evidence:', evRes.rows);

  await pool.end();
}

main().catch(console.error);
