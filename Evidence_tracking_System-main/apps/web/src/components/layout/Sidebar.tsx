import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ROLE_CONFIGS } from '../../types';

export const Sidebar: React.FC = () => {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  const roleConfig = role ? ROLE_CONFIGS[role] : null;

  // Determine navigation items visible based on role
  const navItems = [
    {
      to: '/dashboard',
      label: 'Dashboard',
      icon: 'dashboard',
      visible: true,
    },
    {
      to: '/cases',
      label: 'Cases',
      icon: 'folder_open',
      visible: true,
    },
    {
      to: '/evidence',
      label: 'Evidence',
      icon: 'inventory_2',
      visible: true,
    },
    {
      to: '/custody',
      label: 'Custody',
      icon: 'account_tree',
      visible: true,
    },
    {
      to: '/approvals',
      label: 'Approvals',
      icon: 'fact_check',
      visible: ['SUPERVISING_OFFICER', 'FORENSIC_HEAD', 'INVESTIGATOR'].includes(role || ''),
    },
    {
      to: '/analysis',
      label: 'Forensics',
      icon: 'biometric_setup',
      visible: ['FORENSIC_ANALYST', 'FORENSIC_HEAD', 'INVESTIGATOR'].includes(role || ''),
    },
    {
      to: '/verification',
      label: 'Verification',
      icon: 'verified',
      visible: true,
    },
    {
      to: '/court-reports',
      label: 'Court Reports',
      icon: 'gavel',
      visible: ['LEGAL_OFFICER', 'COURT_OFFICIAL', 'SUPERVISING_OFFICER', 'INVESTIGATOR'].includes(role || ''),
    },
    {
      to: '/audit',
      label: 'Audit Log',
      icon: 'history_edu',
      visible: true,
    },
    {
      to: '/retention',
      label: 'Retention & Archive',
      icon: 'archive',
      visible: ['LEGAL_OFFICER', 'FORENSIC_HEAD', 'SUPERVISING_OFFICER'].includes(role || ''),
    },
  ];

  return (
    <aside
      style={{
        width: '280px',
        backgroundColor: '#0f1418',
        borderRight: '1px solid #1e293b',
        height: '100vh',
        position: 'fixed',
        top: 0,
        left: 0,
        display: 'flex',
        flexDirection: 'column',
        zIndex: 40,
      }}
    >
      {/* Brand Header */}
      <div style={{ padding: '24px 20px 16px 20px', borderBottom: '1px solid rgba(30, 41, 59, 0.6)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '8px',
              backgroundColor: 'rgba(56, 189, 248, 0.1)',
              border: '1px solid rgba(56, 189, 248, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 15px rgba(56, 189, 248, 0.15)',
            }}
          >
            <span className="material-symbols-outlined fill" style={{ color: '#38bdf8', fontSize: '24px' }}>
              shield
            </span>
          </div>
          <div>
            <h1 style={{ fontSize: '18px', fontWeight: 700, color: '#ffffff', letterSpacing: '-0.02em' }}>
              EvidenceVault
            </h1>
            <p className="font-technical-sm" style={{ color: '#38bdf8', fontSize: '11px', textTransform: 'uppercase' }}>
              V.4.2.0-SECURE
            </p>
          </div>
        </div>

        {/* Primary Action Button Configured by Role */}
        <button
          onClick={() => {
            if (role === 'INVESTIGATOR') {
              navigate('/cases/create');
            } else if (role === 'SUPERVISING_OFFICER') {
              navigate('/approvals');
            } else if (role === 'FORENSIC_ANALYST') {
              navigate('/analysis');
            } else if (role === 'FORENSIC_HEAD') {
              navigate('/approvals');
            } else if (role === 'LEGAL_OFFICER') {
              navigate('/court-readiness');
            } else if (role === 'COURT_OFFICIAL') {
              navigate('/court-reports');
            } else {
              navigate('/dashboard');
            }
          }}
          className="btn-primary"
          style={{
            width: '100%',
            marginTop: '16px',
            padding: '10px',
            fontSize: '13px',
            letterSpacing: '0.02em',
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
            {role === 'INVESTIGATOR'
              ? 'add_circle'
              : role === 'SUPERVISING_OFFICER'
              ? 'fact_check'
              : role === 'FORENSIC_ANALYST'
              ? 'biometric_setup'
              : role === 'FORENSIC_HEAD'
              ? 'verified_user'
              : role === 'LEGAL_OFFICER'
              ? 'gavel'
              : 'policy'}
          </span>
          {role === 'INVESTIGATOR'
            ? 'New Investigation'
            : role === 'SUPERVISING_OFFICER'
            ? 'Supervisory Review'
            : role === 'FORENSIC_ANALYST'
            ? 'Forensic Analysis'
            : role === 'FORENSIC_HEAD'
            ? 'Directorate Approvals'
            : role === 'LEGAL_OFFICER'
            ? 'Court Readiness'
            : 'Judicial Reports'}
        </button>
      </div>

      {/* Navigation Links */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {navItems
          .filter((item) => item.visible)
          .map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '10px 14px',
                borderRadius: '6px',
                textDecoration: 'none',
                fontSize: '14px',
                fontWeight: isActive ? 600 : 500,
                color: isActive ? '#38bdf8' : '#87929a',
                backgroundColor: isActive ? 'rgba(56, 189, 248, 0.12)' : 'transparent',
                borderLeft: isActive ? '3px solid #38bdf8' : '3px solid transparent',
                transition: 'all 0.15s ease',
              })}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
                {item.icon}
              </span>
              <span>{item.label}</span>
            </NavLink>
          ))}
      </nav>

      {/* Operator Session Info & Logout */}
      <div
        style={{
          padding: '16px',
          borderTop: '1px solid #1e293b',
          backgroundColor: '#0a0f12',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              backgroundColor: '#1f2937',
              border: '1px solid #38bdf8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '14px',
              color: '#38bdf8',
            }}
          >
            {user?.name?.substring(0, 2).toUpperCase() || 'OP'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontSize: '13px', fontWeight: 600, color: '#ffffff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.name || 'Authorized Operator'}
            </p>
            <p className="font-technical-sm" style={{ color: '#38bdf8', fontSize: '10px' }}>
              {roleConfig?.badge || 'OPERATOR'}
            </p>
          </div>
        </div>

        <button
          onClick={logout}
          style={{
            width: '100%',
            padding: '6px 10px',
            backgroundColor: 'transparent',
            border: '1px solid #374151',
            borderRadius: '4px',
            color: '#87929a',
            fontSize: '12px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = '#ffb4ab';
            e.currentTarget.style.color = '#ffb4ab';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = '#374151';
            e.currentTarget.style.color = '#87929a';
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
            logout
          </span>
          End Session
        </button>
      </div>
    </aside>
  );
};
