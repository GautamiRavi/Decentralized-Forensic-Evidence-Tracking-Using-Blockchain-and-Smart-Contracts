import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/common/StatusBadge';

export const CasesPage: React.FC = () => {
  const { cases } = useData();
  const { role } = useAuth();
  const navigate = useNavigate();

  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const canCreateCase = role === 'INVESTIGATOR' || role === 'SUPERVISING_OFFICER';

  const filteredCases = cases.filter((c) => {
    const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;
    const matchesSearch =
      c.caseNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.leadInvestigatorName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 700, color: '#ffffff', letterSpacing: '-0.02em' }}>
            Investigative Cases Directory
          </h1>
          <p style={{ color: '#87929a', fontSize: '14px', marginTop: '4px' }}>
            Manage active investigations, case file lifecycles, and evidentiary chains.
          </p>
        </div>

        {canCreateCase && (
          <button
            onClick={() => navigate('/cases/create')}
            className="btn-primary glow-btn"
          >
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
              add_circle
            </span>
            Create New Case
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
            placeholder="Search by Case ID, Title, Lead Officer..."
            style={{ paddingLeft: '36px' }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="label-caps" style={{ color: '#87929a' }}>
            Status:
          </span>
          <select
            className="form-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ width: '200px' }}
          >
            <option value="ALL">All Statuses</option>
            <option value="UNDER_INVESTIGATION">Under Investigation</option>
            <option value="UNDER_LEGAL_REVIEW">Under Legal Review</option>
            <option value="SUBMITTED_TO_COURT">Submitted to Court</option>
            <option value="CLOSED">Closed</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>
      </div>

      {/* Cases Table */}
      <div className="surface-card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ backgroundColor: '#0a0f12', borderBottom: '1px solid #1e293b', color: '#87929a' }}>
                <th style={{ padding: '14px 20px', fontWeight: 600 }}>CASE ID</th>
                <th style={{ padding: '14px 20px', fontWeight: 600 }}>TITLE / SUBJECT</th>
                <th style={{ padding: '14px 20px', fontWeight: 600 }}>LEAD INVESTIGATOR</th>
                <th style={{ padding: '14px 20px', fontWeight: 600, textAlign: 'center' }}>ITEMS</th>
                <th style={{ padding: '14px 20px', fontWeight: 600 }}>STATUS</th>
                <th style={{ padding: '14px 20px', fontWeight: 600 }}>LEGAL HOLD</th>
                <th style={{ padding: '14px 20px', fontWeight: 600, textAlign: 'right' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredCases.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '40px', textAlign: 'center', color: '#87929a' }}>
                    No cases match the selected filters.
                  </td>
                </tr>
              ) : (
                filteredCases.map((c) => (
                  <tr
                    key={c.id}
                    style={{ borderBottom: '1px solid #1e293b', transition: 'background-color 0.15s ease' }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1f2937')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <td className="font-technical-md" style={{ padding: '14px 20px', color: '#38bdf8' }}>
                      {c.caseNumber}
                    </td>
                    <td style={{ padding: '14px 20px', color: '#ffffff', fontWeight: 600 }}>
                      {c.title}
                    </td>
                    <td style={{ padding: '14px 20px', color: '#dee3e8' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div
                          style={{
                            width: '24px',
                            height: '24px',
                            borderRadius: '50%',
                            backgroundColor: '#1f2937',
                            border: '1px solid #374151',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '10px',
                            color: '#38bdf8',
                          }}
                        >
                          {c.leadInvestigatorName.substring(0, 2)}
                        </div>
                        {c.leadInvestigatorName}
                      </div>
                    </td>
                    <td className="font-technical-md" style={{ padding: '14px 20px', textAlign: 'center', color: '#87929a' }}>
                      {c.evidenceCount}
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <StatusBadge status={c.status} />
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      {c.legalHold ? (
                        <span
                          className="font-technical-sm"
                          style={{
                            padding: '2px 6px',
                            borderRadius: '3px',
                            backgroundColor: 'rgba(244, 63, 94, 0.2)',
                            color: '#ffb4ab',
                            border: '1px solid #f43f5e',
                            fontWeight: 700,
                          }}
                        >
                          ACTIVE
                        </span>
                      ) : (
                        <span className="font-technical-sm" style={{ color: '#87929a' }}>
                          None
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                      <button
                        onClick={() => navigate(`/cases/${c.id}`)}
                        className="btn-secondary"
                        style={{ padding: '4px 10px', fontSize: '12px' }}
                      >
                        Open Case File
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
