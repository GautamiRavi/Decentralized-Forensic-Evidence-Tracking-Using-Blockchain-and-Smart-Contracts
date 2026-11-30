import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { MetricCard } from '../../components/common/MetricCard';
import { StatusBadge } from '../../components/common/StatusBadge';

export const SupervisorDashboard: React.FC = () => {
  const { transfers, approveTransferL1, stats } = useData();
  const navigate = useNavigate();

  const l1Pending = transfers.filter((t) => t.status === 'PENDING_L1');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 700, color: '#ffffff', letterSpacing: '-0.02em' }}>
            Approval Center &amp; Supervisory Oversight
          </h1>
          <p style={{ color: '#87929a', fontSize: '14px', marginTop: '4px' }}>
            Level-1 Chain of Custody authorization queue and active investigation monitoring.
          </p>
        </div>

        <button
          onClick={() => navigate('/cases/create')}
          className="btn-primary"
        >
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
            add
          </span>
          New Investigation
        </button>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
        <MetricCard
          title="Level-1 Queue"
          value={l1Pending.length}
          icon="fact_check"
          change={l1Pending.length > 0 ? 'Requires Action' : 'All Clear'}
          statusColor="#ffc176"
        />
        <MetricCard
          title="Total Transfers"
          value={transfers.length}
          icon="account_tree"
          change="Logged in Ledger"
        />
        <MetricCard
          title="Active Cases"
          value={stats.activeCases}
          icon="folder_open"
          change="Supervised"
        />
        <MetricCard
          title="Integrity Status"
          value={stats.integrityAlerts > 0 ? `${stats.integrityAlerts} Alerts` : 'Nominal'}
          icon="verified_user"
          isAlert={stats.integrityAlerts > 0}
          statusColor="#10b981"
        />
      </div>

      {/* Main Queue: Level 1 Approval Queue */}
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#ffffff' }}>
              Level 1 Approval Queue
            </h3>
            <span
              style={{
                backgroundColor: 'rgba(56, 189, 248, 0.15)',
                color: '#38bdf8',
                padding: '2px 8px',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: 700,
              }}
            >
              {l1Pending.length} Pending
            </span>
          </div>

          <button
            onClick={() => navigate('/approvals')}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#38bdf8',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            View Full Approvals Center &rarr;
          </button>
        </div>

        {l1Pending.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#87929a' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '36px', color: '#10b981', marginBottom: '8px' }}>
              task_alt
            </span>
            <p style={{ fontSize: '14px', color: '#dee3e8' }}>Level 1 queue is clear. No pending supervisory authorizations.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
              <thead>
                <tr style={{ backgroundColor: '#0a0f12', borderBottom: '1px solid #1e293b', color: '#87929a' }}>
                  <th style={{ padding: '12px 16px', fontWeight: 600 }}>EVIDENCE ID</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600 }}>CASE &amp; TRANSFER REASON</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600 }}>CUSTODIAN</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600 }}>RECIPIENT</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600 }}>DATE</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'right' }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {l1Pending.map((t) => (
                  <tr
                    key={t.id}
                    style={{
                      borderBottom: '1px solid #1e293b',
                      transition: 'background-color 0.15s ease',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1f2937')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <td className="font-technical-md" style={{ padding: '12px 16px', color: '#38bdf8' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#87929a' }}>
                          folder_managed
                        </span>
                        {t.evidenceNumber}
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', maxWidth: '280px' }}>
                      <div style={{ fontWeight: 600, color: '#ffffff' }}>{t.caseNumber}</div>
                      <div style={{ color: '#87929a', fontSize: '12px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        "{t.reason}"
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', color: '#dee3e8' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: '#1f2937', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', color: '#38bdf8' }}>
                          {t.fromUserName.substring(0, 2)}
                        </div>
                        {t.fromUserName}
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', color: '#dee3e8' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: '#1f2937', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', color: '#ffc176' }}>
                          {t.toUserName.substring(0, 2)}
                        </div>
                        {t.toUserName}
                      </div>
                    </td>
                    <td className="font-technical-sm" style={{ padding: '12px 16px', color: '#87929a' }}>
                      {t.createdAt}
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' }}>
                        <button
                          onClick={() => approveTransferL1(t.id, false)}
                          className="btn-danger"
                          style={{ padding: '4px 10px', fontSize: '12px' }}
                        >
                          Deny
                        </button>
                        <button
                          onClick={() => approveTransferL1(t.id, true)}
                          className="btn-primary glow-btn"
                          style={{ padding: '4px 12px', fontSize: '12px' }}
                        >
                          Approve L1
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Historical Custody Activity Feed */}
      <div className="surface-card" style={{ padding: '20px' }}>
        <h3 className="label-caps" style={{ color: '#ffffff', marginBottom: '16px' }}>
          All Chain-of-Custody Requests
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {transfers.map((t) => (
            <div
              key={t.id}
              style={{
                backgroundColor: '#07111f',
                border: '1px solid #1e293b',
                borderRadius: '6px',
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="font-technical-md" style={{ color: '#38bdf8' }}>
                    {t.transferNumber}
                  </span>
                  <span style={{ color: '#87929a' }}>&bull;</span>
                  <span style={{ fontWeight: 600, color: '#ffffff' }}>{t.evidenceNumber}</span>
                  <span style={{ color: '#87929a' }}>({t.evidenceType})</span>
                </div>
                <p style={{ color: '#87929a', fontSize: '12px', marginTop: '2px' }}>
                  {t.fromUserName} &rarr; {t.toUserName} &bull; Reason: {t.reason}
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <StatusBadge status={t.status} />
                <button
                  onClick={() => navigate(`/custody/${t.id}`)}
                  className="btn-secondary"
                  style={{ padding: '4px 8px', fontSize: '11px' }}
                >
                  View Timeline
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
