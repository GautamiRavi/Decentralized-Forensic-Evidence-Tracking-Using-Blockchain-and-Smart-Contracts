import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { MetricCard } from '../../components/common/MetricCard';
import { StatusBadge } from '../../components/common/StatusBadge';

export const InvestigatorDashboard: React.FC = () => {
  const { cases, stats, registerEvidence } = useData();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [quickCaseId, setQuickCaseId] = useState(cases[0]?.caseNumber || 'INV-2024-089');
  const [quickEvType, setQuickEvType] = useState('Encrypted Disk Image (.E01)');
  const [quickDesc, setQuickDesc] = useState('');
  const [quickHash, setQuickHash] = useState('8f4e2c9b1d3a5f7e6c8a9b0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f');
  const [registeredSuccess, setRegisteredSuccess] = useState(false);

  const handleQuickRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetCase = cases.find((c) => c.caseNumber === quickCaseId) || cases[0];
    await registerEvidence({
      caseId: targetCase.id,
      caseNumber: targetCase.caseNumber,
      caseTitle: targetCase.title,
      type: quickEvType,
      description: quickDesc || 'Quick field seizure evidence',
      sha256: quickHash,
    });
    setRegisteredSuccess(true);
    setTimeout(() => setRegisteredSuccess(false), 3000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Welcome Banner */}
      <div>
        <h1 style={{ fontSize: '28px', fontWeight: 700, color: '#ffffff', letterSpacing: '-0.02em' }}>
          Welcome back, {user?.name || 'Senior Investigator'}
        </h1>
        <p style={{ color: '#87929a', fontSize: '14px', marginTop: '4px' }}>
          System Status: Nominal. Blockchain network synchronized &amp; ready for evidence registration.
        </p>
      </div>

      {/* System Notice Banner */}
      <div
        style={{
          backgroundColor: '#1f2937',
          border: '1px solid #1e293b',
          borderRadius: '8px',
          padding: '16px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '12px',
        }}
      >
        <span className="material-symbols-outlined" style={{ color: '#38bdf8', fontSize: '20px' }}>
          info
        </span>
        <div>
          <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#ffffff', marginBottom: '2px' }}>
            System Notice: Immutable Evidence Compliance Enforced
          </h4>
          <p style={{ fontSize: '13px', color: '#87929a' }}>
            Registered digital evidence items cannot be altered or removed. All transfers require multi-level supervisory sign-off before custody transfers on-chain.
          </p>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
        <MetricCard
          title="Active Cases"
          value={stats.activeCases}
          icon="folder_open"
          change="3 High Priority"
        />
        <MetricCard
          title="Evidence Logged"
          value={stats.evidenceInCustody}
          icon="inventory_2"
          change="+12 Today"
        />
        <MetricCard
          title="Pending Approvals"
          value={stats.pendingApprovals}
          icon="schedule"
          change="Custody Transfers"
          statusColor="#ffc176"
        />
        <MetricCard
          title="Integrity Alerts"
          value={stats.integrityAlerts}
          icon="shield_lock"
          isAlert={stats.integrityAlerts > 0}
          change={stats.integrityAlerts > 0 ? 'CRITICAL ALERT' : 'Zero Mismatches'}
        />
      </div>

      {/* Main Split Layout: Active Investigations (Left 8 cols) + Quick Registration (Right 4 cols) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        {/* Left Column: Active Cases Table */}
        <div style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column', gap: '16px' }}>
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
              <h3 className="label-caps" style={{ color: '#ffffff', fontSize: '12px' }}>
                Active Investigations
              </h3>
              <button
                onClick={() => navigate('/cases')}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#38bdf8',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                View All Cases &rarr;
              </button>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#0a0f12', borderBottom: '1px solid #1e293b', color: '#87929a' }}>
                    <th style={{ padding: '12px 16px', fontWeight: 600 }}>CASE ID</th>
                    <th style={{ padding: '12px 16px', fontWeight: 600 }}>SUBJECT / TITLE</th>
                    <th style={{ padding: '12px 16px', fontWeight: 600 }}>LEAD</th>
                    <th style={{ padding: '12px 16px', fontWeight: 600 }}>STATUS</th>
                    <th style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'right' }}>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {cases.map((c) => (
                    <tr
                      key={c.id}
                      style={{
                        borderBottom: '1px solid #1e293b',
                        transition: 'background-color 0.15s ease',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1f2937')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                    >
                      <td className="font-technical-md" style={{ padding: '12px 16px', color: '#38bdf8' }}>
                        {c.caseNumber}
                      </td>
                      <td style={{ padding: '12px 16px', color: '#dee3e8', fontWeight: 500 }}>
                        {c.title}
                      </td>
                      <td style={{ padding: '12px 16px', color: '#87929a' }}>
                        {c.leadInvestigatorName}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <StatusBadge status={c.status} />
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                        <button
                          onClick={() => navigate(`/cases/${c.id}`)}
                          className="btn-secondary"
                          style={{ padding: '4px 8px', fontSize: '11px' }}
                        >
                          Open File
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Quick Evidence Registration Card */}
        <div>
          <div className="surface-card" style={{ padding: '20px' }}>
            <h3
              className="label-caps"
              style={{
                color: '#ffffff',
                borderBottom: '1px solid #1e293b',
                paddingBottom: '12px',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span className="material-symbols-outlined" style={{ color: '#38bdf8', fontSize: '18px' }}>
                add_circle
              </span>
              Quick Evidence Registration
            </h3>

            {registeredSuccess && (
              <div
                style={{
                  padding: '8px 12px',
                  backgroundColor: 'rgba(16, 185, 129, 0.15)',
                  border: '1px solid #10b981',
                  borderRadius: '4px',
                  color: '#10b981',
                  fontSize: '12px',
                  marginBottom: '12px',
                }}
              >
                Evidence registered &amp; anchored on-chain successfully!
              </div>
            )}

            <form onSubmit={handleQuickRegister} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
                  Target Case
                </label>
                <select
                  className="form-select"
                  value={quickCaseId}
                  onChange={(e) => setQuickCaseId(e.target.value)}
                >
                  {cases.map((c) => (
                    <option key={c.id} value={c.caseNumber}>
                      {c.caseNumber} — {c.title.substring(0, 24)}...
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
                  Evidence Format / Type
                </label>
                <select
                  className="form-select"
                  value={quickEvType}
                  onChange={(e) => setQuickEvType(e.target.value)}
                >
                  <option>Encrypted Disk Image (.E01)</option>
                  <option>Volatile Memory Dump (.RAW)</option>
                  <option>Network Capture (.PCAP)</option>
                  <option>Mobile Extraction (.TAR)</option>
                  <option>Security Audit Log (.JSON)</option>
                </select>
              </div>

              <div>
                <label className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
                  Item Description
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. SVR-01 Primary NVMe drive bitstream capture"
                  value={quickDesc}
                  onChange={(e) => setQuickDesc(e.target.value)}
                />
              </div>

              <div>
                <label className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '4px' }}>
                  Computed SHA-256 Hash
                </label>
                <input
                  type="text"
                  className="form-input"
                  value={quickHash}
                  onChange={(e) => setQuickHash(e.target.value)}
                  style={{ fontSize: '11px' }}
                />
              </div>

              <button
                type="submit"
                className="btn-primary glow-btn"
                style={{ width: '100%', marginTop: '8px', padding: '10px' }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                  lock
                </span>
                Encrypt &amp; Anchor On-Chain
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
