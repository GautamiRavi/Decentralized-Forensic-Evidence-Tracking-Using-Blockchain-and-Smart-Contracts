import React from 'react';
import { CustodyTransfer } from '../../types';

interface CustodyTimelineProps {
  transfer: CustodyTransfer;
}

export const CustodyTimeline: React.FC<CustodyTimelineProps> = ({ transfer }) => {
  const steps = [
    {
      title: 'Transfer Requested',
      actor: transfer.fromUserName,
      role: transfer.fromUserRole,
      status: 'COMPLETED',
      time: transfer.createdAt,
      detail: transfer.reason,
    },
    {
      title: 'Level 1 Supervisor Approval',
      actor: transfer.level1ApproverName || 'Supervising Officer',
      role: 'SUPERVISING_OFFICER',
      status: transfer.level1Approved ? 'COMPLETED' : transfer.status === 'REJECTED' ? 'REJECTED' : 'PENDING',
      time: transfer.level1DecidedAt || 'Awaiting Authorization',
      detail: transfer.level1Approved ? 'Supervising Officer authorized request.' : 'Pending supervisor queue review.',
    },
    {
      title: 'Level 2 Forensic Head Approval',
      actor: transfer.level2ApproverName || 'Forensic Head',
      role: 'FORENSIC_HEAD',
      status: transfer.level2Approved
        ? 'COMPLETED'
        : transfer.level1Approved
        ? 'PENDING'
        : 'WAITING',
      time: transfer.level2DecidedAt || 'Awaiting Level 1 Clearance',
      detail: transfer.level2Approved ? 'Forensic Directorate approved transfer.' : 'Requires Level 1 completion first.',
    },
    {
      title: 'Recipient Acceptance & Ledger Anchor',
      actor: transfer.toUserName,
      role: transfer.toUserRole,
      status: transfer.recipientAccepted
        ? 'COMPLETED'
        : transfer.level2Approved
        ? 'PENDING'
        : 'WAITING',
      time: transfer.recipientDecidedAt || 'Pending Final Acceptance',
      detail: transfer.recipientAccepted
        ? transfer.blockchainTxHash
          ? `Cryptographic custody token anchored on Sepolia (${transfer.blockchainTxHash.substring(0, 10)}...).`
          : 'Custody transfer completed and verified in database ledger (Off-chain).'
        : 'Recipient physical/digital acceptance pending.',
    },
  ];

  return (
    <div style={{ position: 'relative', paddingLeft: '24px', borderLeft: '2px solid rgba(56, 189, 248, 0.2)', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {steps.map((step, idx) => {
        let dotColor = '#87929a';
        let borderColor = '#374151';
        if (step.status === 'COMPLETED') {
          dotColor = '#10b981';
          borderColor = '#10b981';
        } else if (step.status === 'PENDING') {
          dotColor = '#38bdf8';
          borderColor = '#38bdf8';
        } else if (step.status === 'REJECTED') {
          dotColor = '#f43f5e';
          borderColor = '#f43f5e';
        }

        return (
          <div key={idx} style={{ position: 'relative' }}>
            {/* Step Dot */}
            <div
              style={{
                position: 'absolute',
                left: '-32px',
                top: '2px',
                width: '16px',
                height: '16px',
                borderRadius: '50%',
                backgroundColor: '#07111f',
                border: `2px solid ${borderColor}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: dotColor,
                }}
              />
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2px' }}>
                <h4 style={{ fontSize: '14px', fontWeight: 600, color: step.status === 'COMPLETED' ? '#ffffff' : '#dee3e8' }}>
                  {step.title}
                </h4>
                <span className="font-technical-sm" style={{ fontSize: '11px', color: '#87929a' }}>
                  {step.time}
                </span>
              </div>
              <p style={{ fontSize: '13px', color: '#38bdf8', fontWeight: 500, marginBottom: '2px' }}>
                {step.actor} <span style={{ color: '#87929a', fontSize: '11px' }}>({step.role})</span>
              </p>
              <p style={{ fontSize: '12px', color: '#87929a' }}>{step.detail}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};
