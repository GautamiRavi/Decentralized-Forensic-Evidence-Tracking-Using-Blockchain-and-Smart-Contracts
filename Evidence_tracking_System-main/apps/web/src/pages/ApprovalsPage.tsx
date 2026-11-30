import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/common/StatusBadge';

export const ApprovalsPage: React.FC = () => {
  const { transfers, approveTransferL1, approveTransferL2, acceptTransferRecipient } = useData();
  const { role } = useAuth();
  const navigate = useNavigate();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      <div>
        <h1 style={{ fontSize: '28px', fontWeight: 700, color: '#ffffff', letterSpacing: '-0.02em' }}>
          Central Approval &amp; Authorization Hub
        </h1>
        <p style={{ color: '#87929a', fontSize: '14px', marginTop: '4px' }}>
          Multi-level chain of custody authorizations for Supervisory Officers and Forensic Directorate.
        </p>
      </div>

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
            Active Approval Pipeline ({transfers.length} Requests)
          </h3>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ backgroundColor: '#0a0f12', borderBottom: '1px solid #1e293b', color: '#87929a' }}>
                <th style={{ padding: '14px 20px', fontWeight: 600 }}>REQ ID</th>
                <th style={{ padding: '14px 20px', fontWeight: 600 }}>EVIDENCE / ARTIFACT</th>
                <th style={{ padding: '14px 20px', fontWeight: 600 }}>FROM &rarr; TO</th>
                <th style={{ padding: '14px 20px', fontWeight: 600 }}>STAGE</th>
                <th style={{ padding: '14px 20px', fontWeight: 600 }}>L1 STATUS</th>
                <th style={{ padding: '14px 20px', fontWeight: 600 }}>L2 STATUS</th>
                <th style={{ padding: '14px 20px', fontWeight: 600, textAlign: 'right' }}>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {transfers.map((t) => (
                <tr
                  key={t.id}
                  style={{ borderBottom: '1px solid #1e293b' }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1f2937')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <td className="font-technical-md" style={{ padding: '14px 20px', color: '#38bdf8' }}>
                    {t.transferNumber}
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ fontWeight: 600, color: '#ffffff' }}>{t.evidenceNumber}</div>
                    <div style={{ color: '#87929a', fontSize: '12px' }}>{t.evidenceType}</div>
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ color: '#dee3e8' }}>
                      {t.fromUserName} &rarr; <strong style={{ color: '#ffc176' }}>{t.toUserName}</strong>
                    </div>
                    <div style={{ color: '#87929a', fontSize: '12px' }}>"{t.reason}"</div>
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <StatusBadge status={t.status} />
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    {t.level1Approved ? (
                      <span className="font-technical-sm" style={{ color: '#10b981', fontWeight: 700 }}>
                        APPROVED (L1)
                      </span>
                    ) : (
                      <span className="font-technical-sm" style={{ color: '#ffc176' }}>
                        PENDING
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    {t.level2Approved ? (
                      <span className="font-technical-sm" style={{ color: '#10b981', fontWeight: 700 }}>
                        APPROVED (L2)
                      </span>
                    ) : (
                      <span className="font-technical-sm" style={{ color: '#87929a' }}>
                        {t.level1Approved ? 'AWAITING L2' : 'BLOCKED'}
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                      {role === 'SUPERVISING_OFFICER' && t.status === 'PENDING_L1' && (
                        <button
                          onClick={() => approveTransferL1(t.id, true)}
                          className="btn-primary"
                          style={{ padding: '4px 8px', fontSize: '11px' }}
                        >
                          Approve L1
                        </button>
                      )}

                      {role === 'FORENSIC_HEAD' && t.status === 'PENDING_L2' && (
                        <button
                          onClick={() => approveTransferL2(t.id, true)}
                          className="btn-primary"
                          style={{ padding: '4px 8px', fontSize: '11px' }}
                        >
                          Approve L2
                        </button>
                      )}

                      {t.status === 'PENDING_RECIPIENT' && (role === 'FORENSIC_ANALYST' || role === 'INVESTIGATOR') && (
                        <button
                          onClick={() => acceptTransferRecipient(t.id, true)}
                          className="btn-success"
                          style={{ padding: '4px 8px', fontSize: '11px' }}
                        >
                          Accept
                        </button>
                      )}

                      <button
                        onClick={() => navigate(`/custody/${t.id}`)}
                        className="btn-secondary"
                        style={{ padding: '4px 8px', fontSize: '11px' }}
                      >
                        Inspect
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
