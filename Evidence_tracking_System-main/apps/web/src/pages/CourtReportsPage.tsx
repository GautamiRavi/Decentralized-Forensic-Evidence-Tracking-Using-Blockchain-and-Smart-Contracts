import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { HashDisplay } from '../components/common/HashDisplay';
import { StatusBadge } from '../components/common/StatusBadge';
import { QRVerificationModal } from '../components/common/QRVerificationModal';
import { LegalDossierPreviewModal } from '../components/common/LegalDossierPreviewModal';

export const CourtReportsPage: React.FC = () => {
  const { cases, courtReports, evidenceItems } = useData();
  const navigate = useNavigate();

  const [selectedCaseId, setSelectedCaseId] = useState<string>(cases[0]?.caseNumber || 'INV-2024-089');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [activeEvNumber, setActiveEvNumber] = useState('EV-IMG-0042');
  const [dossierModalOpen, setDossierModalOpen] = useState(false);
  const [dossierData, setDossierData] = useState<any | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfDownloadError, setPdfDownloadError] = useState<string | null>(null);

  // Filter cases based on search query
  const filteredCases = cases.filter((c) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return c.caseNumber.toLowerCase().includes(q) || c.title.toLowerCase().includes(q) || c.id.toLowerCase() === q;
  });

  const currentCase = cases.find(
    (c) => c.caseNumber === selectedCaseId || c.id === selectedCaseId
  ) || filteredCases[0];

  // Filter reports strictly for the selected case
  const caseReports = courtReports.filter(
    (r) => currentCase && (r.caseNumber === currentCase.caseNumber || r.caseNumber === currentCase.id)
  );

  // Filter evidence items strictly for this case
  const caseEvidence = evidenceItems.filter(
    (e) => currentCase && (e.caseId === currentCase.id || e.caseNumber === currentCase.caseNumber)
  );

  const handleDownloadPdf = async (caseNum: string) => {
    setIsGeneratingPdf(true);
    setPdfDownloadError(null);
    try {
      const response = await fetch(`http://localhost:3001/api/court-reports/case/${encodeURIComponent(caseNum)}/pdf`);
      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || `Failed to generate PDF (HTTP ${response.status})`);
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `court-dossier-${caseNum}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err: any) {
      setPdfDownloadError(err.message);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handlePreviewDossier = async (caseNum: string) => {
    try {
      const response = await fetch(`http://localhost:3001/api/court-reports/case/${encodeURIComponent(caseNum)}/data`);
      if (response.ok) {
        const data = await response.json();
        setDossierData(data);
        setDossierModalOpen(true);
      } else {
        alert('Could not load dossier data for this case.');
      }
    } catch (err: any) {
      alert(`Error loading dossier: ${err.message}`);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 700, color: '#ffffff', letterSpacing: '-0.02em' }}>
            Court Evidentiary Packages &amp; Legal Reports
          </h1>
          <p style={{ color: '#87929a', fontSize: '14px', marginTop: '4px' }}>
            Generate and export formal, print-ready PDF evidentiary dossiers isolated by case.
          </p>
        </div>

        <button
          onClick={() => navigate('/court-readiness')}
          className="btn-primary glow-btn"
        >
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
            add
          </span>
          Assess Court Readiness
        </button>
      </div>

      {/* Case Selection & Filter Bar */}
      <div className="surface-card" style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '260px', position: 'relative' }}>
          <span
            className="material-symbols-outlined"
            style={{
              position: 'absolute',
              left: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#87929a',
              fontSize: '18px',
            }}
          >
            search
          </span>
          <input
            type="text"
            className="form-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Case ID (e.g. INV-2024-089) or title..."
            style={{ paddingLeft: '38px' }}
          />
        </div>

        <div style={{ minWidth: '240px' }}>
          <select
            className="form-select"
            value={currentCase?.caseNumber || ''}
            onChange={(e) => setSelectedCaseId(e.target.value)}
          >
            {filteredCases.map((c) => (
              <option key={c.id} value={c.caseNumber}>
                {c.caseNumber} — {c.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {pdfDownloadError && (
        <div
          style={{
            padding: '12px 16px',
            backgroundColor: 'rgba(244, 63, 94, 0.2)',
            border: '1px solid #f43f5e',
            borderRadius: '6px',
            color: '#ffb4ab',
            fontSize: '13px',
          }}
        >
          Error generating PDF: {pdfDownloadError}
        </div>
      )}

      {/* Main Content Area */}
      {!currentCase ? (
        <div className="surface-card" style={{ padding: '48px', textAlign: 'center', color: '#87929a' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '48px', color: '#ffb4ab', marginBottom: '12px' }}>
            search_off
          </span>
          <h3 style={{ fontSize: '18px', color: '#ffffff', fontWeight: 600 }}>
            No investigative case found matching Case ID "{searchQuery}"
          </h3>
          <p style={{ fontSize: '13px', marginTop: '6px' }}>
            Please verify the Case ID format (e.g. INV-2024-089) or clear the search filter.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Active Case Banner */}
          <div
            className="surface-card"
            style={{
              padding: '24px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px',
              borderLeft: '4px solid #38bdf8',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                <span className="font-technical-md" style={{ color: '#38bdf8', fontSize: '18px' }}>
                  {currentCase.caseNumber}
                </span>
                <span style={{ fontSize: '18px', fontWeight: 700, color: '#ffffff' }}>
                  {currentCase.title}
                </span>
                <StatusBadge status={currentCase.status} />
              </div>
              <p style={{ color: '#87929a', fontSize: '13px' }}>
                Lead Investigator: <strong style={{ color: '#dee3e8' }}>{currentCase.leadInvestigatorName}</strong> &bull; {caseEvidence.length} Associated Evidence Item(s)
              </p>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                onClick={() => handlePreviewDossier(currentCase.caseNumber)}
                className="btn-secondary"
                style={{ padding: '8px 16px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                  preview
                </span>
                Preview Legal Dossier
              </button>

              <button
                onClick={() => handleDownloadPdf(currentCase.caseNumber)}
                disabled={isGeneratingPdf}
                className="btn-primary glow-btn"
                style={{ padding: '8px 18px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                  picture_as_pdf
                </span>
                {isGeneratingPdf ? 'Compiling PDF...' : 'Download Official PDF Report'}
              </button>
            </div>
          </div>

          {/* Dedicated Court Packages for Selected Case */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 className="label-caps" style={{ color: '#38bdf8', fontSize: '12px' }}>
              Anchored Evidentiary Packages for {currentCase.caseNumber} ({caseReports.length})
            </h3>

            {caseReports.length === 0 ? (
              <div className="surface-card" style={{ padding: '32px', textAlign: 'center', color: '#87929a' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '36px', color: '#38bdf8', marginBottom: '8px' }}>
                  folder_special
                </span>
                <p style={{ fontSize: '14px', color: '#dee3e8', fontWeight: 600 }}>
                  No historical court packages recorded for this case
                </p>
                <p style={{ fontSize: '12px', marginTop: '4px' }}>
                  You can generate the complete case dossier using the "Download Official PDF Report" button above.
                </p>
              </div>
            ) : (
              caseReports.map((rpt) => (
                <div
                  key={rpt.id}
                  className="surface-card"
                  style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1e293b', paddingBottom: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span className="material-symbols-outlined" style={{ color: '#10b981', fontSize: '24px' }}>
                        verified
                      </span>
                      <div>
                        <h4 style={{ fontSize: '16px', fontWeight: 700, color: '#ffffff' }}>
                          Dossier Package: {rpt.reportNumber}
                        </h4>
                        <span className="font-technical-sm" style={{ color: '#87929a', fontSize: '12px' }}>
                          Target Artifact: {rpt.evidenceNumber} &bull; {rpt.version}
                        </span>
                      </div>
                    </div>

                    <StatusBadge status={rpt.status} variant="success" />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                    <div>
                      <span className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
                        COMPLIANCE EVALUATION
                      </span>
                      <div style={{ color: '#10b981', fontWeight: 700 }}>
                        {rpt.complianceScore}
                      </div>
                    </div>

                    <div>
                      <span className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
                        CERTIFIED DATE
                      </span>
                      <div className="font-technical-sm" style={{ color: '#87929a' }}>
                        {rpt.generatedAt}
                      </div>
                    </div>

                    <div>
                      <span className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
                        BLOCKCHAIN ANCHOR
                      </span>
                      <div className="font-technical-sm" style={{ color: '#38bdf8' }}>
                        {rpt.blockchainTxHash ? `${rpt.blockchainTxHash.substring(0, 16)}...` : 'Off-Chain Verified'}
                      </div>
                    </div>
                  </div>

                  <HashDisplay hash={rpt.sha256} label="PACKAGE IMMUTABLE SHA-256 HASH" />

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '8px' }}>
                    <button
                      onClick={() => handleDownloadPdf(currentCase.caseNumber)}
                      className="btn-secondary"
                      style={{ padding: '8px 16px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                        download
                      </span>
                      Download Dedicated PDF
                    </button>

                    <button
                      onClick={() => {
                        setActiveEvNumber(rpt.evidenceNumber);
                        setQrModalOpen(true);
                      }}
                      className="btn-primary glow-btn"
                      style={{ padding: '8px 16px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                        qr_code_2
                      </span>
                      Verify QR Code
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Reusable QR Verification Modal */}
      <QRVerificationModal
        isOpen={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        defaultEvidenceNumber={activeEvNumber}
      />

      {/* Legal Dossier Preview Modal */}
      <LegalDossierPreviewModal
        isOpen={dossierModalOpen}
        onClose={() => setDossierModalOpen(false)}
        dossierData={dossierData}
        onDownloadPdf={() => currentCase && handleDownloadPdf(currentCase.caseNumber)}
        isDownloadingPdf={isGeneratingPdf}
      />
    </div>
  );
};
