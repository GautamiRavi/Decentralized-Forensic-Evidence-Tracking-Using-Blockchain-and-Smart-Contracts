import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { HashDisplay } from '../../components/common/HashDisplay';
import { PipelineStepper } from '../../components/common/PipelineStepper';
import { StatusBadge } from '../../components/common/StatusBadge';

export const ForensicAnalystDashboard: React.FC = () => {
  const { evidenceItems, verifyEvidence, simulateTamper } = useData();
  const navigate = useNavigate();

  const [selectedEvId, setSelectedEvId] = useState<string>(evidenceItems[0]?.id || 'ev-001');
  const [pipelineStep, setPipelineStep] = useState<number>(3);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState<{ success: boolean; hash: string; message: string } | null>(null);

  const selectedEvidence = evidenceItems.find((e) => e.id === selectedEvId) || evidenceItems[0];

  const handleVerify = async () => {
    setIsVerifying(true);
    setVerifyResult(null);

    // Simulate animated verification pipeline progression
    setPipelineStep(1);
    await new Promise((r) => setTimeout(r, 400));
    setPipelineStep(2);
    await new Promise((r) => setTimeout(r, 400));
    setPipelineStep(3);
    await new Promise((r) => setTimeout(r, 400));
    setPipelineStep(4);
    await new Promise((r) => setTimeout(r, 400));
    setPipelineStep(5);

    const result = await verifyEvidence(selectedEvidence.id);
    setVerifyResult(result);
    setIsVerifying(false);
  };

  const handleTamperToggle = () => {
    simulateTamper(selectedEvidence.id);
    setVerifyResult(null);
    setPipelineStep(3);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <span className="label-caps" style={{ color: '#38bdf8' }}>
            CASE #{selectedEvidence?.caseNumber} &gt; EVIDENCE EXAMINATION LAB
          </span>
          <h1 style={{ fontSize: '28px', fontWeight: 700, color: '#ffffff', letterSpacing: '-0.02em', marginTop: '4px' }}>
            Assigned Evidence Analysis
          </h1>
        </div>

        <button
          onClick={() => navigate('/verification')}
          className="btn-secondary"
        >
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
            history
          </span>
          Ledger Verification History
        </button>
      </div>

      {/* Top Grid: Primary Evidence Artifact (2 cols) + Integrity Operations (1 col) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        {/* Primary Evidence Artifact */}
        <div className="surface-card" style={{ gridColumn: 'span 2', padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #1e293b', paddingBottom: '12px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="material-symbols-outlined" style={{ color: '#38bdf8' }}>
                memory
              </span>
              <h3 className="label-caps" style={{ color: '#ffffff' }}>
                Primary Evidence Artifact: {selectedEvidence?.evidenceNumber}
              </h3>
            </div>
            <StatusBadge status={selectedEvidence?.state || 'IN_CUSTODY'} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <HashDisplay hash={selectedEvidence?.sha256 || ''} label="ORIGINAL HASH (SHA-256)" />
            </div>
            <div>
              <span className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
                ARTIFACT TYPE &amp; SIZE
              </span>
              <div className="font-technical-md" style={{ color: '#dee3e8', paddingTop: '8px' }}>
                {selectedEvidence?.type} &bull; {( (selectedEvidence?.sizeBytes || 0) / (1024 * 1024) ).toFixed(1)} MB
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <span className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
                ENCRYPTED STORAGE LOCATION
              </span>
              <div className="font-technical-md" style={{ color: '#87929a', fontSize: '12px' }}>
                {selectedEvidence?.storageKey}
              </div>
            </div>
            <div>
              <span className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
                LAST LEDGER VERIFICATION
              </span>
              <div className="font-technical-md" style={{ color: '#38bdf8', fontSize: '13px' }}>
                {selectedEvidence?.lastVerifiedAt || 'Pending Verification'}
              </div>
            </div>
          </div>

          {/* Verification Status Alert Result */}
          {verifyResult && (
            <div
              style={{
                padding: '12px 16px',
                borderRadius: '6px',
                backgroundColor: verifyResult.success ? 'rgba(16, 185, 129, 0.15)' : 'rgba(244, 63, 94, 0.2)',
                border: `1px solid ${verifyResult.success ? '#10b981' : '#f43f5e'}`,
                color: verifyResult.success ? '#10b981' : '#ffb4ab',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                marginTop: '12px',
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>
                {verifyResult.success ? 'check_circle' : 'gpp_maybe'}
              </span>
              <div>
                <p style={{ fontWeight: 700, fontSize: '13px' }}>
                  {verifyResult.success ? 'INTEGRITY CONFIRMED' : 'INTEGRITY ALERT: MISMATCH DETECTED'}
                </p>
                <p style={{ fontSize: '12px', opacity: 0.9 }}>{verifyResult.message}</p>
              </div>
            </div>
          )}
        </div>

        {/* Integrity Operations & Demo Tamper Tool */}
        <div className="surface-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #1e293b', paddingBottom: '12px', marginBottom: '12px' }}>
              <span className="material-symbols-outlined" style={{ color: '#38bdf8' }}>
                verified_user
              </span>
              <h3 className="label-caps" style={{ color: '#ffffff' }}>
                Integrity Operations
              </h3>
            </div>
            <p style={{ color: '#87929a', fontSize: '13px', marginBottom: '16px' }}>
              Decrypt object container from protected MinIO storage and re-compute cryptographic SHA-256 against on-chain proof.
            </p>

            <button
              onClick={handleVerify}
              disabled={isVerifying}
              className="btn-primary glow-btn"
              style={{ width: '100%', padding: '12px', marginBottom: '16px' }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                sync
              </span>
              {isVerifying ? 'CALCULATING HASH...' : 'VERIFY EVIDENCE INTEGRITY'}
            </button>
          </div>

          {/* Demo Tamper Simulation Box */}
          <div
            style={{
              border: selectedEvidence?.isTampered ? '1px solid #f43f5e' : '1px solid #374151',
              backgroundColor: selectedEvidence?.isTampered ? 'rgba(244, 63, 94, 0.15)' : '#07111f',
              borderRadius: '6px',
              padding: '12px',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span className="material-symbols-outlined" style={{ color: '#f43f5e', fontSize: '18px' }}>
                  warning
                </span>
                <span className="font-technical-sm" style={{ color: '#f43f5e', fontWeight: 700 }}>
                  INTEGRITY TAMPER TEST
                </span>
              </div>
              <button
                onClick={handleTamperToggle}
                style={{
                  padding: '3px 8px',
                  backgroundColor: selectedEvidence?.isTampered ? '#f43f5e' : '#374151',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '4px',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {selectedEvidence?.isTampered ? 'Reset to Clean' : 'Simulate Corrupt Byte'}
              </button>
            </div>
            <p style={{ color: '#87929a', fontSize: '11px', lineHeight: 1.4 }}>
              Injects a simulated bit-flip into storage to demonstrate automated tamper lockdown and supervisor alert trigger.
            </p>
          </div>
        </div>
      </div>

      {/* Verification Pipeline Component */}
      <PipelineStepper currentStep={pipelineStep} isError={selectedEvidence?.isTampered} />

      {/* Assigned Evidence Artifacts Table */}
      <div className="surface-card" style={{ padding: '20px' }}>
        <h3 className="label-caps" style={{ color: '#ffffff', marginBottom: '16px' }}>
          Assigned Laboratory Evidence
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {evidenceItems.map((ev) => (
            <div
              key={ev.id}
              onClick={() => {
                setSelectedEvId(ev.id);
                setVerifyResult(null);
              }}
              style={{
                backgroundColor: ev.id === selectedEvidence?.id ? '#1f2937' : '#07111f',
                border: ev.id === selectedEvidence?.id ? '1px solid #38bdf8' : '1px solid #1e293b',
                borderRadius: '6px',
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="font-technical-md" style={{ color: '#38bdf8' }}>
                    {ev.evidenceNumber}
                  </span>
                  <span style={{ color: '#87929a' }}>&bull;</span>
                  <span style={{ color: '#ffffff', fontWeight: 600 }}>{ev.type}</span>
                  <span style={{ color: '#87929a' }}>({ev.caseNumber})</span>
                </div>
                <p style={{ color: '#87929a', fontSize: '12px', marginTop: '2px' }}>{ev.description}</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <StatusBadge status={ev.state} />
                <span className="font-technical-sm" style={{ color: '#87929a', fontSize: '11px' }}>
                  {ev.registeredAt}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
