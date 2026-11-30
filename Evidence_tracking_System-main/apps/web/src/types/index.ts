export type UserRole =
  | 'INVESTIGATOR'
  | 'SUPERVISING_OFFICER'
  | 'FORENSIC_ANALYST'
  | 'FORENSIC_HEAD'
  | 'LEGAL_OFFICER'
  | 'COURT_OFFICIAL';

export interface RoleConfig {
  id: UserRole;
  label: string;
  badge: string;
  description: string;
  defaultRoute: string;
  demoEmail: string;
  defaultName: string;
}

export const ROLE_CONFIGS: Record<UserRole, RoleConfig> = {
  INVESTIGATOR: {
    id: 'INVESTIGATOR',
    label: 'Investigator',
    badge: 'LEAD INVESTIGATOR',
    description: 'Case initialization, evidence seizure, registration & initial custody',
    defaultRoute: '/dashboard',
    demoEmail: 'investigator@evidencevault.sys',
    defaultName: 'Det. Sarah Jenkins',
  },
  SUPERVISING_OFFICER: {
    id: 'SUPERVISING_OFFICER',
    label: 'Supervising Officer',
    badge: 'SUPERVISOR L1',
    description: 'Case oversight & Level-1 chain-of-custody transfer authorization',
    defaultRoute: '/dashboard',
    demoEmail: 'supervisor@evidencevault.sys',
    defaultName: 'Capt. Marcus Vance',
  },
  FORENSIC_ANALYST: {
    id: 'FORENSIC_ANALYST',
    label: 'Forensic Analyst',
    badge: 'FORENSIC ANALYST',
    description: 'Cryptographic SHA-256 integrity verification, lab examination & reports',
    defaultRoute: '/dashboard',
    demoEmail: 'analyst@evidencevault.sys',
    defaultName: 'Alex Kumar',
  },
  FORENSIC_HEAD: {
    id: 'FORENSIC_HEAD',
    label: 'Forensic Head',
    badge: 'FORENSIC HEAD L2',
    description: 'Level-2 custody approvals, lab command oversight, sealing & integrity alerts',
    defaultRoute: '/dashboard',
    demoEmail: 'head@evidencevault.sys',
    defaultName: 'Dr. Arthur Vance',
  },
  LEGAL_OFFICER: {
    id: 'LEGAL_OFFICER',
    label: 'Legal Officer',
    badge: 'LEGAL COUNSEL',
    description: 'Court-readiness assessment, compliance checklists & legal hold control',
    defaultRoute: '/dashboard',
    demoEmail: 'legal@evidencevault.sys',
    defaultName: 'Elena Rodriguez, Esq.',
  },
  COURT_OFFICIAL: {
    id: 'COURT_OFFICIAL',
    label: 'Court Official / Judge',
    badge: 'JUDICIAL VERIFIER',
    description: 'Public on-chain cryptographic verification & court evidentiary review',
    defaultRoute: '/dashboard',
    demoEmail: 'judge@evidencevault.sys',
    defaultName: 'Hon. Judge Evelyn Carter',
  },
};

export type CaseStatus =
  | 'OPEN'
  | 'UNDER_INVESTIGATION'
  | 'UNDER_LEGAL_REVIEW'
  | 'SUBMITTED_TO_COURT'
  | 'CLOSED'
  | 'ARCHIVED';

export type EvidenceState =
  | 'DRAFT'
  | 'REGISTERED'
  | 'IN_CUSTODY'
  | 'TRANSFER_PENDING'
  | 'UNDER_EXAMINATION'
  | 'VERIFIED'
  | 'COURT_REVIEW'
  | 'COURT_SUBMITTED'
  | 'SEALED'
  | 'ARCHIVED'
  | 'INTEGRITY_ALERT'
  | 'ACCESS_SUSPENDED'
  | 'LEGAL_HOLD';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  walletAddress?: string;
  badgeNumber?: string;
  department?: string;
}

export interface CaseItem {
  id: string;
  caseNumber: string;
  title: string;
  description?: string;
  status: CaseStatus;
  leadInvestigatorName: string;
  leadInvestigatorId?: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  type: 'Criminal' | 'Civil' | 'Internal' | 'Cyber Incident';
  jurisdictions?: string[];
  legalHold: boolean;
  evidenceCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface EvidenceItem {
  id: string;
  evidenceNumber: string;
  caseId: string;
  caseNumber: string;
  caseTitle: string;
  type: string;
  description: string;
  sha256: string;
  state: EvidenceState;
  currentCustodianId: string;
  currentCustodianName: string;
  registeredByName: string;
  registeredAt: string;
  blockchainTxHash?: string;
  storageKey?: string;
  sizeBytes?: number;
  mimeType?: string;
  lastVerifiedAt?: string;
  isTampered?: boolean;
}

export interface CustodyTransfer {
  id: string;
  transferNumber: string;
  evidenceId: string;
  evidenceNumber: string;
  evidenceType: string;
  caseNumber: string;
  fromUserId: string;
  fromUserName: string;
  fromUserRole: UserRole;
  toUserId: string;
  toUserName: string;
  toUserRole: UserRole;
  reason: string;
  status: 'PENDING_L1' | 'PENDING_L2' | 'PENDING_RECIPIENT' | 'COMPLETED' | 'REJECTED';
  level1Approved: boolean;
  level1ApproverName?: string;
  level1DecidedAt?: string;
  level2Approved: boolean;
  level2ApproverName?: string;
  level2DecidedAt?: string;
  recipientAccepted: boolean;
  recipientDecidedAt?: string;
  blockchainTxHash?: string;
  createdAt: string;
}

export interface AuditEvent {
  id: string;
  occurredAt: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  caseNumber?: string;
  evidenceNumber?: string;
  severity: 'INFO' | 'WARN' | 'CRITICAL' | 'SUCCESS';
  blockchainTxHash?: string;
  details: string;
}

export interface CourtReport {
  id: string;
  reportNumber: string;
  caseNumber: string;
  evidenceNumber: string;
  version: string;
  sha256: string;
  complianceScore: string;
  generatedBy: string;
  generatedAt: string;
  blockchainTxHash?: string;
  status: 'DRAFT' | 'READY_FOR_COURT' | 'ANCHORED';
}

export interface WalletState {
  isConnected: boolean;
  address: string | null;
  chainId: string | null;
  networkName: string | null;
  isConnecting: boolean;
  error: string | null;
}
