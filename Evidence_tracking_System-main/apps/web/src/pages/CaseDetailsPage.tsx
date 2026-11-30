import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/common/StatusBadge';

export const CaseDetailsPage: React.FC = () => {
  const { caseId } = useParams<{ caseId: string }>();
  const { cases, evidenceItems, toggleLegalHold } = useData();
  const { role } = useAuth();
  const navigate = useNavigate();

  const currentCase = cases.find((c) => c.id === caseId || c.caseNumber === caseId) || cases[0];
  const caseEvidence = evidenceItems.filter((e) => e.caseNumber === currentCase?.caseNumber || e.caseId === currentCase?.id);

  const canToggleLegalHold = role === 'LEGAL_OFFICER' || role === 'FORENSIC_HEAD' || role === 'SUPERVISING_OFFICER';
  const canRegisterEvidence = role === 'INVESTIGATOR' || role === 'FORENSIC_ANALYST';

  if (!currentCase) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: '#87929a' }}>
        <h2>Case not found</h2>
        <button onClick={() => navigate('/cases')} className="btn-primary" style={{ marginTop: '16px' }}>
          Back to Cases Directory
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Breadcrumbs */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
        <button
          onClick={() => navigate('/cases')}
          style={{ background: 'transparent', border: 'none', color: '#87929a', cursor: 'pointer' }}
        >
          Cases
        </button>
        <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#87929a' }}>
          chevron_right
        </span>
        <span className="font-technical-md" style={{ color: '#38bdf8' }}>
          {currentCase.caseNumber}
        </span>
      </div>

      {/* Case Header Banner */}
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
              {currentCase.title}
            </h1>
            <StatusBadge status={currentCase.status} />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap', color: '#87929a', fontSize: '13px' }}>
            <span>
              Case Number: <strong style={{ color: '#38bdf8' }}>{currentCase.caseNumber}</strong>
            </span>
            <span>&bull;</span>
            <span>
              Lead Investigator: <strong style={{ color: '#dee3e8' }}>{currentCase.leadInvestigatorName}</strong>
            </span>
            <span>&bull;</span>
            <span>
              Created: <span style={{ color: '#dee3e8' }}>{currentCase.createdAt}</span>
            </span>
            <span>&bull;</span>
            <span>
              Priority: <strong style={{ color: currentCase.priority === 'Critical' ? '#ffb4ab' : '#38bdf8' }}>{currentCase.priority}</strong>
            </span>
          </div>

          {currentCase.description && (
            <p style={{ color: '#87929a', fontSize: '13px', marginTop: '12px', maxWidth: '800px' }}>
              {currentCase.description}
            </p>
          )}
        </div>

        {/* Action Toolbar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {canToggleLegalHold && (
            <button
              onClick={() => toggleLegalHold(currentCase.id)}
              className={currentCase.legalHold ? 'btn-danger' : 'btn-secondary'}
              style={{ padding: '8px 14px', fontSize: '12px' }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                gavel
              </span>
              {currentCase.legalHold ? 'Legal Hold: ACTIVE' : 'Apply Legal Hold'}
            </button>
          )}

          {canRegisterEvidence && (
            <button
              onClick={() => navigate(`/evidence/register?case=${currentCase.caseNumber}`)}
              className="btn-primary"
              style={{ padding: '8px 14px', fontSize: '12px' }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                add
              </span>
              Register Evidence
            </button>
          )}

          <button
            onClick={() => navigate('/court-readiness')}
            className="btn-secondary"
            style={{ padding: '8px 14px', fontSize: '12px' }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
              article
            </span>
            Court Readiness
          </button>
        </div>
      </div>

      {/* Linked Evidence Manifest Table */}
      <div className="surface-card" style={{ overflow: 'hidden' }}>
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid #1e293b',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <h3 className="label-caps" style={{ color: '#ffffff' }}>
            Case Evidentiary Manifest ({caseEvidence.length} Items)
          </h3>
          {canRegisterEvidence && (
            <button
              onClick={() => navigate(`/evidence/register?case=${currentCase.caseNumber}`)}
              style={{ background: 'transparent', border: 'none', color: '#38bdf8', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
            >
              + Add Digital Evidence
            </button>
          )}
        </div>

        {caseEvidence.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#87929a' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '36px', color: '#38bdf8', marginBottom: '8px' }}>
              folder_off
            </span>
            <p>No evidence items registered under this case yet.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
              <thead>
                <tr style={{ backgroundColor: '#0a0f12', borderBottom: '1px solid #1e293b', color: '#87929a' }}>
                  <th style={{ padding: '12px 16px', fontWeight: 600 }}>EVIDENCE ID</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600 }}>TYPE &amp; DESCRIPTION</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600 }}>CURRENT CUSTODIAN</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600 }}>STATUS</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600 }}>REGISTERED DATE</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'right' }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {caseEvidence.map((ev) => (
                  <tr
                    key={ev.id}
                    style={{ borderBottom: '1px solid #1e293b', transition: 'background-color 0.15s ease' }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1f2937')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <td className="font-technical-md" style={{ padding: '12px 16px', color: '#38bdf8' }}>
                      {ev.evidenceNumber}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ color: '#ffffff', fontWeight: 600 }}>{ev.type}</div>
                      <div style={{ color: '#87929a', fontSize: '12px' }}>{ev.description}</div>
                    </td>
                    <td style={{ padding: '12px 16px', color: '#dee3e8' }}>
                      {ev.currentCustodianName}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <StatusBadge status={ev.state} />
                    </td>
                    <td className="font-technical-sm" style={{ padding: '12px 16px', color: '#87929a' }}>
                      {ev.registeredAt}
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                      <button
                        onClick={() => navigate(`/evidence/${ev.id}`)}
                        className="btn-secondary"
                        style={{ padding: '4px 8px', fontSize: '11px' }}
                      >
                        Inspect Artifact
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
