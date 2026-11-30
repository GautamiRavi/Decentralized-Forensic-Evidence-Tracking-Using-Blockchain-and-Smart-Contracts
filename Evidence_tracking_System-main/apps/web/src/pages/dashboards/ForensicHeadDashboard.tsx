import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { MetricCard } from '../../components/common/MetricCard';

export const ForensicHeadDashboard: React.FC = () => {
  const { transfers, auditEvents, approveTransferL2, stats } = useData();
  const navigate = useNavigate();

  const l2Pending = transfers.filter((t) => t.status === 'PENDING_L2');
  const criticalAlerts = auditEvents.filter((a) => a.severity === 'CRITICAL' || a.severity === 'WARN');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Strategic Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 700, color: '#ffffff', letterSpacing: '-0.02em' }}>
            Forensic Command Directorate
          </h1>
          <p style={{ color: '#87929a', fontSize: '14px', marginTop: '4px' }}>
            Strategic laboratory oversight, Level-2 custody authorization &amp; integrity posture monitoring.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              padding: '6px 12px',
              backgroundColor: '#111827',
              border: '1px solid #1e293b',
              borderRadius: '4px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#38bdf8', boxShadow: '0 0 8px #38bdf8' }} />
            <span className="font-technical-sm" style={{ color: '#dee3e8', fontSize: '11px', fontWeight: 600 }}>
              SYSTEM: OPERATIONAL
            </span>
          </div>

          <div
            className="font-technical-sm"
            style={{
              padding: '6px 12px',
              backgroundColor: '#111827',
              border: '1px solid #1e293b',
              borderRadius: '4px',
              color: '#87929a',
              fontSize: '11px',
            }}
          >
            UTC ACTIVE
          </div>
        </div>
      </div>

      {/* KPI Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
        <MetricCard
          title="Level-2 Approvals"
          value={l2Pending.length}
          icon="key"
          change={l2Pending.length > 0 ? 'Action Required' : 'Cleared'}
          statusColor="#ffc176"
        />
        <MetricCard
          title="Integrity Incidents"
          value={stats.integrityAlerts}
          icon="warning"
          isAlert={stats.integrityAlerts > 0}
          change={stats.integrityAlerts > 0 ? 'CRITICAL INCIDENT' : 'Zero Threats'}
        />
        <MetricCard
          title="Supervised Cases"
          value={stats.activeCases}
          icon="folder_open"
          change="Laboratory Active"
        />
        <MetricCard
          title="Sealed Evidence"
          value={stats.evidenceInCustody}
          icon="lock"
          statusColor="#10b981"
          change="Immutable Proofs"
        />
      </div>

      {/* Bento Grid: Integrity Alerts (8 cols) + Level 2 Approvals (4 cols) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        {/* Left Column: System-wide Integrity Alerts */}
        <div style={{ gridColumn: 'span 2' }}>
          <div className="surface-card" style={{ overflow: 'hidden', height: '100%' }}>
            <div
              style={{
                padding: '16px 20px',
                borderBottom: '1px solid #1e293b',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="material-symbols-outlined" style={{ color: '#ffb4ab', fontSize: '20px' }}>
                  warning
                </span>
                <h3 className="label-caps" style={{ color: '#ffffff' }}>
                  System-Wide Integrity Alerts &amp; Audit Anomalies
                </h3>
              </div>
              <button
                onClick={() => navigate('/audit')}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#38bdf8',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                View Full Audit Logs &rarr;
              </button>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#0a0f12', borderBottom: '1px solid #1e293b', color: '#87929a' }}>
                    <th style={{ padding: '12px 16px', fontWeight: 600 }}>TIMESTAMP</th>
                    <th style={{ padding: '12px 16px', fontWeight: 600 }}>SEVERITY</th>
                    <th style={{ padding: '12px 16px', fontWeight: 600 }}>ACTION / TARGET</th>
                    <th style={{ padding: '12px 16px', fontWeight: 600 }}>DETAILS</th>
                    <th style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'right' }}>OPERATOR</th>
                  </tr>
                </thead>
                <tbody>
                  {criticalAlerts.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ padding: '32px', textAlign: 'center', color: '#87929a' }}>
                        No active anomalies or tampering alerts detected across cluster.
                      </td>
                    </tr>
                  ) : (
                    criticalAlerts.map((a) => (
                      <tr
                        key={a.id}
                        style={{ borderBottom: '1px solid #1e293b' }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1f2937')}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                      >
                        <td className="font-technical-sm" style={{ padding: '12px 16px', color: '#87929a' }}>
                          {a.occurredAt}
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <span
                            className="font-technical-sm"
                            style={{
                              padding: '2px 6px',
                              borderRadius: '3px',
                              backgroundColor: a.severity === 'CRITICAL' ? 'rgba(147, 0, 10, 0.4)' : 'rgba(255, 193, 118, 0.2)',
                              color: a.severity === 'CRITICAL' ? '#ffb4ab' : '#ffc176',
                              border: `1px solid ${a.severity === 'CRITICAL' ? '#f43f5e' : '#ffc176'}`,
                              fontWeight: 700,
                            }}
                          >
                            {a.severity}
                          </span>
                        </td>
                        <td style={{ padding: '12px 16px', color: '#ffffff', fontWeight: 600 }}>
                          {a.action}
                        </td>
                        <td style={{ padding: '12px 16px', color: '#dee3e8', maxWidth: '300px' }}>
                          {a.details}
                        </td>
                        <td style={{ padding: '12px 16px', textAlign: 'right', color: '#38bdf8' }}>
                          {a.actorName}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Level-2 Pending Approvals */}
        <div>
          <div className="surface-card" style={{ padding: '20px', height: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1e293b', paddingBottom: '12px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="material-symbols-outlined" style={{ color: '#ffc176' }}>
                  key
                </span>
                <h3 className="label-caps" style={{ color: '#ffffff' }}>
                  Level-2 Approvals
                </h3>
              </div>
              <span
                style={{
                  backgroundColor: '#1f2937',
                  color: '#38bdf8',
                  padding: '2px 8px',
                  borderRadius: '4px',
                  fontSize: '11px',
                  fontWeight: 700,
                }}
              >
                {l2Pending.length} Pending
              </span>
            </div>

            {l2Pending.length === 0 ? (
              <div style={{ padding: '32px 16px', textAlign: 'center', color: '#87929a' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '32px', color: '#10b981', marginBottom: '8px' }}>
                  check_circle
                </span>
                <p style={{ fontSize: '13px', color: '#dee3e8' }}>Level 2 directorate queue is empty.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {l2Pending.map((t) => (
                  <div
                    key={t.id}
                    style={{
                      backgroundColor: '#07111f',
                      border: '1px solid #1e293b',
                      borderRadius: '6px',
                      padding: '14px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span className="font-technical-md" style={{ color: '#38bdf8' }}>
                        {t.transferNumber}
                      </span>
                      <span className="font-technical-sm" style={{ color: '#87929a' }}>
                        L1 Approved
                      </span>
                    </div>
                    <p style={{ fontSize: '13px', color: '#dee3e8', marginBottom: '12px' }}>
                      Transfer custody of <strong style={{ color: '#ffffff' }}>{t.evidenceNumber}</strong> ({t.evidenceType}) to <strong style={{ color: '#ffc176' }}>{t.toUserName}</strong>.
                    </p>
                    <p style={{ fontSize: '12px', color: '#87929a', fontStyle: 'italic', marginBottom: '12px' }}>
                      "{t.reason}"
                    </p>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => approveTransferL2(t.id, false)}
                        className="btn-danger"
                        style={{ flex: 1, padding: '6px' }}
                      >
                        Deny L2
                      </button>
                      <button
                        onClick={() => approveTransferL2(t.id, true)}
                        className="btn-primary glow-btn"
                        style={{ flex: 1, padding: '6px' }}
                      >
                        Approve L2
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
