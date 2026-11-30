import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { StatusBadge } from '../components/common/StatusBadge';

export const CustodyPage: React.FC = () => {
  const { transfers } = useData();
  const navigate = useNavigate();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 700, color: '#ffffff', letterSpacing: '-0.02em' }}>
            Chain of Custody Ledger
          </h1>
          <p style={{ color: '#87929a', fontSize: '14px', marginTop: '4px' }}>
            Immutable evidentiary transfer records, multi-level approvals, and recipient acceptances.
          </p>
        </div>

        <button
          onClick={() => navigate('/custody/transfer')}
          className="btn-primary glow-btn"
        >
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
            swap_horiz
          </span>
          Request Custody Transfer
        </button>
      </div>

      {/* Transfers Table */}
      <div className="surface-card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ backgroundColor: '#0a0f12', borderBottom: '1px solid #1e293b', color: '#87929a' }}>
                <th style={{ padding: '14px 20px', fontWeight: 600 }}>TRANSFER ID</th>
                <th style={{ padding: '14px 20px', fontWeight: 600 }}>EVIDENCE ID</th>
                <th style={{ padding: '14px 20px', fontWeight: 600 }}>CUSTODIAN &rarr; RECIPIENT</th>
                <th style={{ padding: '14px 20px', fontWeight: 600 }}>STATUS</th>
                <th style={{ padding: '14px 20px', fontWeight: 600 }}>DATE</th>
                <th style={{ padding: '14px 20px', fontWeight: 600, textAlign: 'right' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {transfers.map((t) => (
                <tr
                  key={t.id}
                  style={{ borderBottom: '1px solid #1e293b', transition: 'background-color 0.15s ease' }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1f2937')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <td className="font-technical-md" style={{ padding: '14px 20px', color: '#38bdf8' }}>
                    {t.transferNumber}
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ fontWeight: 600, color: '#ffffff' }}>{t.evidenceNumber}</div>
                    <div style={{ color: '#87929a', fontSize: '11px' }}>{t.evidenceType}</div>
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ color: '#dee3e8' }}>
                      <strong>{t.fromUserName}</strong> &rarr; <strong>{t.toUserName}</strong>
                    </div>
                    <div style={{ color: '#87929a', fontSize: '12px' }}>"{t.reason}"</div>
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <StatusBadge status={t.status} />
                  </td>
                  <td className="font-technical-sm" style={{ padding: '14px 20px', color: '#87929a' }}>
                    {t.createdAt}
                  </td>
                  <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                    <button
                      onClick={() => navigate(`/custody/${t.id}`)}
                      className="btn-secondary"
                      style={{ padding: '4px 10px', fontSize: '12px' }}
                    >
                      View Stepper
                    </button>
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
