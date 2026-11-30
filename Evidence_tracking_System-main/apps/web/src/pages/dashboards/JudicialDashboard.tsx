import React, { useState } from 'react';
import { HashDisplay } from '../../components/common/HashDisplay';
import { StatusBadge } from '../../components/common/StatusBadge';
import { QRCodeDisplay } from '../../components/common/QRCodeDisplay';

export const JudicialDashboard: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<any | null>(null);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsVerifying(true);
    setHasSearched(true);
    setVerificationResult(null);

    try {
      const res = await fetch(`http://localhost:3001/api/blockchain/verify/${encodeURIComponent(searchQuery.trim())}`);
      const data = await res.json();
      setVerificationResult(data);
    } catch (err: any) {
      setVerificationResult({
        status: 'UNAVAILABLE',
        verified: false,
        message: `Failed to query smart contract verification endpoint: ${err.message}`,
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'VERIFIED':
        return '#10b981';
      case 'UNANCHORED':
        return '#f59e0b';
      case 'TAMPER_ALERT':
      case 'MISMATCH':
        return '#f43f5e';
      default:
        return '#87929a';
    }
  };

  const currentUrl = `${window.location.origin}/public/verify?id=${encodeURIComponent(searchQuery.trim())}`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1000px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '8px' }}>
        <div
          style={{
            width: '48px',
            height: '48px',
            borderRadius: '50%',
            backgroundColor: 'rgba(56, 189, 248, 0.1)',
            border: '1px solid rgba(56, 189, 248, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 12px auto',
          }}
        >
          <span className="material-symbols-outlined fill" style={{ color: '#38bdf8', fontSize: '28px' }}>
            gavel
          </span>
        </div>
        <h1 style={{ fontSize: '28px', fontWeight: 700, color: '#ffffff', letterSpacing: '-0.02em' }}>
          Judicial Cryptographic Verification Terminal
        </h1>
        <p style={{ color: '#87929a', fontSize: '14px', maxWidth: '640px', margin: '6px auto 0 auto' }}>
          Independent smart contract validation for digital forensic evidence artifacts and court dossiers.
        </p>
      </div>

      {/* Verification Query Box */}
      <div className="surface-card" style={{ padding: '28px', textAlign: 'center' }}>
        <form onSubmit={handleVerify} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ position: 'relative' }}>
            <span
              className="material-symbols-outlined"
              style={{
                position: 'absolute',
                left: '14px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#87929a',
              }}
            >
              search
            </span>
            <input
              type="text"
              className="form-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Enter Evidence Number (e.g. EV-IMG-0052) or SHA-256 Hash..."
              required
              style={{
                padding: '14px 14px 14px 44px',
                fontSize: '15px',
                backgroundColor: '#07111f',
              }}
            />
          </div>

          <button
            type="submit"
            disabled={isVerifying}
            className="btn-primary glow-btn"
            style={{
              padding: '14px 28px',
              fontSize: '14px',
              fontWeight: 700,
              letterSpacing: '0.05em',
              alignSelf: 'center',
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
              verified_user
            </span>
            {isVerifying ? 'QUERYING ETHEREUM SEPOLIA...' : 'VERIFY ON BLOCKCHAIN'}
          </button>
        </form>
      </div>

      {/* Loading state */}
      {isVerifying && (
        <div className="surface-card" style={{ padding: '32px', textAlign: 'center', color: '#38bdf8' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '36px', animation: 'spin 1s linear infinite' }}>
            sync
          </span>
          <p style={{ marginTop: '12px', fontSize: '14px', fontWeight: 600 }}>
            Querying Ethereum Sepolia Smart Contract &amp; Audit Ledger...
          </p>
          <p className="font-technical-sm" style={{ color: '#87929a', fontSize: '11px', marginTop: '4px' }}>
            Target Contract: 0xb15df159e0D72d9ebD20C8a795ce6D874076CF9d
          </p>
        </div>
      )}

      {/* Real Verification Result Receipt */}
      {!isVerifying && hasSearched && verificationResult && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {verificationResult.status === 'NOT_FOUND' ? (
            <div className="surface-card" style={{ padding: '36px', textAlign: 'center', color: '#87929a' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '48px', color: '#ffb4ab', marginBottom: '8px' }}>
                search_off
              </span>
              <h3 style={{ fontSize: '18px', color: '#ffffff', fontWeight: 600 }}>
                No Record Found for "{verificationResult.query}"
              </h3>
              <p style={{ fontSize: '13px', marginTop: '6px' }}>
                Please verify the Evidence Number formatting or SHA-256 hash.
              </p>
            </div>
          ) : (
            <div
              className="surface-card"
              style={{
                border: `1px solid ${getStatusColor(verificationResult.status)}`,
                padding: '24px',
                backgroundColor: '#111827',
                display: 'flex',
                flexDirection: 'column',
                gap: '20px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1e293b', paddingBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      backgroundColor: `${getStatusColor(verificationResult.status)}20`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <span
                      className="material-symbols-outlined"
                      style={{ color: getStatusColor(verificationResult.status), fontSize: '24px' }}
                    >
                      {verificationResult.status === 'VERIFIED'
                        ? 'verified'
                        : verificationResult.status === 'UNANCHORED'
                        ? 'info'
                        : 'gpp_bad'}
                    </span>
                  </div>

                  <div>
                    <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#ffffff' }}>
                      {verificationResult.status === 'VERIFIED'
                        ? 'SMART CONTRACT VERIFICATION CONFIRMED'
                        : verificationResult.status === 'UNANCHORED'
                        ? 'OFF-CHAIN DATABASE RECORD (UNANCHORED)'
                        : verificationResult.status === 'TAMPER_ALERT'
                        ? 'CRITICAL INTEGRITY MISMATCH'
                        : 'CRYPTOGRAPHIC HASH MISMATCH'}
                    </h3>
                    <p className="font-technical-sm" style={{ color: getStatusColor(verificationResult.status), fontSize: '12px', marginTop: '2px' }}>
                      {verificationResult.message}
                    </p>
                  </div>
                </div>

                {verificationResult.dbRecord?.state && (
                  <StatusBadge status={verificationResult.dbRecord.state} />
                )}
              </div>

              {/* Grid Metadata */}
              {verificationResult.dbRecord && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                  <div>
                    <span className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
                      EVIDENCE IDENTIFIER
                    </span>
                    <div className="font-technical-md" style={{ color: '#38bdf8' }}>
                      {verificationResult.dbRecord.evidenceNumber}
                    </div>
                  </div>

                  <div>
                    <span className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
                      CASE CONTEXT
                    </span>
                    <div style={{ color: '#dee3e8' }}>
                      {verificationResult.dbRecord.caseNumber} &bull; {verificationResult.dbRecord.caseTitle}
                    </div>
                  </div>

                  <div>
                    <span className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
                      ACQUISITION DATE
                    </span>
                    <div className="font-technical-sm" style={{ color: '#87929a' }}>
                      {verificationResult.dbRecord.registeredAt}
                    </div>
                  </div>

                  <div>
                    <span className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
                      CURRENT LEGAL CUSTODIAN
                    </span>
                    <div style={{ color: '#dee3e8', fontWeight: 600 }}>
                      {verificationResult.dbRecord.currentCustodianName}
                    </div>
                  </div>
                </div>
              )}

              {/* SHA-256 Hash Display */}
              {verificationResult.dbRecord?.sha256 && (
                <HashDisplay hash={verificationResult.dbRecord.sha256} label="BITSTREAM COMPUTED SHA-256 HASH" />
              )}

              {/* On-Chain Record Details */}
              <div style={{ backgroundColor: '#07111f', border: '1px solid #1e293b', borderRadius: '6px', padding: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span className="label-caps" style={{ color: '#38bdf8' }}>
                    ETHEREUM SEPOLIA SMART CONTRACT STATE
                  </span>
                  <span className="font-technical-sm" style={{ color: '#87929a', fontSize: '11px' }}>
                    Contract: {verificationResult.contractAddress}
                  </span>
                </div>

                {verificationResult.existsOnChain && verificationResult.onChainRecord ? (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px', fontSize: '11px' }}>
                    <div>
                      <span style={{ color: '#87929a' }}>On-Chain File Hash:</span>
                      <div style={{ color: '#38bdf8', fontFamily: 'monospace', wordBreak: 'break-all' }}>
                        {verificationResult.onChainRecord.fileHash}
                      </div>
                    </div>
                    <div>
                      <span style={{ color: '#87929a' }}>Signer Address:</span>
                      <div style={{ color: '#dee3e8', fontFamily: 'monospace', wordBreak: 'break-all' }}>
                        {verificationResult.onChainRecord.registeredBy}
                      </div>
                    </div>
                    <div>
                      <span style={{ color: '#87929a' }}>Smart Contract Confirmation:</span>
                      <div>
                        {verificationResult.explorerUrl ? (
                          <a
                            href={verificationResult.explorerUrl}
                            target="_blank"
                            rel="noreferrer"
                            style={{ color: '#38bdf8', textDecoration: 'none' }}
                          >
                            {verificationResult.txHash?.substring(0, 18)}... View on Etherscan ↗
                          </a>
                        ) : (
                          <span style={{ color: '#10b981' }}>Confirmed in contract storage</span>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div style={{ color: '#f59e0b', fontSize: '12px' }}>
                    Record is not registered on Ethereum Sepolia. Immutability maintained via off-chain database audit ledger.
                  </div>
                )}
              </div>

              {/* QR Verification Code */}
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <QRCodeDisplay
                  value={currentUrl}
                  size={120}
                  label="JUDICIAL VERIFICATION QR"
                  subtitle="Scan to launch public cryptographic verification."
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
