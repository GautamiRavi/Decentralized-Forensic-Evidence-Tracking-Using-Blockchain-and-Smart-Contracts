import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/common/StatusBadge';

export const EvidencePage: React.FC = () => {
  const { evidenceItems } = useData();
  const { role } = useAuth();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [stateFilter, setStateFilter] = useState('ALL');

  const canRegisterEvidence = role === 'INVESTIGATOR' || role === 'FORENSIC_ANALYST';

  const filteredEvidence = evidenceItems.filter((e) => {
    const matchesState = stateFilter === 'ALL' || e.state === stateFilter;
    const matchesSearch =
      e.evidenceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.caseNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.currentCustodianName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesState && matchesSearch;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 700, color: '#ffffff', letterSpacing: '-0.02em' }}>
            Master Evidence Repository
          </h1>
          <p style={{ color: '#87929a', fontSize: '14px', marginTop: '4px' }}>
            Cryptographically anchored digital evidence artifacts across all active agency investigations.
          </p>
        </div>

        {canRegisterEvidence && (
          <button
            onClick={() => navigate('/evidence/register')}
            className="btn-primary glow-btn"
          >
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
              add_circle
            </span>
            Register Evidence
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="surface-card" style={{ padding: '16px 20px', display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
          <span
            className="material-symbols-outlined"
            style={{
              position: 'absolute',
              left: '10px',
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
            placeholder="Search by Evidence ID, Type, Case, Custodian..."
            style={{ paddingLeft: '36px' }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="label-caps" style={{ color: '#87929a' }}>
            State:
          </span>
          <select
            className="form-select"
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            style={{ width: '200px' }}
          >
            <option value="ALL">All States</option>
            <option value="IN_CUSTODY">In Custody</option>
            <option value="UNDER_EXAMINATION">Under Examination</option>
            <option value="TRANSFER_PENDING">Transfer Pending</option>
            <option value="VERIFIED">Verified</option>
            <option value="INTEGRITY_ALERT">Integrity Alert</option>
          </select>
        </div>
      </div>

      {/* Evidence Table */}
      <div className="surface-card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ backgroundColor: '#0a0f12', borderBottom: '1px solid #1e293b', color: '#87929a' }}>
                <th style={{ padding: '14px 20px', fontWeight: 600 }}>EVIDENCE NUMBER</th>
                <th style={{ padding: '14px 20px', fontWeight: 600 }}>ARTIFACT TYPE</th>
                <th style={{ padding: '14px 20px', fontWeight: 600 }}>CASE REFERENCE</th>
                <th style={{ padding: '14px 20px', fontWeight: 600 }}>CUSTODIAN</th>
                <th style={{ padding: '14px 20px', fontWeight: 600 }}>STATUS</th>
                <th style={{ padding: '14px 20px', fontWeight: 600 }}>SHA-256 PROOF</th>
                <th style={{ padding: '14px 20px', fontWeight: 600, textAlign: 'right' }}>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {filteredEvidence.map((ev) => (
                <tr
                  key={ev.id}
                  style={{ borderBottom: '1px solid #1e293b', transition: 'background-color 0.15s ease' }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1f2937')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <td className="font-technical-md" style={{ padding: '14px 20px', color: '#38bdf8' }}>
                    {ev.evidenceNumber}
                  </td>
                  <td style={{ padding: '14px 20px', color: '#ffffff', fontWeight: 500 }}>
                    {ev.type}
                  </td>
                  <td style={{ padding: '14px 20px', color: '#dee3e8' }}>
                    {ev.caseNumber}
                  </td>
                  <td style={{ padding: '14px 20px', color: '#87929a' }}>
                    {ev.currentCustodianName}
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <StatusBadge status={ev.state} />
                  </td>
                  <td className="font-technical-sm" style={{ padding: '14px 20px', color: '#87929a' }}>
                    {ev.sha256.substring(0, 12)}...
                  </td>
                  <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                    <button
                      onClick={() => navigate(`/evidence/${ev.id}`)}
                      className="btn-secondary"
                      style={{ padding: '4px 10px', fontSize: '12px' }}
                    >
                      Details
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
