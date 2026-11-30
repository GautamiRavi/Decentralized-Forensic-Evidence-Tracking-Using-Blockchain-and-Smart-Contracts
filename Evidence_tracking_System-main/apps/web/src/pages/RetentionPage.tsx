import React from 'react';
import { useData } from '../context/DataContext';

export const RetentionPage: React.FC = () => {
  const { cases } = useData();

  const retentionPolicies = [
    {
      id: 'pol-1',
      name: 'Standard Cyber Incident Retention',
      closedCaseRetentionDays: 2555, // 7 years
      archiveAfterDays: 180,
      disposalRule: 'Supervisory + Legal Officer joint cryptographic sign-off required.',
    },
    {
      id: 'pol-2',
      name: 'Major Federal Felonies Policy',
      closedCaseRetentionDays: 10950, // 30 years
      archiveAfterDays: 90,
      disposalRule: 'Permanent Archival. Physical destruction requires judicial court order.',
    },
    {
      id: 'pol-3',
      name: 'Internal Compliance & IP Disputes',
      closedCaseRetentionDays: 1825, // 5 years
      archiveAfterDays: 60,
      disposalRule: 'Automatic cold storage migration upon case closure.',
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      <div>
        <h1 style={{ fontSize: '28px', fontWeight: 700, color: '#ffffff', letterSpacing: '-0.02em' }}>
          Retention Policies &amp; Cold Storage Archival
        </h1>
        <p style={{ color: '#87929a', fontSize: '14px', marginTop: '4px' }}>
          Configured evidence lifecycle retention rules, legal hold overrides, and manifest sealing.
        </p>
      </div>

      {/* Policies Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
        {retentionPolicies.map((pol) => (
          <div key={pol.id} className="surface-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="material-symbols-outlined" style={{ color: '#38bdf8' }}>
                policy
              </span>
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#ffffff' }}>{pol.name}</h3>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #1e293b', paddingTop: '8px' }}>
              <span style={{ color: '#87929a', fontSize: '13px' }}>Retention Period</span>
              <span style={{ color: '#dee3e8', fontWeight: 600 }}>{pol.closedCaseRetentionDays / 365} Years</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#87929a', fontSize: '13px' }}>Archive After Case Close</span>
              <span style={{ color: '#dee3e8', fontWeight: 600 }}>{pol.archiveAfterDays} Days</span>
            </div>

            <p style={{ color: '#87929a', fontSize: '12px', marginTop: '4px', borderTop: '1px solid #1e293b', paddingTop: '8px' }}>
              <strong>Disposal Rule:</strong> {pol.disposalRule}
            </p>
          </div>
        ))}
      </div>

      {/* Case Retention Status */}
      <div className="surface-card" style={{ padding: '24px' }}>
        <h3 className="label-caps" style={{ color: '#ffffff', marginBottom: '16px' }}>
          Active Case Archival Status &amp; Legal Hold Protection
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {cases.map((c) => (
            <div
              key={c.id}
              style={{
                backgroundColor: '#07111f',
                border: '1px solid #1e293b',
                borderRadius: '6px',
                padding: '14px 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="font-technical-md" style={{ color: '#38bdf8' }}>
                    {c.caseNumber}
                  </span>
                  <span style={{ color: '#ffffff', fontWeight: 600 }}>{c.title}</span>
                </div>
                <p style={{ color: '#87929a', fontSize: '12px', marginTop: '2px' }}>
                  Policy: Standard Cyber Retention &bull; {c.evidenceCount} Linked Artifacts
                </p>
              </div>

              <div>
                {c.legalHold ? (
                  <span
                    className="font-technical-sm"
                    style={{
                      padding: '4px 10px',
                      borderRadius: '4px',
                      backgroundColor: 'rgba(244, 63, 94, 0.2)',
                      color: '#ffb4ab',
                      border: '1px solid #f43f5e',
                      fontWeight: 700,
                    }}
                  >
                    LEGAL HOLD: ARCHIVAL BLOCKED
                  </span>
                ) : (
                  <span
                    className="font-technical-sm"
                    style={{
                      padding: '4px 10px',
                      borderRadius: '4px',
                      backgroundColor: 'rgba(16, 185, 129, 0.15)',
                      color: '#10b981',
                      border: '1px solid #10b981',
                      fontWeight: 700,
                    }}
                  >
                    ELIGIBLE FOR ARCHIVE (UPON CLOSURE)
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
