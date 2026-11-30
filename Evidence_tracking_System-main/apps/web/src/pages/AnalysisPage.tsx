import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { HashDisplay } from '../components/common/HashDisplay';
import { PipelineStepper } from '../components/common/PipelineStepper';
import { StatusBadge } from '../components/common/StatusBadge';

export const AnalysisPage: React.FC = () => {
  const { evidenceItems, verifyEvidence, simulateTamper } = useData();

  const [selectedEvId, setSelectedEvId] = useState(evidenceItems[0]?.id || 'ev-001');
  const [pipelineStep, setPipelineStep] = useState(3);
  const [isVerifying, setIsVerifying] = useState(false);
  const [result, setResult] = useState<{ success: boolean; hash: string; message: string } | null>(null);

  const selectedEvidence = evidenceItems.find((e) => e.id === selectedEvId) || evidenceItems[0];

  const handleVerify = async () => {
    setIsVerifying(true);
    setResult(null);

    setPipelineStep(1);
    await new Promise((r) => setTimeout(r, 400));
    setPipelineStep(2);
    await new Promise((r) => setTimeout(r, 400));
    setPipelineStep(3);
    await new Promise((r) => setTimeout(r, 400));
    setPipelineStep(4);
    await new Promise((r) => setTimeout(r, 400));
    setPipelineStep(5);

    const res = await verifyEvidence(selectedEvidence.id);
    setResult(res);
    setIsVerifying(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Title */}
      <div>
        <h1 style={{ fontSize: '28px', fontWeight: 700, color: '#ffffff', letterSpacing: '-0.02em' }}>
          Forensic Analysis &amp; Integrity Verification Lab
        </h1>
        <p style={{ color: '#87929a', fontSize: '14px', marginTop: '4px' }}>
          Real-time object hash recomputation, active tamper lockdown testing &amp; derivative artifact uploads.
        </p>
      </div>

      {/* Target Selector Bar */}
      <div className="surface-card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '280px' }}>
          <label className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
            Select Artifact for Forensic Analysis
          </label>
          <select
            className="form-select"
            value={selectedEvId}
            onChange={(e) => {
              setSelectedEvId(e.target.value);
              setResult(null);
              setPipelineStep(3);
            }}
          >
            {evidenceItems.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.evidenceNumber} ({ev.type}) — Case: {ev.caseNumber}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
          <button
            onClick={() => simulateTamper(selectedEvidence.id)}
            className={selectedEvidence?.isTampered ? 'btn-primary' : 'btn-danger'}
            style={{ height: '38px' }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
              warning
            </span>
            {selectedEvidence?.isTampered ? 'Reset to Clean (Pass)' : 'Simulate Tampered File'}
          </button>
        </div>
      </div>

      {/* Verification Stepper */}
      <PipelineStepper currentStep={pipelineStep} isError={selectedEvidence?.isTampered} />

      {/* Evidence & Hash Inspection Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        <div className="surface-card" style={{ gridColumn: 'span 2', padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1e293b', paddingBottom: '12px', marginBottom: '20px' }}>
            <h3 className="label-caps" style={{ color: '#ffffff' }}>
              Artifact Cryptographic Inspection: {selectedEvidence?.evidenceNumber}
            </h3>
            <StatusBadge status={selectedEvidence?.state || 'IN_CUSTODY'} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <HashDisplay hash={selectedEvidence?.sha256 || ''} label="EXPECTED ON-CHAIN SEPOLIA HASH" />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <span className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
                  STORAGE STATUS
                </span>
                <div style={{ color: '#dee3e8' }}>
                  {selectedEvidence?.isTampered ? (
                    <span style={{ color: '#ffb4ab', fontWeight: 700 }}>
                      BITSTREAM CORRUPTED (SIMULATION)
                    </span>
                  ) : (
                    <span style={{ color: '#10b981', fontWeight: 700 }}>
                      SECURE &amp; CLEAN (AES-256-GCM)
                    </span>
                  )}
                </div>
              </div>

              <div>
                <span className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
                  LAST AUDIT CHECK
                </span>
                <div className="font-technical-sm" style={{ color: '#38bdf8' }}>
                  {selectedEvidence?.lastVerifiedAt || 'Pending Re-verification'}
                </div>
              </div>
            </div>

            {result && (
              <div
                style={{
                  padding: '14px',
                  borderRadius: '6px',
                  backgroundColor: result.success ? 'rgba(16, 185, 129, 0.15)' : 'rgba(244, 63, 94, 0.2)',
                  border: `1px solid ${result.success ? '#10b981' : '#f43f5e'}`,
                  color: result.success ? '#10b981' : '#ffb4ab',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '28px' }}>
                  {result.success ? 'verified' : 'gpp_bad'}
                </span>
                <div>
                  <p style={{ fontWeight: 700 }}>
                    {result.success ? 'VERIFICATION SUCCESSFUL' : 'CRITICAL INTEGRITY ALERT'}
                  </p>
                  <p style={{ fontSize: '12px' }}>{result.message}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Verification Action Box */}
        <div className="surface-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h3 className="label-caps" style={{ color: '#ffffff', marginBottom: '12px' }}>
              Execution Control
            </h3>
            <p style={{ color: '#87929a', fontSize: '13px', marginBottom: '20px' }}>
              Perform live bitstream extraction and sha256 checksum comparison against the deployed smart contract registry.
            </p>

            <button
              onClick={handleVerify}
              disabled={isVerifying}
              className="btn-primary glow-btn"
              style={{ width: '100%', padding: '14px', fontWeight: 700 }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                sync
              </span>
              {isVerifying ? 'CALCULATING STREAM...' : 'RUN HASH VERIFICATION'}
            </button>
          </div>

          <div
            style={{
              padding: '12px',
              backgroundColor: '#07111f',
              border: '1px solid #1e293b',
              borderRadius: '6px',
              marginTop: '16px',
            }}
          >
            <span className="label-caps" style={{ color: '#87929a', fontSize: '10px', display: 'block', marginBottom: '4px' }}>
              PROTOCOL NOTICE
            </span>
            <p className="font-technical-sm" style={{ color: '#87929a', fontSize: '11px', lineHeight: 1.4 }}>
              Any hash difference causes immediate status shift to INTEGRITY_ALERT and locks all downstream actions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
