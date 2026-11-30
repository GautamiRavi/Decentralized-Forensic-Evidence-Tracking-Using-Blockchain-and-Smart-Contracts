import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ROLE_CONFIGS } from '../../types';

export const Header: React.FC = () => {
  const { user, role, wallet, logout, connectMetaMask, disconnectMetaMask } = useAuth();
  const navigate = useNavigate();
  const roleConfig = role ? ROLE_CONFIGS[role] : null;

  const [blockchainStatus, setBlockchainStatus] = useState<any>({
    isConfigured: false,
    network: null,
    blockNumber: null,
  });

  useEffect(() => {
    fetch('http://localhost:3001/api/blockchain/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setBlockchainStatus(data);
      })
      .catch(() => {});
  }, []);

  return (
    <header
      style={{
        height: '64px',
        backgroundColor: '#0f1418',
        borderBottom: '1px solid #1e293b',
        position: 'sticky',
        top: 0,
        zIndex: 30,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
      }}
    >
      {/* Left branding / breadcrumb spacer */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }} />

      {/* Trailing Controls & Web3 Wallet */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {/* Blockchain Node Sync Status (Honest Real-Time Status) */}
        {blockchainStatus.isConfigured ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '4px 10px',
              borderRadius: '4px',
              border: '1px solid rgba(16, 185, 129, 0.4)',
              backgroundColor: 'rgba(16, 185, 129, 0.08)',
            }}
          >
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
            <span className="font-technical-sm" style={{ color: '#10b981', fontSize: '11px', fontWeight: 600 }}>
              SEPOLIA: CONNECTED (Block #{blockchainStatus.blockNumber || 'LIVE'})
            </span>
          </div>
        ) : (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '4px 10px',
              borderRadius: '4px',
              border: '1px solid rgba(148, 163, 184, 0.3)',
              backgroundColor: 'rgba(30, 41, 59, 0.5)',
            }}
            title="Sepolia RPC/Contract address unconfigured in .env. Digital evidence is securely verified via cryptographic SHA-256 and S3 storage."
          >
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: '#f59e0b',
                display: 'inline-block',
              }}
            />
            <span className="font-technical-sm" style={{ color: '#cbd5e1', fontSize: '11px', fontWeight: 600 }}>
              BLOCKCHAIN: NOT CONFIGURED (OFF-CHAIN)
            </span>
          </div>
        )}

        {/* Web3 / MetaMask Connection Button */}
        {wallet.isConnected ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '4px 10px',
              borderRadius: '4px',
              border: '1px solid #374151',
              backgroundColor: '#111827',
              cursor: 'pointer',
            }}
            onClick={disconnectMetaMask}
            title="Click to disconnect wallet"
          >
            <span className="material-symbols-outlined fill" style={{ color: '#f6851b', fontSize: '18px' }}>
              account_balance_wallet
            </span>
            <span className="font-technical-sm" style={{ color: '#dee3e8', fontSize: '12px' }}>
              {wallet.address?.substring(0, 6)}...{wallet.address?.substring(wallet.address.length - 4)}
            </span>
          </div>
        ) : (
          <button
            onClick={connectMetaMask}
            className="btn-secondary"
            style={{ padding: '4px 10px', fontSize: '12px', borderColor: '#f6851b', color: '#f6851b' }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
              account_balance_wallet
            </span>
            Connect MetaMask
          </button>
        )}

        {/* Active Role Tag */}
        <div
          style={{
            padding: '4px 10px',
            borderRadius: '4px',
            backgroundColor: 'rgba(255, 193, 118, 0.1)',
            border: '1px solid rgba(255, 193, 118, 0.3)',
            color: '#ffc176',
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
          }}
        >
          {roleConfig?.label || user?.role || 'AUTHENTICATED'}
        </div>

        {/* Logout Button */}
        <button
          onClick={() => {
            logout();
            navigate('/login');
          }}
          style={{
            padding: '4px 10px',
            borderRadius: '4px',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            color: '#f87171',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            transition: 'all 0.15s ease',
          }}
          title="Sign out and return to login"
        >
          <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
            logout
          </span>
          Sign Out
        </button>
      </div>
    </header>
  );
};
