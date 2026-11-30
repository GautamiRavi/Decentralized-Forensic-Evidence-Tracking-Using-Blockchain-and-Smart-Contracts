import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole, ROLE_CONFIGS } from '../types';

export const AuthPage: React.FC = () => {
  const { login, connectMetaMask, wallet } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('investigator@evidencevault.sys');
  const [password, setPassword] = useState('secure_passphrase_2024');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err?.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleWeb3Connect = async () => {
    try {
      const address = await connectMetaMask();
      if (address) {
        // Automatically link wallet to the session
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to connect Web3 Identity');
    }
  };

  return (
    <div
      className="grid-bg"
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: '#07111f',
      }}
    >
      {/* Background Radial Glow */}
      <div
        style={{
          position: 'absolute',
          width: '600px',
          height: '600px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(56, 189, 248, 0.08) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      {/* Main Container */}
      <div style={{ width: '100%', maxWidth: '440px', position: 'relative', zIndex: 10 }}>
        {/* Logo Header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '12px',
              backgroundColor: '#111827',
              border: '1px solid #1e293b',
              margin: '0 auto 16px auto',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 20px rgba(56, 189, 248, 0.15)',
            }}
          >
            <span className="material-symbols-outlined fill" style={{ color: '#38bdf8', fontSize: '36px' }}>
              shield_lock
            </span>
          </div>
          <h1 style={{ fontSize: '30px', fontWeight: 700, color: '#ffffff', letterSpacing: '-0.02em' }}>
            EvidenceVault
          </h1>
          <p className="font-technical-sm" style={{ color: '#38bdf8', fontSize: '11px', marginTop: '4px', letterSpacing: '0.15em' }}>
            DECENTRALIZED FORENSIC EVIDENCE PLATFORM
          </p>
        </div>

        {/* Central Auth Card */}
        <div
          style={{
            backgroundColor: '#111827',
            border: '1px solid #1e293b',
            borderRadius: '12px',
            boxShadow: '0 0 30px rgba(0, 0, 0, 0.5), 0 0 15px rgba(56, 189, 248, 0.08)',
            overflow: 'hidden',
          }}
        >
          {/* Network Status Header */}
          <div
            style={{
              padding: '10px 20px',
              backgroundColor: '#0a0f12',
              borderBottom: '1px solid #1e293b',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: '#10b981',
                  boxShadow: '0 0 8px #10b981',
                  display: 'inline-block',
                }}
              />
              <span className="font-technical-sm" style={{ color: '#87929a', fontSize: '11px' }}>
                SECURE NETWORK: CONNECTED
              </span>
            </div>
            <span className="font-technical-sm" style={{ color: '#87929a', fontSize: '11px' }}>
              NODE: EV-US-E1
            </span>
          </div>

          {/* Form Area */}
          <form onSubmit={handleSubmit} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {error && (
              <div
                style={{
                  padding: '10px 14px',
                  backgroundColor: 'rgba(147, 0, 10, 0.3)',
                  border: '1px solid #ffb4ab',
                  borderRadius: '6px',
                  color: '#ffb4ab',
                  fontSize: '12px',
                }}
              >
                {error}
              </div>
            )}

            {/* Quick Fill Registered Roles for convenient testing without bypass */}
            <div>
              <label className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '6px' }}>
                Registered System Account
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                {[
                  { label: 'Investigator', email: 'investigator@evidencevault.sys' },
                  { label: 'Supervisor', email: 'supervisor@evidencevault.sys' },
                  { label: 'Analyst', email: 'analyst@evidencevault.sys' },
                  { label: 'Forensic Head', email: 'head@evidencevault.sys' },
                  { label: 'Legal Officer', email: 'legal@evidencevault.sys' },
                  { label: 'Court Judge', email: 'judge@evidencevault.sys' },
                ].map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => setEmail(acc.email)}
                    style={{
                      padding: '5px 4px',
                      fontSize: '11px',
                      borderRadius: '4px',
                      backgroundColor: email === acc.email ? 'rgba(56, 189, 248, 0.15)' : 'rgba(30, 41, 59, 0.4)',
                      border: email === acc.email ? '1px solid #38bdf8' : '1px solid #374151',
                      color: email === acc.email ? '#38bdf8' : '#87929a',
                      cursor: 'pointer',
                      textAlign: 'center',
                    }}
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Operator ID / Email */}
            <div>
              <label className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '6px' }}>
                Operator ID / Email
              </label>
              <div style={{ position: 'relative' }}>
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
                  badge
                </span>
                <input
                  type="email"
                  className="form-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="analyst@ev-vault.sys"
                  required
                  style={{ paddingLeft: '36px' }}
                />
              </div>
            </div>

            {/* Access Key / Passphrase */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <label className="label-caps" style={{ color: '#87929a' }}>
                  Passphrase / Access Key
                </label>
                <span className="font-technical-sm" style={{ color: '#38bdf8', fontSize: '11px', cursor: 'pointer' }}>
                  Reset Key?
                </span>
              </div>
              <div style={{ position: 'relative' }}>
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
                  key
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••••••"
                  required
                  style={{ paddingLeft: '36px', paddingRight: '36px' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'transparent',
                    border: 'none',
                    color: '#87929a',
                    cursor: 'pointer',
                  }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {/* MFA Notice */}
            <div
              style={{
                backgroundColor: '#07111f',
                border: '1px solid #1e293b',
                borderRadius: '6px',
                padding: '10px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
              }}
            >
              <span className="material-symbols-outlined" style={{ color: '#f1a02b', fontSize: '18px' }}>
                info
              </span>
              <p className="font-technical-sm" style={{ color: '#87929a', fontSize: '11px', lineHeight: 1.4 }}>
                Hardware security key or Web3 biometric verification required upon primary authentication.
              </p>
            </div>

            {/* Submit Action */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary glow-btn"
              style={{
                width: '100%',
                padding: '12px',
                fontSize: '14px',
                fontWeight: 700,
                letterSpacing: '0.05em',
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                login
              </span>
              {loading ? 'AUTHENTICATING...' : 'INITIALIZE SESSION'}
            </button>

            {/* Divider */}
            <div style={{ display: 'flex', alignItems: 'center', margin: '4px 0' }}>
              <div style={{ flex: 1, height: '1px', backgroundColor: '#1e293b' }} />
              <span className="label-caps" style={{ color: '#87929a', margin: '0 12px', fontSize: '10px' }}>
                OR DECENTRALIZED
              </span>
              <div style={{ flex: 1, height: '1px', backgroundColor: '#1e293b' }} />
            </div>

            {/* Connect Web3 Identity Button */}
            <button
              type="button"
              onClick={handleWeb3Connect}
              className="btn-secondary"
              style={{
                width: '100%',
                padding: '10px',
                borderColor: wallet.isConnected ? '#10b981' : '#374151',
                color: wallet.isConnected ? '#10b981' : '#dee3e8',
              }}
            >
              <span className="material-symbols-outlined" style={{ color: '#f6851b', fontSize: '20px' }}>
                account_balance_wallet
              </span>
              {wallet.isConnected
                ? `WEB3 CONNECTED: ${wallet.address?.substring(0, 6)}...${wallet.address?.substring(wallet.address.length - 4)}`
                : 'CONNECT WEB3 IDENTITY'}
            </button>
          </form>

          {/* Footer Area */}
          <div
            style={{
              padding: '12px 20px',
              backgroundColor: '#0a0f12',
              borderTop: '1px solid #1e293b',
              textAlign: 'center',
            }}
          >
            <p className="font-technical-sm" style={{ color: '#87929a', fontSize: '11px' }}>
              {wallet.isConnected
                ? `ACTIVE WALLET: ${wallet.address}`
                : 'NO HARDWARE WALLET DETECTED'}
            </p>
          </div>
        </div>

        {/* Security Warning Footer */}
        <div style={{ marginTop: '20px', textAlign: 'center' }}>
          <p className="font-technical-sm" style={{ color: '#87929a', fontSize: '11px', opacity: 0.7, lineHeight: 1.5 }}>
            UNAUTHORIZED ACCESS IS STRICTLY PROHIBITED.
            <br />
            ALL OPERATIONS ARE ANCHORED IMMUTABLY ON-CHAIN.
          </p>
        </div>
      </div>
    </div>
  );
};
