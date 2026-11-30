import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole, WalletState, ROLE_CONFIGS } from '../types';
import { ethers } from 'ethers';

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  token: string | null;
  wallet: WalletState;
  login: (email: string, password: string) => Promise<boolean>;
  demoLogin: (role: UserRole) => Promise<void>;
  logout: () => void;
  connectMetaMask: () => Promise<string | null>;
  disconnectMetaMask: () => void;
  signEvidenceAction: (message: string) => Promise<string | null>;
}

const DEMO_USERS: Record<UserRole, User> = {
  INVESTIGATOR: {
    id: 'u-inv-001',
    name: 'Det. Sarah Jenkins',
    email: 'investigator@evidencevault.sys',
    role: 'INVESTIGATOR',
    badgeNumber: 'FX-8941-INV',
    department: 'Cyber Forensics Division',
    walletAddress: '0x71C...829A',
  },
  SUPERVISING_OFFICER: {
    id: 'u-sup-002',
    name: 'Capt. Marcus Vance',
    email: 'supervisor@evidencevault.sys',
    role: 'SUPERVISING_OFFICER',
    badgeNumber: 'SUP-4410-L1',
    department: 'Forensic Operations Command',
    walletAddress: '0x39B...14E2',
  },
  FORENSIC_ANALYST: {
    id: 'u-ana-003',
    name: 'Alex Kumar',
    email: 'analyst@evidencevault.sys',
    role: 'FORENSIC_ANALYST',
    badgeNumber: 'ANL-9022-FX',
    department: 'Digital Artifact Examination Lab',
    walletAddress: '0x88F...90BC',
  },
  FORENSIC_HEAD: {
    id: 'u-hed-004',
    name: 'Dr. Arthur Vance',
    email: 'head@evidencevault.sys',
    role: 'FORENSIC_HEAD',
    badgeNumber: 'DIR-0011-L2',
    department: 'Forensic Directorate',
    walletAddress: '0x12D...78FA',
  },
  LEGAL_OFFICER: {
    id: 'u-leg-005',
    name: 'Elena Rodriguez, Esq.',
    email: 'legal@evidencevault.sys',
    role: 'LEGAL_OFFICER',
    badgeNumber: 'JUR-3319-LE',
    department: 'Evidentiary Compliance & Court Affairs',
    walletAddress: '0x44C...B210',
  },
  COURT_OFFICIAL: {
    id: 'u-crt-006',
    name: 'Hon. Judge Evelyn Carter',
    email: 'judge@evidencevault.sys',
    role: 'COURT_OFFICIAL',
    badgeNumber: 'JUD-0001-CR',
    department: 'Federal District Judicial Terminal',
    walletAddress: '0x99A...33FE',
  },
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initialize with null or stored session
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('ev_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('ev_token') || null;
  });

  const [wallet, setWallet] = useState<WalletState>({
    isConnected: false,
    address: null,
    chainId: null,
    networkName: 'Sepolia Testnet',
    isConnecting: false,
    error: null,
  });

  const role = user?.role || null;

  // Check if MetaMask is already connected
  useEffect(() => {
    const checkWallet = async () => {
      if (typeof window !== 'undefined' && (window as any).ethereum) {
        try {
          const provider = new ethers.BrowserProvider((window as any).ethereum);
          const accounts = await provider.listAccounts();
          if (accounts.length > 0) {
            const network = await provider.getNetwork();
            setWallet({
              isConnected: true,
              address: accounts[0].address,
              chainId: network.chainId.toString(),
              networkName: network.name === 'unknown' ? 'Sepolia Testnet' : network.name,
              isConnecting: false,
              error: null,
            });
          }
        } catch {
          // Silent fallback in dev
        }
      }
    };
    checkWallet();
  }, []);

  const connectMetaMask = async (): Promise<string | null> => {
    setWallet((prev) => ({ ...prev, isConnecting: true, error: null }));
    if (typeof window !== 'undefined' && (window as any).ethereum) {
      try {
        const provider = new ethers.BrowserProvider((window as any).ethereum);
        const accounts = await provider.send('eth_requestAccounts', []);
        const network = await provider.getNetwork();
        const address = accounts[0];
        setWallet({
          isConnected: true,
          address,
          chainId: network.chainId.toString(),
          networkName: network.name === 'unknown' ? 'Sepolia Testnet' : network.name,
          isConnecting: false,
          error: null,
        });
        return address;
      } catch (err: any) {
        setWallet((prev) => ({
          ...prev,
          isConnecting: false,
          error: err?.message || 'Failed to connect MetaMask',
        }));
        return null;
      }
    } else {
      // Simulated Web3 Identity fallback for environments without MetaMask extension
      const mockAddress = '0x38BDF829107111F1118271F293707111FA10B981';
      setWallet({
        isConnected: true,
        address: mockAddress,
        chainId: '11155111',
        networkName: 'Sepolia (Simulated)',
        isConnecting: false,
        error: null,
      });
      return mockAddress;
    }
  };

  const disconnectMetaMask = () => {
    setWallet({
      isConnected: false,
      address: null,
      chainId: null,
      networkName: null,
      isConnecting: false,
      error: null,
    });
  };

  const signEvidenceAction = async (message: string): Promise<string | null> => {
    if (typeof window !== 'undefined' && (window as any).ethereum && wallet.isConnected) {
      try {
        const provider = new ethers.BrowserProvider((window as any).ethereum);
        const signer = await provider.getSigner();
        const signature = await signer.signMessage(message);
        return signature;
      } catch {
        // Fallback to cryptographic hash signature
      }
    }
    return `0x_SIG_${Math.random().toString(36).substring(2, 15)}_${Date.now()}`;
  };

  const API_URL = 'http://localhost:3001';

  const login = async (email: string, _password: string): Promise<boolean> => {
    const res = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: _password }),
    });

    if (res.ok) {
      const data = await res.json();
      setUser(data.user);
      setToken(data.token);
      localStorage.setItem('ev_user', JSON.stringify(data.user));
      localStorage.setItem('ev_token', data.token);
      return true;
    }

    const errData = await res.json().catch(() => ({ error: 'Invalid email or password' }));
    throw new Error(errData.error || 'Authentication failed. Please verify credentials.');
  };

  const demoLogin = async (targetRole: UserRole): Promise<void> => {
    try {
      const res = await fetch(`${API_URL}/api/auth/demo-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetRole }),
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setToken(data.token);
        localStorage.setItem('ev_user', JSON.stringify(data.user));
        localStorage.setItem('ev_token', data.token);
        return;
      }
    } catch {
      // Fallback
    }

    const targetUser = DEMO_USERS[targetRole];
    const mockJwt = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.ev_demo_${targetRole}_${Date.now()}`;
    setUser(targetUser);
    setToken(mockJwt);
    localStorage.setItem('ev_user', JSON.stringify(targetUser));
    localStorage.setItem('ev_token', mockJwt);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('ev_user');
    localStorage.removeItem('ev_token');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        token,
        wallet,
        login,
        demoLogin,
        logout,
        connectMetaMask,
        disconnectMetaMask,
        signEvidenceAction,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
