import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { HashDisplay } from '../components/common/HashDisplay';
import { StatusBadge } from '../components/common/StatusBadge';
import { QRCodeDisplay } from '../components/common/QRCodeDisplay';

export const PublicVerificationPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const queryParam = searchParams.get('id') || searchParams.get('query') || '';
  const [inputVal, setInputVal] = useState(queryParam);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [verificationResult, setVerificationResult] = useState<any | null>(null);

  const runVerification = async (query: string) => {
    let cleanQuery = query.trim();
    if (!cleanQuery) return;

    // Support pasted URLs from QR scans e.g. http://localhost:5173/public/verify?id=EV-IMG-0052
    if (cleanQuery.includes('?') || cleanQuery.startsWith('http://') || cleanQuery.startsWith('https://')) {
      try {
        const urlObj = new URL(cleanQuery, window.location.origin);
        const extracted = urlObj.searchParams.get('id') || urlObj.searchParams.get('query');
        if (extracted) {
          cleanQuery = extracted.trim();
        }
      } catch {
        const match = cleanQuery.match(/[?&](?:id|query)=([^&#]+)/);
        if (match && match[1]) {
          cleanQuery = decodeURIComponent(match[1]).trim();
        }
      }
    }

    setInputVal(cleanQuery);
    setLoading(true);
    setSearched(true);
    setVerificationResult(null);

    try {
      const res = await fetch(`http://localhost:3001/api/blockchain/verify/${encodeURIComponent(cleanQuery)}`);
      const data = await res.json();
      setVerificationResult(data);
    } catch (err: any) {
      setVerificationResult({
        status: 'UNAVAILABLE',
        verified: false,
        message: `Failed to connect to verification backend: ${err.message}`,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (queryParam) {
      runVerification(queryParam);
    }
  }, [queryParam]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    runVerification(inputVal);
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

  const currentUrl = `${window.location.origin}/public/verify?id=${encodeURIComponent(inputVal.trim())}`;

  return (
    <div
      className="grid-bg"
      style={{
        minHeight: '100vh',
        backgroundColor: '#07111f',
        color: '#dee3e8',
        padding: '32px 24px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      {/* Top Bar */}
      <div style={{ width: '100%', maxWidth: '900px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              backgroundColor: 'rgba(56, 189, 248, 0.1)',
              border: '1px solid rgba(56, 189, 248, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span className="material-symbols-outlined fill" style={{ color: '#38bdf8', fontSize: '20px' }}>
              shield_lock
            </span>
          </div>
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#ffffff' }}>EvidenceVault</h2>
            <p className="font-technical-sm" style={{ color: '#38bdf8', fontSize: '10px' }}>
              PUBLIC JUDICIAL &amp; SMART CONTRACT VERIFIER
            </p>
          </div>
        </div>

        <button onClick={() => navigate('/login')} className="btn-secondary" style={{ fontSize: '12px', padding: '6px 14px' }}>
          Officer Login &rarr;
        </button>
      </div>

      {/* Main Terminal Card */}
      <div style={{ width: '100%', maxWidth: '900px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div className="surface-card" style={{ padding: '32px', textAlign: 'center' }}>
          <h1 style={{ fontSize: '26px', fontWeight: 700, color: '#38bdf8', marginBottom: '8px' }}>
            Verify Forensic Evidence on Blockchain
          </h1>
          <p style={{ color: '#87929a', fontSize: '14px', maxWidth: '640px', margin: '0 auto 24px auto' }}>
            Direct cryptographic query against the Ethereum Sepolia smart contract registry and SHA-256 storage records.
          </p>

          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '12px', maxWidth: '700px', margin: '0 auto' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <span
                className="material-symbols-outlined"
                style={{
                  position: 'absolute',
                  left: '12px',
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
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder="Enter Evidence ID (e.g. EV-IMG-0052) or SHA-256 Hash..."
                style={{ paddingLeft: '40px', paddingRight: '12px', fontSize: '14px', height: '48px' }}
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary glow-btn"
              style={{ padding: '0 24px', height: '48px', fontWeight: 700 }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
                verified_user
              </span>
              {loading ? 'QUERYING CONTRACT...' : 'VERIFY ON BLOCKCHAIN'}
            </button>
          </form>
        </div>

        {/* Loading Indicator */}
        {loading && (
          <div className="surface-card" style={{ padding: '32px', textAlign: 'center', color: '#38bdf8' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '36px', animation: 'spin 1s linear infinite' }}>
              sync
            </span>
            <p style={{ marginTop: '12px', fontSize: '14px', fontWeight: 600 }}>
              Querying Ethereum Sepolia Smart Contract &amp; Audit Ledger...
            </p>
            <p className="font-technical-sm" style={{ color: '#87929a', fontSize: '11px', marginTop: '4px' }}>
              Contract: 0xb15df159e0D72d9ebD20C8a795ce6D874076CF9d
            </p>
          </div>
        )}

        {/* Real Structured Verification Receipt */}
        {!loading && searched && verificationResult && (
          <div>
            {verificationResult.status === 'NOT_FOUND' ? (
              <div className="surface-card" style={{ padding: '36px', textAlign: 'center', color: '#87929a' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '48px', color: '#ffb4ab', marginBottom: '8px' }}>
                  search_off
                </span>
                <h3 style={{ fontSize: '18px', color: '#ffffff', fontWeight: 600 }}>
                  No Record Found for "{verificationResult.query}"
                </h3>
                <p style={{ fontSize: '13px', marginTop: '6px' }}>
                  The requested evidence identifier or SHA-256 hash was not found in the evidence vault or smart contract registry.
                </p>
              </div>
            ) : (
              <div
                className="surface-card"
                style={{
                  padding: '28px',
                  border: `1px solid ${getStatusColor(verificationResult.status)}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '20px',
                }}
              >
                {/* Status Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1e293b', paddingBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span
                      className="material-symbols-outlined fill"
                      style={{ color: getStatusColor(verificationResult.status), fontSize: '36px' }}
                    >
                      {verificationResult.status === 'VERIFIED'
                        ? 'verified'
                        : verificationResult.status === 'UNANCHORED'
                        ? 'info'
                        : 'gpp_bad'}
                    </span>
                    <div>
                      <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#ffffff' }}>
                        {verificationResult.status === 'VERIFIED'
                          ? 'CERTIFIED ON-CHAIN PROOF CONFIRMED'
                          : verificationResult.status === 'UNANCHORED'
                          ? 'OFF-CHAIN DATABASE RECORD (UNANCHORED)'
                          : verificationResult.status === 'TAMPER_ALERT'
                          ? 'CRITICAL INTEGRITY ALERT'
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

                {/* Metadata Grid */}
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
                        CASE ASSOCIATED
                      </span>
                      <div style={{ color: '#dee3e8' }}>
                        {verificationResult.dbRecord.caseNumber} &bull; {verificationResult.dbRecord.caseTitle}
                      </div>
                    </div>

                    <div>
                      <span className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
                        ACQUISITION TIMESTAMP
                      </span>
                      <div className="font-technical-sm" style={{ color: '#87929a' }}>
                        {verificationResult.dbRecord.registeredAt}
                      </div>
                    </div>

                    <div>
                      <span className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
                        LEGAL CUSTODIAN
                      </span>
                      <div style={{ color: '#dee3e8', fontWeight: 600 }}>
                        {verificationResult.dbRecord.currentCustodianName}
                      </div>
                    </div>
                  </div>
                )}

                {/* Hashes Display */}
                {verificationResult.dbRecord?.sha256 && (
                  <HashDisplay hash={verificationResult.dbRecord.sha256} label="STORED BITSTREAM SHA-256 HASH" />
                )}

                {/* On-Chain Record Box */}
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
                        <span style={{ color: '#87929a' }}>Registered By Address:</span>
                        <div style={{ color: '#dee3e8', fontFamily: 'monospace', wordBreak: 'break-all' }}>
                          {verificationResult.onChainRecord.registeredBy}
                        </div>
                      </div>
                      <div>
                        <span style={{ color: '#87929a' }}>Registered Timestamp:</span>
                        <div style={{ color: '#dee3e8' }}>
                          {verificationResult.onChainRecord.registeredAt || 'Confirmed'}
                        </div>
                      </div>
                      <div>
                        <span style={{ color: '#87929a' }}>Blockchain Transaction:</span>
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
                            <span style={{ color: '#87929a' }}>Confirmed in smart contract mapping</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div style={{ color: '#f59e0b', fontSize: '12px' }}>
                      Record is not anchored to Ethereum Sepolia. Immutability relies on PostgreSQL database audit ledger.
                    </div>
                  )}
                </div>

                {/* Scannable Verification QR Code */}
                <div style={{ display: 'flex', justifyContent: 'center', marginTop: '8px' }}>
                  <QRCodeDisplay
                    value={currentUrl}
                    size={120}
                    label="PERMANENT PUBLIC VERIFICATION QR"
                    subtitle="Scan with camera to re-verify cryptographic proof at any time."
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
