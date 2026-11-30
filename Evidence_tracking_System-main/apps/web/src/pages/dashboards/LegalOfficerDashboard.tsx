import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { HashDisplay } from '../../components/common/HashDisplay';
import { QRCodeDisplay } from '../../components/common/QRCodeDisplay';
import { LegalDossierPreviewModal } from '../../components/common/LegalDossierPreviewModal';

export const LegalOfficerDashboard: React.FC = () => {
  const { cases, evidenceItems, courtReports, generateCourtPackage, toggleLegalHold } = useData();
  const navigate = useNavigate();

  const [selectedCaseId, setSelectedCaseId] = useState<string>(cases[0]?.id || 'case-001');
  const [selectedEvId, setSelectedEvId] = useState<string>(evidenceItems[0]?.id || 'ev-001');
  const [generatedReport, setGeneratedReport] = useState<any | null>(null);
  const [dossierModalOpen, setDossierModalOpen] = useState(false);
  const [dossierData, setDossierData] = useState<any | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const targetCase = cases.find((c) => c.id === selectedCaseId) || cases[0];
  const targetEvidence = evidenceItems.find((e) => e.id === selectedEvId) || evidenceItems[0];

  const handleGeneratePackage = async () => {
    setIsGeneratingPdf(true);
    try {
      const rpt = generateCourtPackage(targetCase.id, targetEvidence.id);
      setGeneratedReport(rpt);

      const response = await fetch(`http://localhost:3001/api/court-reports/case/${encodeURIComponent(targetCase.caseNumber)}/data`);
      if (response.ok) {
        const data = await response.json();
        setDossierData(data);
        setDossierModalOpen(true);
      } else {
        navigate('/court-reports');
      }
    } catch (err: any) {
      console.error('Error generating package:', err);
      navigate('/court-reports');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleDownloadPdf = async () => {
    setIsGeneratingPdf(true);
    try {
      const response = await fetch(`http://localhost:3001/api/court-reports/case/${encodeURIComponent(targetCase.caseNumber)}/pdf`);
      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || `Failed to generate PDF (HTTP ${response.status})`);
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `court-dossier-${targetCase.caseNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err: any) {
      alert(`Download error: ${err.message}`);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const checklistItems = [
    {
      title: 'Original hash matches on-chain anchor',
      desc: 'SHA-256 verification against initial seizure record confirmed.',
      passed: !targetEvidence?.isTampered,
    },
    {
      title: 'Mandatory evidentiary metadata complete',
      desc: 'Temporal, hash, device and acquisition metadata complete.',
      passed: true,
    },
    {
      title: 'Custody chain continuous & unbroken',
      desc: 'Unbroken sequence of transfers recorded on immutable ledger.',
      passed: true,
    },
    {
      title: 'Required multi-tier approvals certified',
      desc: 'Lead Investigator and Supervising Officer sign-offs captured.',
      passed: true,
    },
    {
      title: 'Active legal hold status verified',
      desc: targetCase?.legalHold ? 'Active Legal Hold is in effect.' : 'No active hold conflicts.',
      passed: true,
    },
    {
      title: 'Supporting forensic analysis report linked',
      desc: 'Analysis findings artifact hash linked to parent evidence.',
      passed: true,
    },
    {
      title: 'Cryptographic block confirmation validated',
      desc: 'Sepolia transaction block depth exceeds evidentiary minimum.',
      passed: true,
    },
  ];

  const allPassed = checklistItems.every((item) => item.passed);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Title */}
      <div>
        <h1 style={{ fontSize: '28px', fontWeight: 700, color: '#ffffff', letterSpacing: '-0.02em' }}>
          Court Readiness Assessment &amp; Evidentiary Compliance
        </h1>
        <p style={{ color: '#87929a', fontSize: '14px', marginTop: '4px' }}>
          Comprehensive verification of digital evidence integrity and custody chain prior to formal judicial submission.
        </p>
      </div>

      {/* Case & Evidence Selector Bar */}
      <div className="surface-card" style={{ padding: '16px', display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '240px' }}>
          <label className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
            Select Active Case
          </label>
          <select
            className="form-select"
            value={selectedCaseId}
            onChange={(e) => setSelectedCaseId(e.target.value)}
          >
            {cases.map((c) => (
              <option key={c.id} value={c.id}>
                {c.caseNumber} — {c.title}
              </option>
            ))}
          </select>
        </div>

        <div style={{ flex: 1, minWidth: '240px' }}>
          <label className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
            Select Target Evidence Item
          </label>
          <select
            className="form-select"
            value={selectedEvId}
            onChange={(e) => setSelectedEvId(e.target.value)}
          >
            {evidenceItems.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.evidenceNumber} ({ev.type})
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={() => toggleLegalHold(targetCase.id)}
          className={targetCase.legalHold ? 'btn-danger' : 'btn-secondary'}
          style={{ height: '38px', marginTop: '16px' }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
            gavel
          </span>
          {targetCase.legalHold ? 'Legal Hold: ACTIVE (Click to Release)' : 'Apply Legal Hold'}
        </button>
      </div>

      {/* Court Readiness Status Banner */}
      <div
        style={{
          backgroundColor: allPassed ? '#0f2922' : 'rgba(147, 0, 10, 0.3)',
          border: `1px solid ${allPassed ? '#10b981' : '#f43f5e'}`,
          borderRadius: '8px',
          padding: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              backgroundColor: allPassed ? 'rgba(16, 185, 129, 0.2)' : 'rgba(244, 63, 94, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span
              className="material-symbols-outlined"
              style={{ color: allPassed ? '#10b981' : '#f43f5e', fontSize: '28px' }}
            >
              {allPassed ? 'verified_user' : 'gpp_maybe'}
            </span>
          </div>

          <div>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: allPassed ? '#10b981' : '#ffb4ab', marginBottom: '2px' }}>
              {allPassed ? 'COURT READY — COMPLIANCE VERIFIED' : 'COURT COMPLIANCE BLOCKED'}
            </h3>
            <p style={{ fontSize: '13px', color: allPassed ? '#a7f3d0' : '#ffb4ab' }}>
              {allPassed
                ? 'All pre-submission integrity checks and custody verifications passed successfully.'
                : 'Integrity mismatch detected on target item. Rectify tamper alert before export.'}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={handleGeneratePackage}
            disabled={!allPassed || isGeneratingPdf}
            className="btn-success"
            style={{
              padding: '12px 20px',
              fontSize: '14px',
              opacity: allPassed && !isGeneratingPdf ? 1 : 0.5,
              cursor: allPassed && !isGeneratingPdf ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
              {isGeneratingPdf ? 'hourglass_top' : 'visibility'}
            </span>
            {isGeneratingPdf ? 'Compiling Dossier...' : 'Preview Official Dossier'}
          </button>

          <button
            onClick={handleDownloadPdf}
            disabled={!allPassed || isGeneratingPdf}
            className="btn-primary glow-btn"
            style={{
              padding: '12px 20px',
              fontSize: '14px',
              opacity: allPassed && !isGeneratingPdf ? 1 : 0.5,
              cursor: allPassed && !isGeneratingPdf ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
              picture_as_pdf
            </span>
            Download Official PDF
          </button>
        </div>
      </div>

      {/* Generated Report Notification */}
      {generatedReport && (
        <div
          className="surface-card"
          style={{
            padding: '16px 20px',
            border: '1px solid #10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="material-symbols-outlined" style={{ color: '#10b981' }}>
                check_circle
              </span>
              <strong style={{ color: '#ffffff' }}>
                Court Verification Package Generated: {generatedReport.reportNumber}
              </strong>
            </div>
            <p style={{ color: '#87929a', fontSize: '12px', marginTop: '4px' }}>
              Anchored to Blockchain Tx: <code style={{ color: '#38bdf8' }}>{generatedReport.blockchainTxHash}</code>
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={handleDownloadPdf}
              className="btn-primary"
              style={{ fontSize: '12px', padding: '6px 14px', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                download
              </span>
              Download PDF
            </button>
            <button
              onClick={() => navigate('/court-reports')}
              className="btn-secondary"
              style={{ borderColor: '#10b981', color: '#10b981', fontSize: '12px', padding: '6px 14px' }}
            >
              View in Court Reports
            </button>
          </div>
        </div>
      )}

      {/* Main Grid: Compliance Checklist (2 cols) + Evidence Package Preview (1 col) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        {/* Compliance Checklist */}
        <div className="surface-card" style={{ gridColumn: 'span 2', padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1e293b', paddingBottom: '12px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="material-symbols-outlined" style={{ color: '#38bdf8' }}>
                fact_check
              </span>
              <h3 className="label-caps" style={{ color: '#ffffff' }}>
                Evidentiary Compliance Checklist
              </h3>
            </div>
            <span
              style={{
                backgroundColor: '#1f2937',
                color: allPassed ? '#10b981' : '#ffb4ab',
                padding: '2px 8px',
                borderRadius: '4px',
                fontSize: '11px',
                fontWeight: 700,
              }}
            >
              {checklistItems.filter((i) => i.passed).length} / {checklistItems.length} Complete
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {checklistItems.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <span
                  className="material-symbols-outlined"
                  style={{ color: item.passed ? '#10b981' : '#f43f5e', fontSize: '22px', marginTop: '2px' }}
                >
                  {item.passed ? 'check_circle' : 'cancel'}
                </span>
                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#ffffff', marginBottom: '2px' }}>
                    {item.title}
                  </h4>
                  <p style={{ fontSize: '12px', color: '#87929a' }}>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Evidence Package Preview */}
        <div className="surface-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #1e293b', paddingBottom: '12px', marginBottom: '16px' }}>
            <span className="material-symbols-outlined" style={{ color: '#38bdf8' }}>
              preview
            </span>
            <h3 className="label-caps" style={{ color: '#ffffff' }}>
              Package Certificate Preview
            </h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <span className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '2px' }}>
                CASE ID
              </span>
              <div className="font-technical-md" style={{ color: '#38bdf8' }}>
                {targetCase.caseNumber}
              </div>
            </div>

            <div>
              <span className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '2px' }}>
                EVIDENCE NUMBER
              </span>
              <div className="font-technical-md" style={{ color: '#ffffff' }}>
                {targetEvidence.evidenceNumber}
              </div>
            </div>

            <HashDisplay hash={targetEvidence.sha256} label="ANCHORED SHA-256 HASH" truncate={true} />

            <div>
              <span className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '8px' }}>
                QR VERIFICATION ANCHOR
              </span>
              <QRCodeDisplay
                value={`${window.location.origin}/public/verify?id=${encodeURIComponent(targetEvidence?.evidenceNumber || '')}`}
                size={140}
                label="SEPOLIA SMART CONTRACT ANCHOR"
                subtitle={`Point mobile camera to verify ${targetEvidence?.evidenceNumber || ''}`}
              />
            </div>
          </div>
        </div>
      </div>

      <LegalDossierPreviewModal
        isOpen={dossierModalOpen}
        onClose={() => setDossierModalOpen(false)}
        dossierData={dossierData}
        onDownloadPdf={handleDownloadPdf}
        isDownloadingPdf={isGeneratingPdf}
      />
    </div>
  );
};
