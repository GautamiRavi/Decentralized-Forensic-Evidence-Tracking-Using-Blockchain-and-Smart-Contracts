import React, { useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { CustodyTimeline } from '../components/common/CustodyTimeline';
import { UserRole } from '../types';

export const CustodyTransferPage: React.FC = () => {
  const { transferId } = useParams<{ transferId: string }>();
  const [searchParams] = useSearchParams();
  const { transfers, evidenceItems, requestTransfer, approveTransferL1, approveTransferL2, acceptTransferRecipient } = useData();
  const { user, role } = useAuth();
  const navigate = useNavigate();

  const preselectedEvidenceNum = searchParams.get('evidence');

  // If viewing an existing transfer or initiating a new one
  const currentTransfer = transfers.find((t) => t.id === transferId || t.transferNumber === transferId) || transfers[0];

  const [isInitiatingNew, setIsInitiatingNew] = useState(!transferId && !!preselectedEvidenceNum);
  const [selectedEvNum, setSelectedEvNum] = useState(preselectedEvidenceNum || evidenceItems[0]?.evidenceNumber || 'EV-IMG-0042');
  const [toRole, setToRole] = useState<UserRole>('FORENSIC_ANALYST');
  const [toUserName, setToUserName] = useState('Alex Kumar (Forensic Analyst)');
  const [reason, setReason] = useState('Transfer for advanced forensic imaging and deep-sector analysis.');

  const handleCreateTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    const newTr = requestTransfer(selectedEvNum, toRole, toUserName, reason);
    setIsInitiatingNew(false);
    navigate(`/custody/${newTr.id}`);
  };

  const selectedEvidence = evidenceItems.find((e) => e.evidenceNumber === currentTransfer?.evidenceNumber) || evidenceItems[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <span className="label-caps" style={{ color: '#38bdf8' }}>
            CHAIN OF CUSTODY &gt; MULTI-LEVEL AUTHORIZATION
          </span>
          <h1 style={{ fontSize: '28px', fontWeight: 700, color: '#ffffff', letterSpacing: '-0.02em', marginTop: '4px' }}>
            {isInitiatingNew ? 'Initiate Custody Transfer' : `Custody Transfer: ${currentTransfer?.transferNumber}`}
          </h1>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => navigate('/custody')} className="btn-secondary">
            All Transfer Records
          </button>
          {!isInitiatingNew && (
            <button onClick={() => setIsInitiatingNew(true)} className="btn-primary">
              + New Transfer Request
            </button>
          )}
        </div>
      </div>

      {isInitiatingNew ? (
        /* New Transfer Request Form */
        <div className="surface-card" style={{ padding: '28px', maxWidth: '800px', margin: '0 auto', width: '100%' }}>
          <h2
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
              swap_horiz
            </span>
            Custody Transfer Authorization Request
          </h2>

          <form onSubmit={handleCreateTransfer} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '6px' }}>
                Select Evidence to Transfer
              </label>
              <select
                className="form-select"
                value={selectedEvNum}
                onChange={(e) => setSelectedEvNum(e.target.value)}
              >
                {evidenceItems.map((ev) => (
                  <option key={ev.id} value={ev.evidenceNumber}>
                    {ev.evidenceNumber} ({ev.type}) — Custodian: {ev.currentCustodianName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '6px' }}>
                Recipient Role Classification
              </label>
              <select
                className="form-select"
                value={toRole}
                onChange={(e) => {
                  const r = e.target.value as UserRole;
                  setToRole(r);
                  if (r === 'FORENSIC_ANALYST') setToUserName('Alex Kumar');
                  else if (r === 'FORENSIC_HEAD') setToUserName('Dr. Arthur Vance');
                  else if (r === 'LEGAL_OFFICER') setToUserName('Elena Rodriguez, Esq.');
                  else if (r === 'COURT_OFFICIAL') setToUserName('Hon. Judge Evelyn Carter');
                  else setToUserName('Det. Sarah Jenkins');
                }}
              >
                <option value="FORENSIC_ANALYST">Forensic Analyst (Lab Examination)</option>
                <option value="FORENSIC_HEAD">Forensic Head (Lab Directorate)</option>
                <option value="LEGAL_OFFICER">Legal Officer (Court Submission)</option>
                <option value="COURT_OFFICIAL">Court Official / Judge (Judicial Review)</option>
                <option value="INVESTIGATOR">Investigator (Field Return)</option>
              </select>
            </div>

            <div>
              <label className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '6px' }}>
                Requested Recipient Official
              </label>
              <input
                type="text"
                className="form-input"
                value={toUserName}
                onChange={(e) => setToUserName(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '6px' }}>
                Justification &amp; Examination Reason
              </label>
              <textarea
                className="form-textarea"
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' }}>
              <button
                type="button"
                onClick={() => setIsInitiatingNew(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary glow-btn">
                Submit Transfer for Level-1 Approval &rarr;
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* Split Transfer View matching Stitch evidencevault_custody_transfer */
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
          {/* Left Column: Context Details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Evidence Summary */}
            <div className="surface-card" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #1e293b', paddingBottom: '10px', marginBottom: '14px' }}>
                <span className="material-symbols-outlined" style={{ color: '#38bdf8' }}>
                  hard_drive
                </span>
                <h3 className="label-caps" style={{ color: '#ffffff' }}>
                  Evidence Summary
                </h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                  <span style={{ color: '#87929a' }}>Evidence ID</span>
                  <span className="font-technical-md" style={{ color: '#38bdf8', fontWeight: 600 }}>
                    {currentTransfer?.evidenceNumber}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                  <span style={{ color: '#87929a' }}>Artifact Type</span>
                  <span style={{ color: '#dee3e8' }}>{currentTransfer?.evidenceType}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                  <span style={{ color: '#87929a' }}>Case Reference</span>
                  <span style={{ color: '#dee3e8', fontWeight: 600 }}>{currentTransfer?.caseNumber}</span>
                </div>
              </div>
            </div>

            {/* Transfer Participants Card */}
            <div className="surface-card" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #1e293b', paddingBottom: '10px', marginBottom: '16px' }}>
                <span className="material-symbols-outlined" style={{ color: '#38bdf8' }}>
                  group
                </span>
                <h3 className="label-caps" style={{ color: '#ffffff' }}>
                  Transfer Participants
                </h3>
              </div>

              {/* Current Custodian */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '6px',
                    backgroundColor: '#07111f',
                    border: '1px solid #374151',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#38bdf8',
                    fontWeight: 700,
                  }}
                >
                  {currentTransfer?.fromUserName.substring(0, 2)}
                </div>
                <div>
                  <span className="label-caps" style={{ color: '#87929a', fontSize: '10px', display: 'block' }}>
                    Current Custodian
                  </span>
                  <p style={{ fontWeight: 600, color: '#ffffff', fontSize: '14px' }}>{currentTransfer?.fromUserName}</p>
                  <p style={{ fontSize: '12px', color: '#87929a' }}>{currentTransfer?.fromUserRole}</p>
                </div>
              </div>

              {/* Arrow */}
              <div style={{ display: 'flex', justifyContent: 'center', margin: '12px 0' }}>
                <span className="material-symbols-outlined" style={{ color: '#38bdf8', fontSize: '24px' }}>
                  arrow_downward
                </span>
              </div>

              {/* Requested Recipient */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '6px',
                    backgroundColor: '#07111f',
                    border: '1px solid #374151',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#ffc176',
                    fontWeight: 700,
                  }}
                >
                  {currentTransfer?.toUserName.substring(0, 2)}
                </div>
                <div>
                  <span className="label-caps" style={{ color: '#87929a', fontSize: '10px', display: 'block' }}>
                    Requested Recipient
                  </span>
                  <p style={{ fontWeight: 600, color: '#ffffff', fontSize: '14px' }}>{currentTransfer?.toUserName}</p>
                  <p style={{ fontSize: '12px', color: '#87929a' }}>{currentTransfer?.toUserRole}</p>
                </div>
              </div>

              {/* Reason */}
              <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #1e293b' }}>
                <span className="label-caps" style={{ color: '#87929a', fontSize: '10px', display: 'block', marginBottom: '4px' }}>
                  Transfer Reason
                </span>
                <div style={{ backgroundColor: '#07111f', border: '1px solid #1e293b', borderRadius: '4px', padding: '10px' }}>
                  <p style={{ fontSize: '13px', color: '#dee3e8', fontStyle: 'italic' }}>
                    "{currentTransfer?.reason}"
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Workflow Visualization & Interactive Approvals */}
          <div style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="surface-card" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1e293b', paddingBottom: '12px', marginBottom: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="material-symbols-outlined" style={{ color: '#38bdf8' }}>
                    account_tree
                  </span>
                  <h3 className="label-caps" style={{ color: '#ffffff' }}>
                    Multi-Level Custody Approval Stepper
                  </h3>
                </div>

                <span
                  className="font-technical-sm"
                  style={{
                    padding: '3px 8px',
                    borderRadius: '4px',
                    backgroundColor: currentTransfer?.status === 'COMPLETED' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255, 193, 118, 0.15)',
                    color: currentTransfer?.status === 'COMPLETED' ? '#10b981' : '#ffc176',
                    border: `1px solid ${currentTransfer?.status === 'COMPLETED' ? '#10b981' : '#ffc176'}`,
                    fontWeight: 700,
                  }}
                >
                  STATUS: {currentTransfer?.status}
                </span>
              </div>

              {currentTransfer && <CustodyTimeline transfer={currentTransfer} />}

              {/* Action Buttons based on Role */}
              <div style={{ marginTop: '28px', paddingTop: '20px', borderTop: '1px solid #1e293b', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                {role === 'SUPERVISING_OFFICER' && currentTransfer?.status === 'PENDING_L1' && (
                  <>
                    <button onClick={() => approveTransferL1(currentTransfer.id, false)} className="btn-danger">
                      Deny L1
                    </button>
                    <button onClick={() => approveTransferL1(currentTransfer.id, true)} className="btn-primary glow-btn">
                      Sign &amp; Authorize Level 1
                    </button>
                  </>
                )}

                {role === 'FORENSIC_HEAD' && currentTransfer?.status === 'PENDING_L2' && (
                  <>
                    <button onClick={() => approveTransferL2(currentTransfer.id, false)} className="btn-danger">
                      Deny L2
                    </button>
                    <button onClick={() => approveTransferL2(currentTransfer.id, true)} className="btn-primary glow-btn">
                      Sign &amp; Authorize Level 2
                    </button>
                  </>
                )}

                {(role === 'FORENSIC_ANALYST' || role === 'INVESTIGATOR') && currentTransfer?.status === 'PENDING_RECIPIENT' && (
                  <>
                    <button onClick={() => acceptTransferRecipient(currentTransfer.id, false)} className="btn-danger">
                      Reject Custody
                    </button>
                    <button onClick={() => acceptTransferRecipient(currentTransfer.id, true)} className="btn-success glow-btn">
                      Accept Physical/Digital Custody &amp; Anchor on Sepolia
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
