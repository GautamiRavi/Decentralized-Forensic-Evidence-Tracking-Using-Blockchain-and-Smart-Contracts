import React, { useState } from 'react';
import { useData } from '../context/DataContext';

export const AuditPage: React.FC = () => {
  const { auditEvents } = useData();
  const [severityFilter, setSeverityFilter] = useState('ALL');

  const filteredEvents = auditEvents.filter(
    (a) => severityFilter === 'ALL' || a.severity === severityFilter
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 700, color: '#ffffff', letterSpacing: '-0.02em' }}>
            Immutable Forensic Audit Trail
          </h1>
          <p style={{ color: '#87929a', fontSize: '14px', marginTop: '4px' }}>
            Non-repudiable audit logs of every evidence registration, custody approval, tamper check &amp; legal hold.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="label-caps" style={{ color: '#87929a' }}>
            Filter Severity:
          </span>
          <select
            className="form-select"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            style={{ width: '160px' }}
          >
            <option value="ALL">All Severities</option>
            <option value="INFO">INFO</option>
            <option value="SUCCESS">SUCCESS</option>
            <option value="WARN">WARN</option>
            <option value="CRITICAL">CRITICAL</option>
          </select>
        </div>
      </div>

      {/* Audit Table */}
      <div className="surface-card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ backgroundColor: '#0a0f12', borderBottom: '1px solid #1e293b', color: '#87929a' }}>
                <th style={{ padding: '14px 20px', fontWeight: 600 }}>TIMESTAMP</th>
                <th style={{ padding: '14px 20px', fontWeight: 600 }}>OPERATOR</th>
                <th style={{ padding: '14px 20px', fontWeight: 600 }}>ROLE</th>
                <th style={{ padding: '14px 20px', fontWeight: 600 }}>ACTION</th>
                <th style={{ padding: '14px 20px', fontWeight: 600 }}>EVENT DETAILS</th>
                <th style={{ padding: '14px 20px', fontWeight: 600 }}>SEVERITY</th>
                <th style={{ padding: '14px 20px', fontWeight: 600 }}>BLOCKCHAIN TX</th>
              </tr>
            </thead>
            <tbody>
              {filteredEvents.map((a) => (
                <tr
                  key={a.id}
                  style={{ borderBottom: '1px solid #1e293b', transition: 'background-color 0.15s ease' }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1f2937')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <td className="font-technical-sm" style={{ padding: '14px 20px', color: '#87929a' }}>
                    {a.occurredAt}
                  </td>
                  <td style={{ padding: '14px 20px', color: '#ffffff', fontWeight: 600 }}>
                    {a.actorName}
                  </td>
                  <td style={{ padding: '14px 20px', color: '#38bdf8' }}>
                    {a.actorRole}
                  </td>
                  <td style={{ padding: '14px 20px', color: '#dee3e8', fontWeight: 500 }}>
                    {a.action}
                  </td>
                  <td style={{ padding: '14px 20px', color: '#87929a', maxWidth: '360px' }}>
                    {a.details}
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <span
                      className="font-technical-sm"
                      style={{
                        padding: '2px 6px',
                        borderRadius: '3px',
                        fontWeight: 700,
                        backgroundColor:
                          a.severity === 'CRITICAL'
                            ? 'rgba(147, 0, 10, 0.4)'
                            : a.severity === 'SUCCESS'
                            ? 'rgba(16, 185, 129, 0.15)'
                            : a.severity === 'WARN'
                            ? 'rgba(255, 193, 118, 0.15)'
                            : 'rgba(56, 189, 248, 0.15)',
                        color:
                          a.severity === 'CRITICAL'
                            ? '#ffb4ab'
                            : a.severity === 'SUCCESS'
                            ? '#10b981'
                            : a.severity === 'WARN'
                            ? '#ffc176'
                            : '#38bdf8',
                        border: `1px solid ${
                          a.severity === 'CRITICAL'
                            ? '#f43f5e'
                            : a.severity === 'SUCCESS'
                            ? '#10b981'
                            : a.severity === 'WARN'
                            ? '#ffc176'
                            : '#38bdf8'
                        }`,
                      }}
                    >
                      {a.severity}
                    </span>
                  </td>
                  <td className="font-technical-sm" style={{ padding: '14px 20px', color: '#38bdf8' }}>
                    {a.blockchainTxHash ? `${a.blockchainTxHash.substring(0, 10)}...` : '—'}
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
