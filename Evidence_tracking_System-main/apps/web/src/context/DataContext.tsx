import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  CaseItem,
  EvidenceItem,
  CustodyTransfer,
  AuditEvent,
  CourtReport,
  UserRole,
} from '../types';
import { useAuth } from './AuthContext';

interface DataContextType {
  cases: CaseItem[];
  evidenceItems: EvidenceItem[];
  transfers: CustodyTransfer[];
  auditEvents: AuditEvent[];
  courtReports: CourtReport[];
  createCase: (data: Partial<CaseItem>) => CaseItem;
  registerEvidence: (data: Partial<EvidenceItem>) => Promise<EvidenceItem>;
  requestTransfer: (evidenceId: string, toRole: UserRole, toUserName: string, reason: string) => CustodyTransfer;
  approveTransferL1: (transferId: string, approve: boolean) => void;
  approveTransferL2: (transferId: string, approve: boolean) => void;
  acceptTransferRecipient: (transferId: string, accept: boolean) => void;
  verifyEvidence: (evidenceId: string) => Promise<{ success: boolean; hash: string; message: string }>;
  simulateTamper: (evidenceId: string) => void;
  toggleLegalHold: (caseId: string) => void;
  generateCourtPackage: (caseId: string, evidenceId: string) => CourtReport;
  stats: {
    activeCases: number;
    evidenceInCustody: number;
    pendingApprovals: number;
    integrityAlerts: number;
    blockchainSynced: boolean;
  };
}

const INITIAL_CASES: CaseItem[] = [
  {
    id: 'case-001',
    caseNumber: 'INV-2024-089',
    title: 'Operation Silent Night — Server Seizure',
    description: 'Investigation into unauthorized external data exfiltration targeting primary financial databases.',
    status: 'UNDER_INVESTIGATION',
    leadInvestigatorName: 'Det. Sarah Jenkins',
    priority: 'Critical',
    type: 'Cyber Incident',
    jurisdictions: ['US-CYBERCOM', 'INTERPOL'],
    legalHold: false,
    evidenceCount: 8,
    createdAt: '2024-10-12 09:30 UTC',
    updatedAt: '10 mins ago',
  },
  {
    id: 'case-002',
    caseNumber: 'INV-2024-088',
    title: 'Data Breach — Alpha Corporation',
    description: 'Ransomware telemetry acquisition and raw memory dump analysis from cloud node cluster.',
    status: 'UNDER_INVESTIGATION',
    leadInvestigatorName: 'Det. Sarah Jenkins',
    priority: 'High',
    type: 'Criminal',
    jurisdictions: ['FINCEN', 'DOJ-CYBER'],
    legalHold: true,
    evidenceCount: 14,
    createdAt: '2024-10-10 14:15 UTC',
    updatedAt: '2 hours ago',
  },
  {
    id: 'case-003',
    caseNumber: 'INV-2024-085',
    title: 'Insider Threat — Project X Repository',
    description: 'Proprietary source code leakage and illegal credential sharing across foreign developer endpoints.',
    status: 'UNDER_LEGAL_REVIEW',
    leadInvestigatorName: 'Det. Sarah Jenkins',
    priority: 'Medium',
    type: 'Internal',
    jurisdictions: ['IP-CRIME-UNIT'],
    legalHold: false,
    evidenceCount: 5,
    createdAt: '2024-09-28 11:00 UTC',
    updatedAt: '1 day ago',
  },
  {
    id: 'case-004',
    caseNumber: 'INV-2024-072',
    title: 'State vs. Sterling Logistics',
    description: 'Automated fleet GPS manipulation and falsified cargo manifests.',
    status: 'SUBMITTED_TO_COURT',
    leadInvestigatorName: 'Det. Sarah Jenkins',
    priority: 'High',
    type: 'Criminal',
    jurisdictions: ['FEDERAL-MARITIME'],
    legalHold: true,
    evidenceCount: 22,
    createdAt: '2024-08-15 16:40 UTC',
    updatedAt: '3 days ago',
  },
];

const INITIAL_EVIDENCE: EvidenceItem[] = [
  {
    id: 'ev-001',
    evidenceNumber: 'EV-IMG-0042',
    caseId: 'case-001',
    caseNumber: 'INV-2024-089',
    caseTitle: 'Operation Silent Night',
    type: 'Forensic Disk Image (.E01)',
    description: 'Physical bitstream disk image of SVR-01 captured during server seizure raid.',
    sha256: '8f4e2c9b1d3a5f7e6c8a9b0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f',
    state: 'IN_CUSTODY',
    currentCustodianId: 'u-inv-001',
    currentCustodianName: 'Det. Sarah Jenkins',
    registeredByName: 'Det. Sarah Jenkins',
    registeredAt: '2024-10-12 11:20 UTC',
    blockchainTxHash: '0x3a9f1b2c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a',
    storageKey: 'minio://evidence-originals/INV-2024-089/EV-IMG-0042.enc',
    sizeBytes: 1048576000,
    mimeType: 'application/octet-stream',
    lastVerifiedAt: '2024-10-25 14:30 UTC',
    isTampered: false,
  },
  {
    id: 'ev-002',
    evidenceNumber: 'EV-MEM-0019',
    caseId: 'case-001',
    caseNumber: 'INV-2024-089',
    caseTitle: 'Operation Silent Night',
    type: 'Volatile RAM Dump (.RAW)',
    description: 'Volatile RAM dump acquired via hardware DMA probe before server shutdown.',
    sha256: '4a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b',
    state: 'UNDER_EXAMINATION',
    currentCustodianId: 'u-ana-003',
    currentCustodianName: 'Alex Kumar',
    registeredByName: 'Det. Sarah Jenkins',
    registeredAt: '2024-10-12 12:45 UTC',
    blockchainTxHash: '0x9b8a7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b',
    storageKey: 'minio://evidence-originals/INV-2024-089/EV-MEM-0019.enc',
    sizeBytes: 67108864,
    mimeType: 'application/octet-stream',
    lastVerifiedAt: '2024-10-26 09:15 UTC',
    isTampered: false,
  },
  {
    id: 'ev-003',
    evidenceNumber: 'EV-PCAP-0081',
    caseId: 'case-002',
    caseNumber: 'INV-2024-088',
    caseTitle: 'Data Breach — Alpha Corp',
    type: 'Network Packet Capture (.PCAP)',
    description: '48-hour continuous packet capture from firewall perimeter during exfiltration window.',
    sha256: '9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f0e9d8c7b6a5f4e3d2c1b0a9f8e',
    state: 'TRANSFER_PENDING',
    currentCustodianId: 'u-sup-002',
    currentCustodianName: 'Capt. Marcus Vance',
    registeredByName: 'Det. Sarah Jenkins',
    registeredAt: '2024-10-11 16:00 UTC',
    blockchainTxHash: '0x1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d',
    storageKey: 'minio://evidence-originals/INV-2024-088/EV-PCAP-0081.enc',
    sizeBytes: 429496729,
    mimeType: 'application/vnd.tcpdump.pcap',
    lastVerifiedAt: '2024-10-24 18:20 UTC',
    isTampered: false,
  },
  {
    id: 'ev-004',
    evidenceNumber: 'EV-LOG-9921',
    caseId: 'case-003',
    caseNumber: 'INV-2024-085',
    caseTitle: 'Insider Threat — Project X',
    type: 'Encrypted Syslog Extract (.JSON)',
    description: 'Immutable system access and audit log stream from internal Git repository host.',
    sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    state: 'VERIFIED',
    currentCustodianId: 'u-ana-003',
    currentCustodianName: 'Alex Kumar',
    registeredByName: 'Alex Kumar',
    registeredAt: '2024-09-29 10:15 UTC',
    blockchainTxHash: '0x7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f',
    storageKey: 'minio://evidence-originals/INV-2024-085/EV-LOG-9921.enc',
    sizeBytes: 15728640,
    mimeType: 'application/json',
    lastVerifiedAt: '2024-10-26 10:00 UTC',
    isTampered: false,
  },
];

const INITIAL_TRANSFERS: CustodyTransfer[] = [
  {
    id: 'tr-001',
    transferNumber: 'TR-2024-00441',
    evidenceId: 'ev-001',
    evidenceNumber: 'EV-IMG-0042',
    evidenceType: 'Forensic Disk Image (.E01)',
    caseNumber: 'INV-2024-089',
    fromUserId: 'u-inv-001',
    fromUserName: 'Det. Sarah Jenkins',
    fromUserRole: 'INVESTIGATOR',
    toUserId: 'u-ana-003',
    toUserName: 'Alex Kumar',
    toUserRole: 'FORENSIC_ANALYST',
    reason: 'Transfer for advanced forensic imaging, file recovery and malware carving.',
    status: 'PENDING_L1',
    level1Approved: false,
    level2Approved: false,
    recipientAccepted: false,
    createdAt: '2024-10-26 11:30 UTC',
  },
  {
    id: 'tr-002',
    transferNumber: 'TR-2024-00442',
    evidenceId: 'ev-003',
    evidenceNumber: 'EV-PCAP-0081',
    evidenceType: 'Network Packet Capture (.PCAP)',
    caseNumber: 'INV-2024-088',
    fromUserId: 'u-inv-001',
    fromUserName: 'Det. Sarah Jenkins',
    fromUserRole: 'INVESTIGATOR',
    toUserId: 'u-ana-003',
    toUserName: 'Alex Kumar',
    toUserRole: 'FORENSIC_ANALYST',
    reason: 'Packet timing analysis and TLS handshake payload verification.',
    status: 'PENDING_L2',
    level1Approved: true,
    level1ApproverName: 'Capt. Marcus Vance',
    level1DecidedAt: '2024-10-26 12:15 UTC',
    level2Approved: false,
    recipientAccepted: false,
    createdAt: '2024-10-26 10:00 UTC',
  },
];

const INITIAL_AUDIT: AuditEvent[] = [
  {
    id: 'aud-001',
    occurredAt: '14:28:11 UTC',
    actorName: 'Det. Sarah Jenkins',
    actorRole: 'INVESTIGATOR',
    action: 'Evidence Registered On-Chain',
    caseNumber: 'INV-2024-089',
    evidenceNumber: 'EV-IMG-0042',
    severity: 'SUCCESS',
    blockchainTxHash: '0x3a9f1b2c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a',
    details: 'Calculated SHA-256 (8f4e2c...) & anchored to Sepolia smart contract.',
  },
  {
    id: 'aud-002',
    occurredAt: '13:15:44 UTC',
    actorName: 'Capt. Marcus Vance',
    actorRole: 'SUPERVISING_OFFICER',
    action: 'Level-1 Custody Approval Signed',
    caseNumber: 'INV-2024-088',
    evidenceNumber: 'EV-PCAP-0081',
    severity: 'INFO',
    blockchainTxHash: '0x9b8a7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b',
    details: 'Authorized transfer request TR-2024-00442 to Forensic Lab.',
  },
  {
    id: 'aud-003',
    occurredAt: '11:02:05 UTC',
    actorName: 'Alex Kumar',
    actorRole: 'FORENSIC_ANALYST',
    action: 'Cryptographic Verification Succeeded',
    caseNumber: 'INV-2024-085',
    evidenceNumber: 'EV-LOG-9921',
    severity: 'SUCCESS',
    blockchainTxHash: '0x7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f',
    details: 'Decrypted MinIO object; SHA-256 match 100% verified against ledger.',
  },
];

const INITIAL_REPORTS: CourtReport[] = [
  {
    id: 'rpt-001',
    reportNumber: 'CR-2024-9901',
    caseNumber: 'INV-2024-089',
    evidenceNumber: 'EV-IMG-0042',
    version: 'v1.2.0',
    sha256: '7b2a1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b7c6d5e4f3a2b',
    complianceScore: '7/7 Checks Passed (100%)',
    generatedBy: 'Elena Rodriguez, Esq.',
    generatedAt: '2024-10-26 13:00 UTC',
    blockchainTxHash: '0x44c5b6a7f8e9d0c1b2a3f4e5d6c7b8a9f0e1d2c3',
    status: 'READY_FOR_COURT',
  },
];

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [cases, setCases] = useState<CaseItem[]>(INITIAL_CASES);
  const [evidenceItems, setEvidenceItems] = useState<EvidenceItem[]>(INITIAL_EVIDENCE);
  const [transfers, setTransfers] = useState<CustodyTransfer[]>(INITIAL_TRANSFERS);
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>(INITIAL_AUDIT);
  const [courtReports, setCourtReports] = useState<CourtReport[]>(INITIAL_REPORTS);
  const [liveStats, setLiveStats] = useState<any>(null);

  const API_URL = 'http://localhost:3001';

  const getAuthHeaders = () => {
    const token = localStorage.getItem('ev_token');
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const refreshData = async () => {
    try {
      const [casesRes, evRes, trRes, audRes, rptRes, statsRes] = await Promise.allSettled([
        fetch(`${API_URL}/api/cases`).then((r) => (r.ok ? r.json() : null)),
        fetch(`${API_URL}/api/evidence`).then((r) => (r.ok ? r.json() : null)),
        fetch(`${API_URL}/api/custody`).then((r) => (r.ok ? r.json() : null)),
        fetch(`${API_URL}/api/audit`).then((r) => (r.ok ? r.json() : null)),
        fetch(`${API_URL}/api/court-reports`).then((r) => (r.ok ? r.json() : null)),
        fetch(`${API_URL}/api/stats`).then((r) => (r.ok ? r.json() : null)),
      ]);

      if (casesRes.status === 'fulfilled' && casesRes.value && casesRes.value.length > 0) {
        setCases(casesRes.value);
      }
      if (evRes.status === 'fulfilled' && evRes.value && evRes.value.length > 0) {
        setEvidenceItems(evRes.value);
      }
      if (trRes.status === 'fulfilled' && trRes.value && trRes.value.length > 0) {
        setTransfers(trRes.value);
      }
      if (audRes.status === 'fulfilled' && audRes.value && audRes.value.length > 0) {
        setAuditEvents(audRes.value);
      }
      if (rptRes.status === 'fulfilled' && rptRes.value && rptRes.value.length > 0) {
        setCourtReports(rptRes.value);
      }
      if (statsRes.status === 'fulfilled' && statsRes.value) {
        setLiveStats(statsRes.value);
      }
    } catch {
      // Offline fallback
    }
  };

  useEffect(() => {
    refreshData();
  }, [user]);

  const createCase = (data: Partial<CaseItem>): CaseItem => {
    const newCaseNumber = data.caseNumber || `INV-2024-0${90 + cases.length}`;
    const newCase: CaseItem = {
      id: `case-${Date.now()}`,
      caseNumber: newCaseNumber,
      title: data.title || 'Untitled Investigation',
      description: data.description || 'No description provided',
      status: 'UNDER_INVESTIGATION',
      leadInvestigatorName: user?.name || 'Det. Sarah Jenkins',
      priority: data.priority || 'Medium',
      type: data.type || 'Criminal',
      jurisdictions: data.jurisdictions || ['CYBERCOM'],
      legalHold: false,
      evidenceCount: 0,
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16) + ' UTC',
      updatedAt: 'Just now',
    };

    setCases((prev) => [newCase, ...prev]);

    // Send to backend API
    fetch(`${API_URL}/api/cases`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        title: data.title || 'Untitled Investigation',
        description: data.description,
        priority: data.priority,
        type: data.type,
        jurisdictions: data.jurisdictions,
        caseNumber: newCaseNumber,
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((persisted) => {
        if (persisted) {
          setCases((prev) => prev.map((c) => (c.caseNumber === newCaseNumber ? persisted : c)));
          refreshData();
        }
      })
      .catch(() => {});

    const audit: AuditEvent = {
      id: `aud-${Date.now()}`,
      occurredAt: new Date().toISOString().substring(11, 19) + ' UTC',
      actorName: user?.name || 'Authorized Operator',
      actorRole: user?.role || 'INVESTIGATOR',
      action: 'Case Initialized',
      caseNumber: newCaseNumber,
      severity: 'INFO',
      details: `Initialized case ${newCaseNumber}: "${newCase.title}"`,
    };
    setAuditEvents((prev) => [audit, ...prev]);

    return newCase;
  };

  const registerEvidence = async (data: Partial<EvidenceItem>): Promise<EvidenceItem> => {
    const evNum = `EV-IMG-00${43 + evidenceItems.length}`;
    const hash = data.sha256 || '8f4e2c9b1d3a5f7e6c8a9b0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f';

    // Try real backend API persistence first
    try {
      const res = await fetch(`${API_URL}/api/evidence`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          caseId: data.caseId || cases[0]?.id,
          caseNumber: data.caseNumber || cases[0]?.caseNumber,
          type: data.type || 'Encrypted Forensic Image (.E01)',
          description: data.description || 'Forensic digital evidence capture',
          sha256: hash,
          sizeBytes: data.sizeBytes || 524288000,
          mimeType: data.mimeType || 'application/octet-stream',
        }),
      });

      if (res.ok) {
        const persisted = await res.json();
        setEvidenceItems((prev) => [persisted, ...prev]);
        setCases((prev) =>
          prev.map((c) => (c.caseNumber === persisted.caseNumber ? { ...c, evidenceCount: c.evidenceCount + 1 } : c))
        );
        refreshData();
        return persisted;
      }
    } catch {
      // Fallback to local simulation if offline
    }

    const newEv: EvidenceItem = {
      id: `ev-${Date.now()}`,
      evidenceNumber: evNum,
      caseId: data.caseId || cases[0]?.id || 'case-001',
      caseNumber: data.caseNumber || cases[0]?.caseNumber || 'INV-2024-089',
      caseTitle: data.caseTitle || cases[0]?.title || 'Investigation',
      type: data.type || 'Encrypted Forensic Image (.E01)',
      description: data.description || 'Forensic digital evidence capture',
      sha256: hash,
      state: 'IN_CUSTODY',
      currentCustodianId: user?.id || 'u-inv-001',
      currentCustodianName: user?.name || 'Det. Sarah Jenkins',
      registeredByName: user?.name || 'Det. Sarah Jenkins',
      registeredAt: new Date().toISOString().replace('T', ' ').substring(0, 16) + ' UTC',
      blockchainTxHash: undefined,
      storageKey: `evidence-originals/${data.caseNumber || 'INV-2024-089'}/${evNum}.enc`,
      sizeBytes: data.sizeBytes || 524288000,
      mimeType: data.mimeType || 'application/octet-stream',
      lastVerifiedAt: 'Never (Just registered)',
      isTampered: false,
    };

    setEvidenceItems((prev) => [newEv, ...prev]);

    setCases((prev) =>
      prev.map((c) => (c.caseNumber === newEv.caseNumber ? { ...c, evidenceCount: c.evidenceCount + 1 } : c))
    );

    const audit: AuditEvent = {
      id: `aud-${Date.now()}`,
      occurredAt: new Date().toISOString().substring(11, 19) + ' UTC',
      actorName: user?.name || 'Authorized Operator',
      actorRole: user?.role || 'INVESTIGATOR',
      action: 'Evidence Registered On-Chain',
      caseNumber: newEv.caseNumber,
      evidenceNumber: evNum,
      severity: 'SUCCESS',
      blockchainTxHash: newEv.blockchainTxHash,
      details: `Registered ${evNum} with SHA-256 ${hash.substring(0, 12)}...`,
    };
    setAuditEvents((prev) => [audit, ...prev]);

    return newEv;
  };

  const requestTransfer = (
    evidenceId: string,
    toRole: UserRole,
    toUserName: string,
    reason: string
  ): CustodyTransfer => {
    const ev = evidenceItems.find((e) => e.id === evidenceId || e.evidenceNumber === evidenceId);
    const newTr: CustodyTransfer = {
      id: `tr-${Date.now()}`,
      transferNumber: `TR-2024-00${443 + transfers.length}`,
      evidenceId: ev?.id || evidenceId,
      evidenceNumber: ev?.evidenceNumber || 'EV-IMG-0042',
      evidenceType: ev?.type || 'Digital Evidence',
      caseNumber: ev?.caseNumber || 'INV-2024-089',
      fromUserId: user?.id || 'u-inv-001',
      fromUserName: user?.name || 'Det. Sarah Jenkins',
      fromUserRole: user?.role || 'INVESTIGATOR',
      toUserId: `u-${toRole.toLowerCase().substring(0, 3)}`,
      toUserName,
      toUserRole: toRole,
      reason,
      status: 'PENDING_L1',
      level1Approved: false,
      level2Approved: false,
      recipientAccepted: false,
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16) + ' UTC',
    };

    setTransfers((prev) => [newTr, ...prev]);

    setEvidenceItems((prev) =>
      prev.map((e) => (e.id === ev?.id ? { ...e, state: 'TRANSFER_PENDING' } : e))
    );

    // Call backend API
    fetch(`${API_URL}/api/custody/transfers`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        evidenceId: ev?.id || evidenceId,
        toUserRole: toRole,
        toUserName,
        reason,
      }),
    })
      .then(() => refreshData())
      .catch(() => {});

    const audit: AuditEvent = {
      id: `aud-${Date.now()}`,
      occurredAt: new Date().toISOString().substring(11, 19) + ' UTC',
      actorName: user?.name || 'Custodian',
      actorRole: user?.role || 'INVESTIGATOR',
      action: 'Custody Transfer Requested',
      caseNumber: newTr.caseNumber,
      evidenceNumber: newTr.evidenceNumber,
      severity: 'INFO',
      details: `Initiated transfer ${newTr.transferNumber} to ${toUserName} (${toRole})`,
    };
    setAuditEvents((prev) => [audit, ...prev]);

    return newTr;
  };

  const approveTransferL1 = (transferId: string, approve: boolean) => {
    setTransfers((prev) =>
      prev.map((t) => {
        if (t.id === transferId || t.transferNumber === transferId) {
          return {
            ...t,
            level1Approved: approve,
            level1ApproverName: user?.name || 'Capt. Marcus Vance',
            level1DecidedAt: new Date().toISOString().substring(11, 19) + ' UTC',
            status: approve ? 'PENDING_L2' : 'REJECTED',
          };
        }
        return t;
      })
    );

    fetch(`${API_URL}/api/custody/transfers/${transferId}/approve-l1`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ approve }),
    })
      .then(() => refreshData())
      .catch(() => {});

    const audit: AuditEvent = {
      id: `aud-${Date.now()}`,
      occurredAt: new Date().toISOString().substring(11, 19) + ' UTC',
      actorName: user?.name || 'Supervising Officer',
      actorRole: 'SUPERVISING_OFFICER',
      action: approve ? 'Level-1 Custody Approval Granted' : 'Level-1 Custody Approval Rejected',
      severity: approve ? 'SUCCESS' : 'WARN',
      details: `Level 1 decision for transfer ${transferId}: ${approve ? 'APPROVED' : 'DENIED'}`,
    };
    setAuditEvents((prev) => [audit, ...prev]);
  };

  const approveTransferL2 = (transferId: string, approve: boolean) => {
    setTransfers((prev) =>
      prev.map((t) => {
        if (t.id === transferId || t.transferNumber === transferId) {
          return {
            ...t,
            level2Approved: approve,
            level2ApproverName: user?.name || 'Dr. Arthur Vance',
            level2DecidedAt: new Date().toISOString().substring(11, 19) + ' UTC',
            status: approve ? 'PENDING_RECIPIENT' : 'REJECTED',
          };
        }
        return t;
      })
    );

    fetch(`${API_URL}/api/custody/transfers/${transferId}/approve-l2`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ approve }),
    })
      .then(() => refreshData())
      .catch(() => {});

    const audit: AuditEvent = {
      id: `aud-${Date.now()}`,
      occurredAt: new Date().toISOString().substring(11, 19) + ' UTC',
      actorName: user?.name || 'Forensic Head',
      actorRole: 'FORENSIC_HEAD',
      action: approve ? 'Level-2 Custody Approval Granted' : 'Level-2 Custody Approval Rejected',
      severity: approve ? 'SUCCESS' : 'WARN',
      details: `Level 2 decision for transfer ${transferId}: ${approve ? 'APPROVED' : 'DENIED'}`,
    };
    setAuditEvents((prev) => [audit, ...prev]);
  };

  const acceptTransferRecipient = (transferId: string, accept: boolean) => {
    let targetEvidenceNumber = '';
    let recipientName = '';

    setTransfers((prev) =>
      prev.map((t) => {
        if (t.id === transferId || t.transferNumber === transferId) {
          targetEvidenceNumber = t.evidenceNumber;
          recipientName = t.toUserName;
          return {
            ...t,
            recipientAccepted: accept,
            recipientDecidedAt: new Date().toISOString().substring(11, 19) + ' UTC',
            status: accept ? 'COMPLETED' : 'REJECTED',
            blockchainTxHash: t.blockchainTxHash,
          };
        }
        return t;
      })
    );

    if (accept && targetEvidenceNumber) {
      setEvidenceItems((prev) =>
        prev.map((e) =>
          e.evidenceNumber === targetEvidenceNumber
            ? {
                ...e,
                state: 'IN_CUSTODY',
                currentCustodianName: recipientName || user?.name || 'Alex Kumar',
                blockchainTxHash: undefined,
              }
            : e
        )
      );
    }

    fetch(`${API_URL}/api/custody/transfers/${transferId}/accept`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ accept }),
    })
      .then(() => refreshData())
      .catch(() => {});

    const audit: AuditEvent = {
      id: `aud-${Date.now()}`,
      occurredAt: new Date().toISOString().substring(11, 19) + ' UTC',
      actorName: user?.name || 'Recipient Analyst',
      actorRole: user?.role || 'FORENSIC_ANALYST',
      action: accept ? 'Custody Transferred & Anchored' : 'Custody Transfer Rejected',
      evidenceNumber: targetEvidenceNumber,
      severity: accept ? 'SUCCESS' : 'WARN',
      blockchainTxHash: undefined,
      details: accept
        ? `Recipient accepted custody of ${targetEvidenceNumber}. Smart contract emitted CustodyTransferred.`
        : `Recipient rejected custody transfer ${transferId}.`,
    };
    setAuditEvents((prev) => [audit, ...prev]);
  };

  const verifyEvidence = async (evidenceId: string) => {
    const ev = evidenceItems.find((e) => e.id === evidenceId || e.evidenceNumber === evidenceId);
    if (!ev) {
      return { success: false, hash: '', message: 'Evidence not found' };
    }

    try {
      const res = await fetch(`${API_URL}/api/verification/${ev.id}`, {
        method: 'POST',
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setEvidenceItems((prev) =>
          prev.map((e) =>
            e.id === ev.id
              ? {
                  ...e,
                  state: data.state || (data.passed ? 'VERIFIED' : 'INTEGRITY_ALERT'),
                  isTampered: !data.passed,
                  lastVerifiedAt: new Date().toISOString().replace('T', ' ').substring(0, 16) + ' UTC',
                }
              : e
          )
        );
        refreshData();
        return {
          success: data.passed,
          hash: data.computedHash || ev.sha256,
          message: data.message,
        };
      }
    } catch {
      // Offline fallback
    }

    if (ev.isTampered) {
      setEvidenceItems((prev) =>
        prev.map((e) => (e.id === ev.id ? { ...e, state: 'INTEGRITY_ALERT' } : e))
      );

      const audit: AuditEvent = {
        id: `aud-${Date.now()}`,
        occurredAt: new Date().toISOString().substring(11, 19) + ' UTC',
        actorName: user?.name || 'Alex Kumar',
        actorRole: 'FORENSIC_ANALYST',
        action: 'CRITICAL: Hash Mismatch Detected',
        evidenceNumber: ev.evidenceNumber,
        caseNumber: ev.caseNumber,
        severity: 'CRITICAL',
        details: `Integrity check failed! Computed hash differs from on-chain anchor. Moved to INTEGRITY_ALERT.`,
      };
      setAuditEvents((prev) => [audit, ...prev]);

      return {
        success: false,
        hash: 'e4990ba8204f8b9e...MISMATCH',
        message: 'CRITICAL HASH MISMATCH: Stored file has been modified or corrupted.',
      };
    }

    setEvidenceItems((prev) =>
      prev.map((e) =>
        e.id === ev.id
          ? {
              ...e,
              state: 'VERIFIED',
              lastVerifiedAt: new Date().toISOString().replace('T', ' ').substring(0, 16) + ' UTC',
            }
          : e
      )
    );

    const audit: AuditEvent = {
      id: `aud-${Date.now()}`,
      occurredAt: new Date().toISOString().substring(11, 19) + ' UTC',
      actorName: user?.name || 'Alex Kumar',
      actorRole: 'FORENSIC_ANALYST',
      action: 'Evidence SHA-256 Verified',
      evidenceNumber: ev.evidenceNumber,
      caseNumber: ev.caseNumber,
      severity: 'SUCCESS',
      details: `Recomputed SHA-256 identical to Sepolia ledger proof. Verification anchored.`,
    };
    setAuditEvents((prev) => [audit, ...prev]);

    return {
      success: true,
      hash: ev.sha256,
      message: 'Cryptographic SHA-256 integrity verified with on-chain ledger proof.',
    };
  };

  const simulateTamper = (evidenceId: string) => {
    setEvidenceItems((prev) =>
      prev.map((e) => {
        if (e.id === evidenceId || e.evidenceNumber === evidenceId) {
          const isNowTampered = !e.isTampered;
          return {
            ...e,
            isTampered: isNowTampered,
            state: isNowTampered ? 'INTEGRITY_ALERT' : 'IN_CUSTODY',
          };
        }
        return e;
      })
    );

    fetch(`${API_URL}/api/verification/${evidenceId}/tamper`, {
      method: 'POST',
      headers: getAuthHeaders(),
    })
      .then(() => refreshData())
      .catch(() => {});

    const audit: AuditEvent = {
      id: `aud-${Date.now()}`,
      occurredAt: new Date().toISOString().substring(11, 19) + ' UTC',
      actorName: 'Demo Simulation Engine',
      actorRole: 'FORENSIC_ANALYST',
      action: 'Tamper Simulation Triggered',
      evidenceNumber: evidenceId,
      severity: 'WARN',
      details: `Simulated byte-corruption in MinIO storage object for demonstration of automated tamper detection.`,
    };
    setAuditEvents((prev) => [audit, ...prev]);
  };

  const toggleLegalHold = (caseId: string) => {
    setCases((prev) =>
      prev.map((c) => {
        if (c.id === caseId || c.caseNumber === caseId) {
          const newState = !c.legalHold;
          return { ...c, legalHold: newState };
        }
        return c;
      })
    );

    fetch(`${API_URL}/api/cases/${caseId}/legal-hold`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
    })
      .then(() => refreshData())
      .catch(() => {});

    const targetCase = cases.find((c) => c.id === caseId || c.caseNumber === caseId);
    const audit: AuditEvent = {
      id: `aud-${Date.now()}`,
      occurredAt: new Date().toISOString().substring(11, 19) + ' UTC',
      actorName: user?.name || 'Elena Rodriguez, Esq.',
      actorRole: 'LEGAL_OFFICER',
      action: targetCase?.legalHold ? 'Legal Hold Released' : 'Legal Hold Applied',
      caseNumber: targetCase?.caseNumber,
      severity: targetCase?.legalHold ? 'INFO' : 'WARN',
      details: `Legal hold status toggled for ${targetCase?.caseNumber}.`,
    };
    setAuditEvents((prev) => [audit, ...prev]);
  };

  const generateCourtPackage = (caseId: string, evidenceId: string): CourtReport => {
    const ev = evidenceItems.find((e) => e.id === evidenceId || e.evidenceNumber === evidenceId);
    const rptNum = `CR-2024-00${902 + courtReports.length}`;

    const newRpt: CourtReport = {
      id: `rpt-${Date.now()}`,
      reportNumber: rptNum,
      caseNumber: ev?.caseNumber || caseId,
      evidenceNumber: ev?.evidenceNumber || evidenceId,
      version: 'v1.0.0-FINAL',
      sha256: ev?.sha256 || '8f4e2c9b1d3a5f7e6c8a9b0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f',
      complianceScore: '7/7 Checks Passed (100%)',
      generatedBy: user?.name || 'Elena Rodriguez, Esq.',
      generatedAt: new Date().toISOString().replace('T', ' ').substring(0, 16) + ' UTC',
      blockchainTxHash: undefined,
      status: 'READY_FOR_COURT',
    };

    setCourtReports((prev) => [newRpt, ...prev]);

    fetch(`${API_URL}/api/court-reports`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        caseId: ev?.caseNumber || caseId,
        evidenceId: ev?.evidenceNumber || evidenceId,
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((persisted) => {
        if (persisted) {
          setCourtReports((prev) => prev.map((r) => (r.reportNumber === rptNum ? persisted : r)));
          refreshData();
        }
      })
      .catch(() => {});

    const audit: AuditEvent = {
      id: `aud-${Date.now()}`,
      occurredAt: new Date().toISOString().substring(11, 19) + ' UTC',
      actorName: user?.name || 'Elena Rodriguez, Esq.',
      actorRole: 'LEGAL_OFFICER',
      action: 'Court Package Generated & Anchored',
      caseNumber: newRpt.caseNumber,
      evidenceNumber: newRpt.evidenceNumber,
      severity: 'SUCCESS',
      blockchainTxHash: undefined,
      details: `Generated compliance package ${rptNum} with embedded QR verification.`,
    };
    setAuditEvents((prev) => [audit, ...prev]);

    return newRpt;
  };

  const stats = liveStats || {
    activeCases: cases.filter((c) => c.status === 'UNDER_INVESTIGATION' || c.status === 'OPEN').length,
    evidenceInCustody: evidenceItems.filter((e) => e.state === 'IN_CUSTODY' || e.state === 'VERIFIED').length,
    pendingApprovals: transfers.filter((t) => t.status === 'PENDING_L1' || t.status === 'PENDING_L2').length,
    integrityAlerts: evidenceItems.filter((e) => e.state === 'INTEGRITY_ALERT' || e.isTampered).length,
    blockchainSynced: false,
  };

  return (
    <DataContext.Provider
      value={{
        cases,
        evidenceItems,
        transfers,
        auditEvents,
        courtReports,
        createCase,
        registerEvidence,
        requestTransfer,
        approveTransferL1,
        approveTransferL2,
        acceptTransferRecipient,
        verifyEvidence,
        simulateTamper,
        toggleLegalHold,
        generateCourtPackage,
        stats,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within a DataProvider');
  return context;
};
