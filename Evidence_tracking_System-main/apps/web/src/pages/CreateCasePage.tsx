import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';

export const CreateCasePage: React.FC = () => {
  const { createCase } = useData();
  const { role } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [type, setType] = useState<'Criminal' | 'Civil' | 'Internal' | 'Cyber Incident'>('Cyber Incident');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('High');
  const [description, setDescription] = useState('');
  const [jurisdictions, setJurisdictions] = useState('US-CYBERCOM, INTERPOL');
  const [submitting, setSubmitting] = useState(false);

  // RBAC guard
  if (role && role !== 'INVESTIGATOR' && role !== 'SUPERVISING_OFFICER') {
    return (
      <div className="surface-card" style={{ padding: '36px', textAlign: 'center', maxWidth: '700px', margin: '40px auto' }}>
        <span className="material-symbols-outlined" style={{ fontSize: '48px', color: '#f43f5e', marginBottom: '12px' }}>
          gpp_bad
        </span>
        <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#ffffff', marginBottom: '8px' }}>
          Access Restricted: Unauthorized Action
        </h2>
        <p style={{ color: '#87929a', fontSize: '14px', marginBottom: '20px', lineHeight: 1.5 }}>
          Only Lead Investigators and Supervising Officers are permitted to initialize new case files on the forensic ledger.
          Your current authenticated role is <strong style={{ color: '#38bdf8' }}>{role}</strong>.
        </p>
        <button onClick={() => navigate('/cases')} className="btn-primary">
          Return to Cases Directory
        </button>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const newCase = createCase({
      title,
      type,
      priority,
      description,
      jurisdictions: jurisdictions.split(',').map((j) => j.trim()),
    });
    setTimeout(() => {
      navigate(`/cases/${newCase.id}`);
    }, 400);
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '28px', fontWeight: 700, color: '#ffffff', letterSpacing: '-0.02em' }}>
          Initialize New Case
        </h1>
        <p style={{ color: '#87929a', fontSize: '14px', marginTop: '4px' }}>
          Establish an immutable investigative file on the forensic ledger.
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Section 1: Case Identity */}
        <div className="surface-card" style={{ padding: '24px' }}>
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
              badge
            </span>
            Case Identity
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
            <div style={{ gridColumn: 'span 2' }}>
              <label className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '6px' }}>
                Case Title / Operation Name
              </label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g., Operation Silent Night — Server Seizure"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '6px' }}>
                Classification Type
              </label>
              <select
                className="form-select"
                value={type}
                onChange={(e) => setType(e.target.value as any)}
              >
                <option value="Cyber Incident">Cyber Incident / Breach</option>
                <option value="Criminal">Criminal Forensics</option>
                <option value="Civil">Civil Evidentiary</option>
                <option value="Internal">Internal Corporate Fraud</option>
              </select>
            </div>

            <div>
              <label className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '6px' }}>
                Priority Level
              </label>
              <select
                className="form-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 2: Case Metadata & Jurisdictional Tags */}
        <div className="surface-card" style={{ padding: '24px' }}>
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
              database
            </span>
            Case Metadata &amp; Jurisdictional Indicators
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '6px' }}>
                Technical Description / Known IOCs
              </label>
              <textarea
                className="form-textarea"
                rows={4}
                placeholder="Enter seizure context, system architectures, suspect endpoints, and IOC hash tags..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div>
              <label className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '6px' }}>
                Jurisdictional Tags (Comma separated)
              </label>
              <input
                type="text"
                className="form-input"
                value={jurisdictions}
                onChange={(e) => setJurisdictions(e.target.value)}
                placeholder="US-CYBERCOM, INTERPOL, FINCEN"
              />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
          <button
            type="button"
            onClick={() => navigate('/cases')}
            className="btn-secondary"
            style={{ padding: '12px 24px' }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || !title.trim()}
            className="btn-primary glow-btn"
            style={{ padding: '12px 28px', fontWeight: 700 }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
              verified
            </span>
            {submitting ? 'INITIALIZING ON LEDGER...' : 'ESTABLISH CASE FILE ON LEDGER'}
          </button>
        </div>
      </form>
    </div>
  );
};
