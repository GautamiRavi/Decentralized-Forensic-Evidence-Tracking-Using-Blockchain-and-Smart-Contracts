import { pool } from '../db/pool';
import { auditService } from './auditService';
import { blockchainService } from './blockchainService';
import { toBytes32 } from '../utils/hashing';

export class CustodyService {
  async listTransfers(evidenceIdOrNumber?: string): Promise<any[]> {
    let query = `
      SELECT 
        ct.id,
        ct.transfer_number AS "transferNumber",
        e.id AS "evidenceId",
        e.evidence_number AS "evidenceNumber",
        e.type AS "evidenceType",
        c.case_number AS "caseNumber",
        ct.from_user_id AS "fromUserId",
        u_from.name AS "fromUserName",
        r_from.name AS "fromUserRole",
        ct.to_user_id AS "toUserId",
        u_to.name AS "toUserName",
        r_to.name AS "toUserRole",
        ct.reason,
        ct.status,
        ct.level1_approved AS "level1Approved",
        u_l1.name AS "level1ApproverName",
        to_char(ct.level1_decided_at, 'YYYY-MM-DD HH24:MI "UTC"') AS "level1DecidedAt",
        ct.level2_approved AS "level2Approved",
        u_l2.name AS "level2ApproverName",
        to_char(ct.level2_decided_at, 'YYYY-MM-DD HH24:MI "UTC"') AS "level2DecidedAt",
        ct.recipient_accepted AS "recipientAccepted",
        to_char(ct.recipient_decided_at, 'YYYY-MM-DD HH24:MI "UTC"') AS "recipientDecidedAt",
        ct.blockchain_tx_hash AS "blockchainTxHash",
        to_char(ct.created_at, 'YYYY-MM-DD HH24:MI "UTC"') AS "createdAt"
      FROM custody_transfers ct
      JOIN evidence_items e ON ct.evidence_id = e.id
      JOIN cases c ON e.case_id = c.id
      JOIN users u_from ON ct.from_user_id = u_from.id
      JOIN user_roles ur_from ON u_from.id = ur_from.user_id
      JOIN roles r_from ON ur_from.role_id = r_from.id
      JOIN users u_to ON ct.to_user_id = u_to.id
      JOIN user_roles ur_to ON u_to.id = ur_to.user_id
      JOIN roles r_to ON ur_to.role_id = r_to.id
      LEFT JOIN users u_l1 ON ct.level1_approver_id = u_l1.id
      LEFT JOIN users u_l2 ON ct.level2_approver_id = u_l2.id
    `;

    const params: any[] = [];
    if (evidenceIdOrNumber) {
      params.push(evidenceIdOrNumber);
      query += ` WHERE e.id::text = $1 OR e.evidence_number = $1`;
    }

    query += ` ORDER BY ct.created_at DESC;`;

    const res = await pool.query(query, params);
    return res.rows;
  }

  async getTransferById(idOrNumber: string): Promise<any> {
    const list = await this.listTransfers();
    return list.find((t) => t.id === idOrNumber || t.transferNumber === idOrNumber) || null;
  }

  async requestTransfer(
    data: {
      evidenceId: string;
      toUserId?: string;
      toUserRole?: string;
      toUserName?: string;
      reason: string;
    },
    fromUserId: string
  ): Promise<any> {
    // 1. Resolve Evidence
    const evRes = await pool.query(
      'SELECT id, evidence_number, case_id, current_custodian_id FROM evidence_items WHERE id::text = $1 OR evidence_number = $1 LIMIT 1;',
      [data.evidenceId]
    );
    if (evRes.rows.length === 0) throw new Error('Evidence item not found');
    const ev = evRes.rows[0];

    // 2. Resolve Recipient User
    let toUserId = data.toUserId;
    if (!toUserId && data.toUserRole) {
      const uRes = await pool.query(
        'SELECT u.id, u.wallet_address FROM users u JOIN user_roles ur ON u.id = ur.user_id JOIN roles r ON ur.role_id = r.id WHERE r.name = $1 LIMIT 1;',
        [data.toUserRole]
      );
      if (uRes.rows.length > 0) {
        toUserId = uRes.rows[0].id;
      }
    }
    if (!toUserId) {
      // Fallback to analyst
      const fallback = await pool.query("SELECT id FROM users WHERE email = 'analyst@evidencevault.sys' LIMIT 1;");
      toUserId = fallback.rows[0]?.id || fromUserId;
    }

    // 3. Generate Transfer Number
    const countRes = await pool.query('SELECT COUNT(*) FROM custody_transfers;');
    const trNumber = `TR-2024-00${443 + parseInt(countRes.rows[0].count, 10)}`;

    // 4. On-chain request if configured
    let txHash: string | null = null;
    const bStatus = await blockchainService.getStatus();
    if (bStatus.isConfigured) {
      try {
        const evIdBytes32 = toBytes32(ev.evidence_number);
        const recipientUser = await pool.query('SELECT wallet_address FROM users WHERE id = $1;', [toUserId]);
        const recipientWallet = recipientUser.rows[0]?.wallet_address || '0x0000000000000000000000000000000000000000';
        const reqHashBytes32 = toBytes32(data.reason);

        const onChain = await blockchainService.requestTransferOnChain(evIdBytes32, recipientWallet, reqHashBytes32);
        txHash = onChain.txHash;
      } catch (err: any) {
        console.warn('[CustodyService] On-chain transfer request failed:', err.message);
      }
    }

    // 5. Insert custody_transfers record
    const insertQuery = `
      INSERT INTO custody_transfers (
        transfer_number, evidence_id, from_user_id, to_user_id, reason, status, blockchain_tx_hash
      ) VALUES ($1, $2, $3, $4, $5, 'PENDING_L1', $6)
      RETURNING *;
    `;
    const res = await pool.query(insertQuery, [trNumber, ev.id, fromUserId, toUserId, data.reason, txHash]);
    const newTr = res.rows[0];

    // 6. Update evidence state to TRANSFER_PENDING
    await pool.query("UPDATE evidence_items SET state = 'TRANSFER_PENDING' WHERE id = $1;", [ev.id]);

    // 7. Audit log
    await auditService.log({
      actorId: fromUserId,
      caseId: ev.case_id,
      evidenceId: ev.id,
      action: 'Custody Transfer Requested',
      severity: 'INFO',
      blockchainTxHash: txHash || undefined,
      details: `Initiated transfer ${trNumber} for ${ev.evidence_number}. Awaiting Level-1 Approval.`,
    });

    return await this.getTransferById(newTr.id);
  }

  async approveTransferL1(transferIdOrNumber: string, approverId: string, approve: boolean): Promise<any> {
    const tr = await this.getTransferById(transferIdOrNumber);
    if (!tr) throw new Error('Transfer request not found');
    if (tr.status !== 'PENDING_L1') throw new Error(`Invalid state for Level 1 approval: ${tr.status}`);

    const newStatus = approve ? 'PENDING_L2' : 'REJECTED';

    let txHash: string | undefined;
    const bStatus = await blockchainService.getStatus();
    if (bStatus.isConfigured && approve) {
      try {
        const onChain = await blockchainService.approveTransferOnChain(1, 1);
        txHash = onChain.txHash;
      } catch (err: any) {
        console.warn('[CustodyService] On-chain L1 approval failed:', err.message);
      }
    }

    await pool.query(
      `
      UPDATE custody_transfers 
      SET level1_approved = $1, level1_approver_id = $2, level1_decided_at = NOW(), status = $3,
          blockchain_tx_hash = COALESCE($4, blockchain_tx_hash)
      WHERE id = $5;
      `,
      [approve, approverId, newStatus, txHash || null, tr.id]
    );

    await pool.query(
      `
      INSERT INTO transfer_approvals (transfer_id, level, approver_id, decision, decided_at, signature_tx_hash)
      VALUES ($1, 1, $2, $3, NOW(), $4)
      ON CONFLICT (transfer_id, level) DO UPDATE 
      SET decision = EXCLUDED.decision, decided_at = EXCLUDED.decided_at, signature_tx_hash = EXCLUDED.signature_tx_hash;
      `,
      [tr.id, approverId, approve ? 'APPROVED' : 'REJECTED', txHash || null]
    );

    if (!approve) {
      await pool.query("UPDATE evidence_items SET state = 'IN_CUSTODY' WHERE id = $1;", [tr.evidenceId]);
    }

    await auditService.log({
      actorId: approverId,
      evidenceId: tr.evidenceId,
      action: approve ? 'Level-1 Custody Approval Granted' : 'Level-1 Custody Approval Rejected',
      severity: approve ? 'SUCCESS' : 'WARN',
      blockchainTxHash: txHash,
      details: `Level 1 decision for transfer ${tr.transferNumber}: ${approve ? 'APPROVED' : 'DENIED'}`,
    });

    return await this.getTransferById(tr.id);
  }

  async approveTransferL2(transferIdOrNumber: string, approverId: string, approve: boolean): Promise<any> {
    const tr = await this.getTransferById(transferIdOrNumber);
    if (!tr) throw new Error('Transfer request not found');
    if (tr.status !== 'PENDING_L2') throw new Error(`Invalid state for Level 2 approval: ${tr.status}`);

    const newStatus = approve ? 'PENDING_RECIPIENT' : 'REJECTED';

    let txHash: string | undefined;
    const bStatus = await blockchainService.getStatus();
    if (bStatus.isConfigured && approve) {
      try {
        const onChain = await blockchainService.approveTransferOnChain(1, 2);
        txHash = onChain.txHash;
      } catch (err: any) {
        console.warn('[CustodyService] On-chain L2 approval failed:', err.message);
      }
    }

    await pool.query(
      `
      UPDATE custody_transfers 
      SET level2_approved = $1, level2_approver_id = $2, level2_decided_at = NOW(), status = $3,
          blockchain_tx_hash = COALESCE($4, blockchain_tx_hash)
      WHERE id = $5;
      `,
      [approve, approverId, newStatus, txHash || null, tr.id]
    );

    await pool.query(
      `
      INSERT INTO transfer_approvals (transfer_id, level, approver_id, decision, decided_at, signature_tx_hash)
      VALUES ($1, 2, $2, $3, NOW(), $4)
      ON CONFLICT (transfer_id, level) DO UPDATE 
      SET decision = EXCLUDED.decision, decided_at = EXCLUDED.decided_at, signature_tx_hash = EXCLUDED.signature_tx_hash;
      `,
      [tr.id, approverId, approve ? 'APPROVED' : 'REJECTED', txHash || null]
    );

    if (!approve) {
      await pool.query("UPDATE evidence_items SET state = 'IN_CUSTODY' WHERE id = $1;", [tr.evidenceId]);
    }

    await auditService.log({
      actorId: approverId,
      evidenceId: tr.evidenceId,
      action: approve ? 'Level-2 Custody Approval Granted' : 'Level-2 Custody Approval Rejected',
      severity: approve ? 'SUCCESS' : 'WARN',
      blockchainTxHash: txHash,
      details: `Level 2 decision for transfer ${tr.transferNumber}: ${approve ? 'APPROVED' : 'DENIED'}`,
    });

    return await this.getTransferById(tr.id);
  }

  async acceptTransfer(transferIdOrNumber: string, recipientId: string, accept: boolean): Promise<any> {
    const tr = await this.getTransferById(transferIdOrNumber);
    if (!tr) throw new Error('Transfer request not found');
    if (tr.status !== 'PENDING_RECIPIENT') throw new Error(`Invalid state for recipient acceptance: ${tr.status}`);
    if (tr.toUserId !== recipientId) {
      throw new Error(`Unauthorized: Only the designated recipient can accept this custody transfer.`);
    }

    const newStatus = accept ? 'COMPLETED' : 'REJECTED';

    let txHash: string | undefined;
    const bStatus = await blockchainService.getStatus();
    if (bStatus.isConfigured && accept) {
      try {
        const onChain = await blockchainService.acceptTransferOnChain(1);
        txHash = onChain.txHash;
      } catch (err: any) {
        console.warn('[CustodyService] On-chain recipient acceptance failed:', err.message);
      }
    }

    await pool.query(
      `
      UPDATE custody_transfers 
      SET recipient_accepted = $1, recipient_decided_at = NOW(), status = $2,
          blockchain_tx_hash = COALESCE($3, blockchain_tx_hash)
      WHERE id = $4;
      `,
      [accept, newStatus, txHash || null, tr.id]
    );

    if (accept) {
      // Reassign current custodian and update state to IN_CUSTODY
      await pool.query(
        "UPDATE evidence_items SET current_custodian_id = $1, state = 'IN_CUSTODY', blockchain_tx_hash = COALESCE($2, blockchain_tx_hash) WHERE id = $3;",
        [recipientId, txHash || null, tr.evidenceId]
      );
    } else {
      await pool.query("UPDATE evidence_items SET state = 'IN_CUSTODY' WHERE id = $1;", [tr.evidenceId]);
    }

    await auditService.log({
      actorId: recipientId,
      evidenceId: tr.evidenceId,
      action: accept ? 'Custody Transferred & Anchored' : 'Custody Transfer Rejected',
      severity: accept ? 'SUCCESS' : 'WARN',
      blockchainTxHash: txHash,
      details: accept
        ? `Recipient accepted custody of ${tr.evidenceNumber}. New custodian ID: ${recipientId}.`
        : `Recipient rejected custody transfer ${tr.transferNumber}.`,
    });

    return await this.getTransferById(tr.id);
  }
}

export const custodyService = new CustodyService();
