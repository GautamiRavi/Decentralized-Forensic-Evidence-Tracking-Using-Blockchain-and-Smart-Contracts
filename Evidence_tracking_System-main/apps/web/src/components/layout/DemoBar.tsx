import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { UserRole, ROLE_CONFIGS } from '../../types';

const ROLES: UserRole[] = [
  'INVESTIGATOR',
  'SUPERVISING_OFFICER',
  'FORENSIC_ANALYST',
  'FORENSIC_HEAD',
  'LEGAL_OFFICER',
  'COURT_OFFICIAL',
];

export const DemoBar: React.FC = () => {
  const { role, demoLogin } = useAuth();

  return (
    <div
      style={{
        backgroundColor: '#0a0f12',
        borderBottom: '1px solid #1e293b',
        padding: '6px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontSize: '12px',
        zIndex: 25,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span
          style={{
            backgroundColor: '#f1a02b',
            color: '#07111f',
            padding: '2px 6px',
            borderRadius: '3px',
            fontWeight: 800,
            fontSize: '10px',
            letterSpacing: '0.08em',
          }}
        >
          DEMO MODE
        </span>
        <span style={{ color: '#87929a', fontSize: '11px' }}>
          Switch persona with full JWT credential simulation:
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        {ROLES.map((r) => {
          const config = ROLE_CONFIGS[r];
          const isActive = role === r;
          return (
            <button
              key={r}
              onClick={() => demoLogin(r)}
              style={{
                padding: '3px 8px',
                borderRadius: '4px',
                fontSize: '11px',
                fontWeight: isActive ? 700 : 500,
                backgroundColor: isActive ? '#38bdf8' : 'rgba(30, 41, 59, 0.6)',
                color: isActive ? '#07111f' : '#dee3e8',
                border: isActive ? '1px solid #38bdf8' : '1px solid #374151',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {config.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
