import React from 'react';
import { QRCodeDisplay } from './QRCodeDisplay';

interface LegalDossierPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  dossierData: any;
  onDownloadPdf: () => void;
  isDownloadingPdf?: boolean;
}

export const LegalDossierPreviewModal: React.FC<LegalDossierPreviewModalProps> = ({
  isOpen,
  onClose,
  dossierData,
  onDownloadPdf,
  isDownloadingPdf = false,
}) => {
  if (!isOpen || !dossierData) return null;

  const { caseInfo, evidenceList, integrityChecks, custodyTransfers, auditLogs, complianceAssessment, generatedAt, reportId, blockchainStatus } = dossierData;
  const qrVerificationUrl = `${window.location.origin}/public/verify?id=${encodeURIComponent(evidenceList[0]?.evidenceNumber || caseInfo.caseNumber)}`;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        backdropFilter: 'blur(6px)',
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        overflowY: 'auto',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '850px',
          maxHeight: '90vh',
          backgroundColor: '#0f172a',
          color: '#0f172a',
          borderRadius: '12px',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          border: '1px solid #334155',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Action Bar */}
        <div
          style={{
            backgroundColor: '#1e293b',
            padding: '12px 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid #334155',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#f8fafc' }}>
            <span className="material-symbols-outlined" style={{ color: '#38bdf8' }}>
              picture_as_pdf
            </span>
            <span style={{ fontSize: '14px', fontWeight: 700 }}>
              Official Evidentiary Dossier Preview ({caseInfo.caseNumber})
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              onClick={onDownloadPdf}
              disabled={isDownloadingPdf}
              className="btn-primary glow-btn"
              style={{ padding: '6px 14px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                download
              </span>
              {isDownloadingPdf ? 'Generating PDF...' : 'Download Print-Ready PDF'}
            </button>
            <button
              onClick={onClose}
              style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
        </div>

        {/* Legal Paper Sheet */}
        <div
          style={{
            padding: '40px',
            backgroundColor: '#ffffff',
            color: '#0f172a',
            overflowY: 'auto',
            fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            fontSize: '13px',
            lineHeight: 1.5,
          }}
        >
          {/* Document Header */}
          <div style={{ textAlign: 'center', borderBottom: '2px solid #0f172a', paddingBottom: '16px', marginBottom: '20px' }}>
            <h1 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0', letterSpacing: '-0.01em' }}>
              DECISION-READY FORENSIC EVIDENTIARY DOSSIER
            </h1>
            <p style={{ fontSize: '11px', fontWeight: 700, color: '#0284c7', margin: 0 }}>
              CONFIDENTIAL // FOR OFFICIAL JUDICIAL &amp; LEGAL ADMISSIBILITY REVIEW
            </p>
          </div>

          {/* Dossier Metadata Grid */}
          <div
            style={{
              backgroundColor: '#f8fafc',
              border: '1px solid #cbd5e1',
              borderRadius: '6px',
              padding: '12px 16px',
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '8px 24px',
              fontSize: '11px',
              marginBottom: '24px',
            }}
          >
            <div><strong>REPORT ID:</strong> {reportId}</div>
            <div><strong>GENERATION TIMESTAMP:</strong> {generatedAt}</div>
            <div><strong>CASE IDENTIFIER:</strong> {caseInfo.caseNumber}</div>
            <div><strong>CASE STATUS:</strong> {caseInfo.status.replace(/_/g, ' ')}</div>
            <div><strong>LEAD INVESTIGATOR:</strong> {caseInfo.leadInvestigatorName} ({caseInfo.leadInvestigatorEmail})</div>
            <div><strong>COURT COMPLIANCE:</strong> <span style={{ color: complianceAssessment.passedCount === complianceAssessment.totalCount ? '#15803d' : '#b45309', fontWeight: 700 }}>{complianceAssessment.scoreString}</span></div>
          </div>

          {/* 1. Case Profile */}
          <div style={{ marginBottom: '24px' }}>
            <h2 style={{ fontSize: '13px', fontWeight: 800, color: '#0369a1', borderBottom: '1px solid #0369a1', paddingBottom: '4px', margin: '0 0 10px 0' }}>
              1. CASE SUMMARY &amp; INVESTIGATION PROFILE
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '6px 12px', fontSize: '12px' }}>
              <div style={{ fontWeight: 600, color: '#475569' }}>Case Title:</div>
              <div>{caseInfo.title || 'NOT RECORDED'}</div>
              <div style={{ fontWeight: 600, color: '#475569' }}>Description:</div>
              <div style={{ color: '#334155' }}>{caseInfo.description || 'NOT RECORDED'}</div>
              <div style={{ fontWeight: 600, color: '#475569' }}>Jurisdictions:</div>
              <div>{(caseInfo.jurisdictions || []).join(', ') || 'Internal'}</div>
              <div style={{ fontWeight: 600, color: '#475569' }}>Legal Hold:</div>
              <div style={{ color: caseInfo.legalHold ? '#b91c1c' : '#15803d', fontWeight: 700 }}>
                {caseInfo.legalHold ? 'ACTIVE (Preservation Lockdown)' : 'Standard (No active hold restrictions)'}
              </div>
            </div>
          </div>

          {/* 2. Evidence Inventory */}
          <div style={{ marginBottom: '24px' }}>
            <h2 style={{ fontSize: '13px', fontWeight: 800, color: '#0369a1', borderBottom: '1px solid #0369a1', paddingBottom: '4px', margin: '0 0 10px 0' }}>
              2. FORENSIC EVIDENCE INVENTORY &amp; STORAGE SPECIFICATIONS
            </h2>
            {evidenceList.length === 0 ? (
              <p style={{ color: '#64748b', fontStyle: 'italic', fontSize: '12px' }}>No evidence items registered for this case.</p>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px', textAlign: 'left' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #cbd5e1', color: '#334155' }}>
                    <th style={{ padding: '6px 8px' }}>EVIDENCE ID</th>
                    <th style={{ padding: '6px 8px' }}>FORMAT</th>
                    <th style={{ padding: '6px 8px' }}>ACQUISITION</th>
                    <th style={{ padding: '6px 8px' }}>SHA-256 HASH</th>
                    <th style={{ padding: '6px 8px' }}>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {evidenceList.map((ev: any, idx: number) => (
                    <tr key={ev.id} style={{ borderBottom: '1px solid #e2e8f0', backgroundColor: idx % 2 === 0 ? '#ffffff' : '#f8fafc' }}>
                      <td style={{ padding: '6px 8px', fontWeight: 700, color: '#0284c7' }}>{ev.evidenceNumber}</td>
                      <td style={{ padding: '6px 8px' }}>{ev.type || 'NOT RECORDED'}</td>
                      <td style={{ padding: '6px 8px', color: '#64748b' }}>{ev.registeredAt || 'NOT RECORDED'}</td>
                      <td style={{ padding: '6px 8px', fontFamily: 'monospace', fontSize: '10px', wordBreak: 'break-all' }}>{ev.sha256 || 'NOT RECORDED'}</td>
                      <td style={{ padding: '6px 8px', fontWeight: 700, color: ev.isTampered ? '#b91c1c' : '#15803d' }}>
                        {ev.isTampered ? 'TAMPERED' : ev.state}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* 3. Blockchain & Verification */}
          <div style={{ marginBottom: '24px' }}>
            <h2 style={{ fontSize: '13px', fontWeight: 800, color: '#0369a1', borderBottom: '1px solid #0369a1', paddingBottom: '4px', margin: '0 0 10px 0' }}>
              3. CRYPTOGRAPHIC VERIFICATION &amp; BLOCKCHAIN AUDIT
            </h2>
            <div style={{ fontSize: '12px', marginBottom: '8px' }}>
              <div><strong>Smart Contract Address:</strong> <code>{blockchainStatus.contractAddress || '0xb15df159e0D72d9ebD20C8a795ce6D874076CF9d'}</code> ({blockchainStatus.network || 'Ethereum Sepolia'})</div>
              <div><strong>Network Status:</strong> <span style={{ color: blockchainStatus.isConfigured ? '#15803d' : '#b45309', fontWeight: 600 }}>{blockchainStatus.isConfigured ? `Connected & Synced (Block #${blockchainStatus.blockNumber || 'LIVE'})` : 'Off-Chain Audit Ledger'}</span></div>
            </div>
            {evidenceList.map((ev: any) => (
              <div key={ev.id} style={{ padding: '6px 10px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '4px', marginBottom: '6px', fontSize: '11px' }}>
                <span style={{ fontWeight: 700 }}>{ev.evidenceNumber}: </span>
                <span style={{ color: ev.isTampered ? '#b91c1c' : '#15803d', fontWeight: 700 }}>
                  {ev.isTampered ? 'INTEGRITY ALERT [FAILED]' : 'INTEGRITY VERIFIED [PASS]'}
                </span>
                <div style={{ color: '#64748b', fontSize: '10px', marginTop: '2px' }}>
                  {ev.blockchainTxHash ? (
                    <span>On-Chain Tx: <code>{ev.blockchainTxHash}</code> (<a href={`https://sepolia.etherscan.io/tx/${ev.blockchainTxHash}`} target="_blank" rel="noreferrer" style={{ color: '#0284c7' }}>View on Sepolia Etherscan ↗</a>)</span>
                  ) : (
                    <span>Anchored off-chain in PostgreSQL database audit ledger</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* 4. Custody & Multi-tier Approvals */}
          <div style={{ marginBottom: '24px' }}>
            <h2 style={{ fontSize: '13px', fontWeight: 800, color: '#0369a1', borderBottom: '1px solid #0369a1', paddingBottom: '4px', margin: '0 0 10px 0' }}>
              4. MULTI-LEVEL FORENSIC REVIEW &amp; CHAIN OF CUSTODY
            </h2>
            {custodyTransfers.length === 0 ? (
              <p style={{ color: '#64748b', fontStyle: 'italic', fontSize: '12px' }}>No custody transfers initiated. Initial physical/digital custody held continuously by lead investigator.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {custodyTransfers.map((tr: any) => (
                  <div key={tr.id} style={{ padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '4px', backgroundColor: '#f8fafc', fontSize: '11px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, marginBottom: '4px' }}>
                      <span>Transfer {tr.transferNumber} ({tr.evidenceNumber})</span>
                      <span style={{ color: tr.status === 'COMPLETED' ? '#15803d' : '#b45309' }}>{tr.status}</span>
                    </div>
                    <div style={{ color: '#475569' }}>
                      Route: {tr.fromUserName || 'NOT RECORDED'} &rarr; {tr.toUserName || 'NOT RECORDED'} | Reason: {tr.reason || 'NOT RECORDED'}
                    </div>
                    <div style={{ color: '#64748b', fontSize: '10px', marginTop: '4px' }}>
                      L1 Supervisor: {tr.level1Approved ? `Approved by ${tr.l1ApproverName} (${tr.level1DecidedAt})` : 'NOT RECORDED / PENDING'} | 
                      L2 Forensic Head: {tr.level2Approved ? `Approved by ${tr.l2ApproverName} (${tr.level2DecidedAt})` : 'NOT RECORDED / PENDING'} | 
                      Recipient: {tr.recipientAccepted ? `Accepted (${tr.recipientDecidedAt})` : 'NOT RECORDED / PENDING'}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 5. Court Readiness & Limitations */}
          <div style={{ marginBottom: '24px' }}>
            <h2 style={{ fontSize: '13px', fontWeight: 800, color: '#0369a1', borderBottom: '1px solid #0369a1', paddingBottom: '4px', margin: '0 0 10px 0' }}>
              5. COURT READINESS ASSESSMENT &amp; EVIDENTIARY LIMITATIONS
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11px', marginBottom: '12px' }}>
              {complianceAssessment.checks.map((chk: any, idx: number) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                  <span style={{ color: chk.passed ? '#15803d' : '#b91c1c', fontWeight: 700 }}>
                    {chk.passed ? '✓ [PASS]' : '✗ [ATTN]'}
                  </span>
                  <div>
                    <strong>{chk.name}:</strong> <span style={{ color: '#475569' }}>{chk.detail}</span>
                  </div>
                </div>
              ))}
            </div>

            {complianceAssessment.limitations.length > 0 && (
              <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '4px', padding: '10px 14px', fontSize: '11px', color: '#991b1b' }}>
                <strong style={{ display: 'block', marginBottom: '4px' }}>Identified Evidentiary Limitations &amp; Missing Records:</strong>
                <ul style={{ margin: 0, paddingLeft: '16px' }}>
                  {complianceAssessment.limitations.map((lim: string, idx: number) => (
                    <li key={idx}>{lim}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Embedded QR Code */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
            <QRCodeDisplay
              value={qrVerificationUrl}
              size={120}
              label="TAMPER-EVIDENT QR VERIFICATION ANCHOR"
              subtitle={`Scan to verify on public blockchain portal: ${evidenceList[0]?.evidenceNumber || caseInfo.caseNumber}`}
            />
          </div>

          {/* Confidentiality Notice */}
          <div style={{ borderTop: '1px solid #cbd5e1', paddingTop: '12px', fontSize: '10px', color: '#64748b', textAlign: 'justify' }}>
            <strong>Confidentiality Notice:</strong> This document contains evidentiary summaries and cryptographic verification digests extracted from the Decentralized Forensic Evidence Vault. Content integrity is anchored to SHA-256 digests and Ethereum smart contracts where indicated.
          </div>
        </div>
      </div>
    </div>
  );
};
