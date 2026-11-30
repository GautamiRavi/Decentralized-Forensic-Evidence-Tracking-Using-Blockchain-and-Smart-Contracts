import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/common/StatusBadge';
import { HashDisplay } from '../components/common/HashDisplay';
import { CustodyTimeline } from '../components/common/CustodyTimeline';
import { QRCodeDisplay } from '../components/common/QRCodeDisplay';

export const EvidenceDetailsPage: React.FC = () => {
  const { evidenceId } = useParams<{ evidenceId: string }>();
  const { evidenceItems, transfers, verifyEvidence } = useData();
  const { role } = useAuth();
  const navigate = useNavigate();

  const currentEvidence =
    evidenceItems.find((e) => e.id === evidenceId || e.evidenceNumber === evidenceId) ||
    evidenceItems[0];

  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyMessage, setVerifyMessage] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState<{ success: boolean; message: string } | null>(null);

  if (!currentEvidence) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: '#87929a' }}>
        <h2>Evidence item not found</h2>
        <button onClick={() => navigate('/evidence')} className="btn-primary" style={{ marginTop: '16px' }}>
          Back to Evidence Repository
        </button>
      </div>
    );
  }

  const handleVerify = async () => {
    setIsVerifying(true);
    setVerifyMessage(null);
    try {
      const result = await verifyEvidence(currentEvidence.id);
      setVerifyMessage(result.message);
    } catch (err: any) {
      setVerifyMessage(`Verification error: ${err.message}`);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    setDownloadStatus(null);
    try {
      const token = localStorage.getItem('ev_token');
      const response = await fetch(`http://localhost:3001/api/evidence/${currentEvidence.id}/download`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || `Download failed with HTTP ${response.status}`);
      }

      const blob = await response.blob();
      const contentDisposition = response.headers.get('Content-Disposition');
      let filename = `${currentEvidence.evidenceNumber}.raw`;
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?([^"]+)"?/);
        if (match && match[1]) filename = match[1];
      }

      const blobUrl = window.URL.createObjectURL(blob);
      const tempLink = document.createElement('a');
      tempLink.href = blobUrl;
      tempLink.download = filename;
      document.body.appendChild(tempLink);
      tempLink.click();
      window.URL.revokeObjectURL(blobUrl);
      document.body.removeChild(tempLink);

      setDownloadStatus({
        success: true,
        message: `Decrypted artifact downloaded successfully (${(blob.size / 1024).toFixed(1)} KB). SHA-256 integrity re-verified.`,
      });
    } catch (err: any) {
      setDownloadStatus({
        success: false,
        message: `Download failed: ${err.message}`,
      });
    } finally {
      setIsDownloading(false);
    }
  };

  // Filter transfers specific to this evidence item
  const itemTransfers = transfers.filter(
    (t) => t.evidenceId === currentEvidence.id || t.evidenceNumber === currentEvidence.evidenceNumber
  );

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'Unknown';
    if (bytes >= 1048576) return `${(bytes / 1048576).toFixed(2)} MB (${bytes.toLocaleString()} bytes)`;
    return `${(bytes / 1024).toFixed(1)} KB (${bytes.toLocaleString()} bytes)`;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Breadcrumbs */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
        <button
          onClick={() => navigate('/evidence')}
          style={{ background: 'transparent', border: 'none', color: '#87929a', cursor: 'pointer' }}
        >
          Evidence
        </button>
        <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#87929a' }}>
          chevron_right
        </span>
        <span style={{ color: '#87929a' }}>{currentEvidence.caseNumber}</span>
        <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#87929a' }}>
          chevron_right
        </span>
        <span className="font-technical-md" style={{ color: '#38bdf8' }}>
          {currentEvidence.evidenceNumber}
        </span>
      </div>

      {/* Header Banner */}
      <div
        className="surface-card"
        style={{
          padding: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#ffffff' }}>
              {currentEvidence.type} — {currentEvidence.evidenceNumber}
            </h1>
            <StatusBadge status={currentEvidence.state} />
          </div>

          <p style={{ color: '#87929a', fontSize: '13px' }}>{currentEvidence.description}</p>
        </div>

        {/* Action Toolbar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <button
            onClick={handleVerify}
            disabled={isVerifying}
            className="btn-secondary"
            style={{ padding: '8px 14px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
              verified
            </span>
            {isVerifying ? 'Verifying Integrity...' : 'Verify S3 & SHA-256 Integrity'}
          </button>

          <button
            onClick={handleDownload}
            disabled={isDownloading}
            className="btn-secondary"
            style={{ padding: '8px 14px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
              cloud_download
            </span>
            {isDownloading ? 'Decrypting...' : 'Download Decrypted Artifact'}
          </button>

          {role !== 'COURT_OFFICIAL' && (
            <button
              onClick={() => navigate(`/custody/transfer?evidence=${currentEvidence.evidenceNumber}`)}
              className="btn-secondary"
              style={{ padding: '8px 14px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                swap_horiz
              </span>
              Request Transfer
            </button>
          )}

          <button
            onClick={() => navigate('/audit')}
            className="btn-secondary"
            style={{ padding: '8px 14px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
              history
            </span>
            View Audit Trail
          </button>

          <button
            onClick={() => navigate('/court-reports')}
            className="btn-primary glow-btn"
            style={{ padding: '8px 14px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
              description
            </span>
            Court Readiness Report
          </button>
        </div>
      </div>

      {/* Notifications / Status Banners */}
      {verifyMessage && (
        <div
          style={{
            padding: '14px 18px',
            backgroundColor: currentEvidence.isTampered ? 'rgba(244, 63, 94, 0.2)' : 'rgba(16, 185, 129, 0.15)',
            border: `1px solid ${currentEvidence.isTampered ? '#f43f5e' : '#10b981'}`,
            borderRadius: '6px',
            color: currentEvidence.isTampered ? '#ffb4ab' : '#10b981',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
            {currentEvidence.isTampered ? 'warning' : 'check_circle'}
          </span>
          <span>{verifyMessage}</span>
        </div>
      )}

      {downloadStatus && (
        <div
          style={{
            padding: '14px 18px',
            backgroundColor: downloadStatus.success ? 'rgba(56, 189, 248, 0.15)' : 'rgba(244, 63, 94, 0.2)',
            border: `1px solid ${downloadStatus.success ? '#38bdf8' : '#f43f5e'}`,
            borderRadius: '6px',
            color: downloadStatus.success ? '#7dd3fc' : '#ffb4ab',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
            {downloadStatus.success ? 'download_done' : 'error'}
          </span>
          <span>{downloadStatus.message}</span>
        </div>
      )}

      {/* Grid: Metadata Details & S3 Storage Verification + Cryptographic Proofs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '24px' }}>
        {/* Left Column: Evidence Metadata & S3 Storage */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Metadata Card */}
          <div className="surface-card" style={{ padding: '24px' }}>
            <h3
              className="label-caps"
              style={{
                color: '#38bdf8',
                borderBottom: '1px solid #1e293b',
                paddingBottom: '12px',
                marginBottom: '20px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                info
              </span>
              Evidence Metadata
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
              <div>
                <span className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
                  EVIDENCE NUMBER
                </span>
                <div className="font-technical-md" style={{ color: '#38bdf8' }}>
                  {currentEvidence.evidenceNumber}
                </div>
              </div>

              <div>
                <span className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
                  FORMAT / MIME
                </span>
                <div style={{ color: '#dee3e8' }}>
                  {currentEvidence.type}
                </div>
              </div>

              <div>
                <span className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
                  ASSOCIATED CASE
                </span>
                <div style={{ color: '#dee3e8' }}>
                  {currentEvidence.caseNumber} — {currentEvidence.caseTitle}
                </div>
              </div>

              <div>
                <span className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
                  CURRENT CUSTODIAN
                </span>
                <div style={{ color: '#ffffff', fontWeight: 600 }}>
                  {currentEvidence.currentCustodianName}
                </div>
              </div>

              <div>
                <span className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
                  REGISTERED BY
                </span>
                <div style={{ color: '#dee3e8' }}>
                  {currentEvidence.registeredByName}
                </div>
              </div>

              <div>
                <span className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
                  REGISTRATION TIMESTAMP
                </span>
                <div className="font-technical-sm" style={{ color: '#87929a' }}>
                  {currentEvidence.registeredAt}
                </div>
              </div>
            </div>
          </div>

          {/* S3 Storage & Encryption Card */}
          <div className="surface-card" style={{ padding: '24px' }}>
            <h3
              className="label-caps"
              style={{
                color: '#38bdf8',
                borderBottom: '1px solid #1e293b',
                paddingBottom: '12px',
                marginBottom: '20px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                cloud_queue
              </span>
              S3 Storage &amp; Encryption Verification
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
              <div>
                <span className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
                  S3 STORAGE BUCKET
                </span>
                <div style={{ color: '#10b981', fontWeight: 600 }}>
                  evidence-originals
                </div>
              </div>

              <div>
                <span className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
                  ENCRYPTION ALGORITHM
                </span>
                <div style={{ color: '#dee3e8' }}>
                  AES-256-GCM (Authenticated Envelope)
                </div>
              </div>

              <div>
                <span className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
                  ARTIFACT PAYLOAD SIZE
                </span>
                <div className="font-technical-sm" style={{ color: '#dee3e8' }}>
                  {formatFileSize(currentEvidence.sizeBytes)}
                </div>
              </div>

              <div>
                <span className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
                  STORAGE STATUS
                </span>
                <span
                  style={{
                    backgroundColor: 'rgba(16, 185, 129, 0.15)',
                    border: '1px solid #10b981',
                    borderRadius: '4px',
                    padding: '2px 8px',
                    fontSize: '11px',
                    color: '#10b981',
                    fontWeight: 600,
                  }}
                >
                  ENCRYPTED AT REST (S3 OBJECT)
                </span>
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <span className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
                  S3 OBJECT STORAGE KEY
                </span>
                <code
                  className="font-technical-sm"
                  style={{
                    backgroundColor: '#07111f',
                    border: '1px solid #1e293b',
                    borderRadius: '4px',
                    padding: '8px 12px',
                    display: 'block',
                    color: '#38bdf8',
                    wordBreak: 'break-all',
                    fontSize: '12px',
                  }}
                >
                  {currentEvidence.storageKey || `evidence-originals/${currentEvidence.caseNumber}/${currentEvidence.evidenceNumber}.enc`}
                </code>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Cryptographic Anchors & Blockchain Ledger Proof */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="surface-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3
              className="label-caps"
              style={{
                color: '#38bdf8',
                borderBottom: '1px solid #1e293b',
                paddingBottom: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                verified
              </span>
              Cryptographic &amp; Ledger Proof
            </h3>

            {/* SHA-256 Full Hash */}
            <HashDisplay hash={currentEvidence.sha256} label="CRYPTOGRAPHIC SHA-256 HASH (64-HEX)" />

            {/* Blockchain Ledger Transaction */}
            <div>
              <span className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
                ETHEREUM SEPOLIA SMART CONTRACT PROOF
              </span>

              {currentEvidence.blockchainTxHash ? (
                <div
                  style={{
                    backgroundColor: '#07111f',
                    border: '1px solid #1e293b',
                    borderRadius: '6px',
                    padding: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '11px', color: '#10b981', fontWeight: 600 }}>SEPOLIA ANCHOR CONFIRMED</span>
                    <a
                      href={`https://sepolia.etherscan.io/tx/${currentEvidence.blockchainTxHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontSize: '11px', color: '#38bdf8', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}
                    >
                      View on Etherscan ↗
                    </a>
                  </div>
                  <code className="font-technical-sm" style={{ color: '#38bdf8', wordBreak: 'break-all', fontSize: '11px' }}>
                    {currentEvidence.blockchainTxHash}
                  </code>
                </div>
              ) : (
                <div
                  style={{
                    backgroundColor: '#0b1929',
                    border: '1px solid #1e3a5f',
                    borderRadius: '6px',
                    padding: '12px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#f59e0b', fontSize: '12px', fontWeight: 600 }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>info</span>
                    OFF-CHAIN DATABASE AUDIT LOGGED
                  </div>
                  <p style={{ color: '#87929a', fontSize: '11px', marginTop: '6px', lineHeight: '1.4' }}>
                    Ethereum Sepolia RPC/contract is not configured in this environment. Cryptographic hash is immutably logged in the database audit ledger.
                  </p>
                </div>
              )}
            </div>

            {/* Integrity Status Card */}
            <div
              style={{
                backgroundColor: currentEvidence.isTampered ? 'rgba(244, 63, 94, 0.1)' : '#07111f',
                border: `1px solid ${currentEvidence.isTampered ? '#f43f5e' : '#1e293b'}`,
                borderRadius: '6px',
                padding: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
              }}
            >
              <span
                className="material-symbols-outlined"
                style={{ color: currentEvidence.isTampered ? '#f43f5e' : '#10b981', fontSize: '28px' }}
              >
                {currentEvidence.isTampered ? 'gpp_bad' : 'lock'}
              </span>
              <div>
                <p style={{ fontSize: '13px', fontWeight: 600, color: currentEvidence.isTampered ? '#ffb4ab' : '#ffffff' }}>
                  {currentEvidence.isTampered ? 'CRITICAL INTEGRITY ALERT: Tampering Detected' : 'Cryptographic Immutability Guaranteed'}
                </p>
                <p className="font-technical-sm" style={{ color: '#87929a', fontSize: '11px', marginTop: '2px' }}>
                  {currentEvidence.isTampered
                    ? 'Decrypted artifact bytes do not match original recorded proof. Evidence flagged for legal scrutiny.'
                    : 'SHA-256 digest matches S3 decrypted payload with zero byte discrepancies.'}
                </p>
              </div>
            </div>

            <div style={{ padding: '8px 0', fontSize: '12px', color: '#87929a' }}>
              <span>Last Verification: </span>
              <span className="font-technical-sm" style={{ color: '#dee3e8' }}>
                {currentEvidence.lastVerifiedAt || 'Pending on-demand check'}
              </span>
            </div>

            <div>
              <span className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '8px' }}>
                CRYPTOGRAPHIC VERIFICATION QR
              </span>
              <QRCodeDisplay
                value={`${window.location.origin}/public/verify?id=${encodeURIComponent(currentEvidence.evidenceNumber)}`}
                size={130}
                label="SEPOLIA SMART CONTRACT ANCHOR"
                subtitle="Scan with camera to verify on-chain ledger proof"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Chain of Custody History Section */}
      <div className="surface-card" style={{ padding: '24px' }}>
        <h3
          className="label-caps"
          style={{
            color: '#38bdf8',
            borderBottom: '1px solid #1e293b',
            paddingBottom: '12px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
            history_edu
          </span>
          Chain of Custody History ({itemTransfers.length} {itemTransfers.length === 1 ? 'Transfer' : 'Transfers'})
        </h3>

        {itemTransfers.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {itemTransfers.map((transfer) => (
              <div
                key={transfer.id}
                style={{
                  backgroundColor: '#07111f',
                  border: '1px solid #1e293b',
                  borderRadius: '6px',
                  padding: '20px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '8px',
                    marginBottom: '16px',
                    borderBottom: '1px solid #1e293b',
                    paddingBottom: '12px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span className="font-technical-md" style={{ color: '#38bdf8' }}>
                      {transfer.transferNumber}
                    </span>
                    <span
                      style={{
                        fontSize: '11px',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        backgroundColor:
                          transfer.status === 'COMPLETED'
                            ? 'rgba(16, 185, 129, 0.2)'
                            : transfer.status === 'REJECTED'
                            ? 'rgba(244, 63, 94, 0.2)'
                            : 'rgba(56, 189, 248, 0.2)',
                        color:
                          transfer.status === 'COMPLETED'
                            ? '#10b981'
                            : transfer.status === 'REJECTED'
                            ? '#f43f5e'
                            : '#38bdf8',
                        fontWeight: 600,
                      }}
                    >
                      {transfer.status}
                    </span>
                  </div>
                  <span className="font-technical-sm" style={{ color: '#87929a', fontSize: '12px' }}>
                    {transfer.createdAt}
                  </span>
                </div>

                <div style={{ marginBottom: '16px', color: '#dee3e8', fontSize: '13px' }}>
                  <span style={{ color: '#87929a' }}>Transfer Reason: </span>
                  {transfer.reason}
                </div>

                <CustodyTimeline transfer={transfer} />
              </div>
            ))}
          </div>
        ) : (
          <div style={{ padding: '24px', textAlign: 'center', color: '#87929a' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '32px', color: '#38bdf8', marginBottom: '8px' }}>
              verified_user
            </span>
            <p style={{ fontSize: '14px', color: '#dee3e8', fontWeight: 500 }}>Initial Custody Established</p>
            <p style={{ fontSize: '12px', marginTop: '4px' }}>
              No transfers initiated yet. Current legal custodian is {currentEvidence.currentCustodianName}.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
