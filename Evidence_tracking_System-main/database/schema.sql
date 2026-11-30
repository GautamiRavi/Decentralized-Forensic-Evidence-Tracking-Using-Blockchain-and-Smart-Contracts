CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- CREATE TYPE case_status AS ENUM ('OPEN', 'UNDER_INVESTIGATION', 'UNDER_LEGAL_REVIEW', 'SUBMITTED_TO_COURT', 'CLOSED', 'ARCHIVED');
-- CREATE TYPE evidence_state AS ENUM ('DRAFT', 'REGISTERED', 'IN_CUSTODY', 'TRANSFER_PENDING', 'UNDER_EXAMINATION', 'VERIFIED', 'COURT_REVIEW', 'COURT_SUBMITTED', 'SEALED', 'ARCHIVED', 'INTEGRITY_ALERT', 'ACCESS_SUSPENDED', 'LEGAL_HOLD', 'DISPOSAL_PENDING', 'DISPOSED');
-- CREATE TYPE approval_decision AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

DO $$ BEGIN
    CREATE TYPE case_status AS ENUM (
        'OPEN', 'UNDER_INVESTIGATION', 'UNDER_LEGAL_REVIEW',
        'SUBMITTED_TO_COURT', 'CLOSED', 'ARCHIVED'
    );
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    CREATE TYPE evidence_state AS ENUM (
        'DRAFT', 'REGISTERED', 'IN_CUSTODY', 'TRANSFER_PENDING',
        'UNDER_EXAMINATION', 'VERIFIED', 'COURT_REVIEW',
        'COURT_SUBMITTED', 'SEALED', 'ARCHIVED', 'INTEGRITY_ALERT',
        'ACCESS_SUSPENDED', 'LEGAL_HOLD', 'DISPOSAL_PENDING', 'DISPOSED'
    );
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    CREATE TYPE approval_decision AS ENUM (
        'PENDING', 'APPROVED', 'REJECTED'
    );
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;


-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  wallet_address TEXT UNIQUE,
  badge_number TEXT,
  department TEXT,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Roles & User Roles
CREATE TABLE IF NOT EXISTS roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT
);

CREATE TABLE IF NOT EXISTS user_roles (
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  role_id UUID REFERENCES roles(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, role_id)
);

-- 3. Retention Policies
CREATE TABLE IF NOT EXISTS retention_policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  closed_case_retention_days INTEGER NOT NULL DEFAULT 2555,
  archive_after_days INTEGER NOT NULL DEFAULT 180,
  disposal_rule TEXT
);

-- 4. Cases
CREATE TABLE IF NOT EXISTS cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_number TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT,
  status case_status NOT NULL DEFAULT 'UNDER_INVESTIGATION',
  priority TEXT NOT NULL DEFAULT 'High',
  type TEXT NOT NULL DEFAULT 'Cyber Incident',
  jurisdictions TEXT[] NOT NULL DEFAULT '{"US-CYBERCOM"}',
  assigned_investigator_id UUID REFERENCES users(id),
  retention_policy_id UUID REFERENCES retention_policies(id),
  legal_hold BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  closed_at TIMESTAMPTZ
);

-- 5. Evidence Items
CREATE TABLE IF NOT EXISTS evidence_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  parent_evidence_id UUID REFERENCES evidence_items(id),
  evidence_number TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL,
  description TEXT NOT NULL,
  sha256 CHAR(64) NOT NULL,
  state evidence_state NOT NULL DEFAULT 'IN_CUSTODY',
  current_custodian_id UUID REFERENCES users(id),
  registered_by_id UUID REFERENCES users(id),
  blockchain_tx_hash TEXT,
  is_tampered BOOLEAN NOT NULL DEFAULT FALSE,
  last_verified_at TIMESTAMPTZ,
  registered_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Evidence Files (Storage Metadata)
CREATE TABLE IF NOT EXISTS evidence_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  evidence_id UUID NOT NULL UNIQUE REFERENCES evidence_items(id) ON DELETE CASCADE,
  encrypted_storage_key TEXT NOT NULL,
  encryption_key_reference TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes BIGINT NOT NULL
);

-- 7. Custody Transfers
CREATE TABLE IF NOT EXISTS custody_transfers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transfer_number TEXT NOT NULL UNIQUE,
  evidence_id UUID NOT NULL REFERENCES evidence_items(id) ON DELETE CASCADE,
  from_user_id UUID NOT NULL REFERENCES users(id),
  to_user_id UUID NOT NULL REFERENCES users(id),
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING_L1', -- PENDING_L1, PENDING_L2, PENDING_RECIPIENT, COMPLETED, REJECTED
  level1_approved BOOLEAN NOT NULL DEFAULT FALSE,
  level1_approver_id UUID REFERENCES users(id),
  level1_decided_at TIMESTAMPTZ,
  level2_approved BOOLEAN NOT NULL DEFAULT FALSE,
  level2_approver_id UUID REFERENCES users(id),
  level2_decided_at TIMESTAMPTZ,
  recipient_accepted BOOLEAN NOT NULL DEFAULT FALSE,
  recipient_decided_at TIMESTAMPTZ,
  blockchain_tx_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. Transfer Approvals Record
CREATE TABLE IF NOT EXISTS transfer_approvals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transfer_id UUID NOT NULL REFERENCES custody_transfers(id) ON DELETE CASCADE,
  level SMALLINT NOT NULL CHECK (level IN (1, 2)),
  approver_id UUID NOT NULL REFERENCES users(id),
  decision approval_decision NOT NULL DEFAULT 'PENDING',
  decided_at TIMESTAMPTZ,
  signature_tx_hash TEXT,
  UNIQUE(transfer_id, level)
);

-- 9. Integrity Checks
CREATE TABLE IF NOT EXISTS integrity_checks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  evidence_id UUID NOT NULL REFERENCES evidence_items(id) ON DELETE CASCADE,
  computed_hash CHAR(64) NOT NULL,
  expected_hash CHAR(64) NOT NULL,
  passed BOOLEAN NOT NULL,
  checked_by UUID REFERENCES users(id),
  checked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  blockchain_tx_hash TEXT
);

-- 10. Court Reports
CREATE TABLE IF NOT EXISTS court_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_number TEXT NOT NULL UNIQUE,
  case_id UUID NOT NULL REFERENCES cases(id),
  evidence_id UUID NOT NULL REFERENCES evidence_items(id),
  version TEXT NOT NULL DEFAULT 'v1.0.0',
  sha256 CHAR(64) NOT NULL,
  compliance_score TEXT NOT NULL DEFAULT '7/7 Checks Passed (100%)',
  status TEXT NOT NULL DEFAULT 'READY_FOR_COURT',
  generated_by UUID REFERENCES users(id),
  blockchain_tx_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 11. Audit Events
CREATE TABLE IF NOT EXISTS audit_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES users(id),
  case_id UUID REFERENCES cases(id),
  evidence_id UUID REFERENCES evidence_items(id),
  action TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'INFO',
  blockchain_tx_hash TEXT,
  details TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indices
CREATE INDEX IF NOT EXISTS evidence_items_case_id_idx ON evidence_items(case_id);
CREATE INDEX IF NOT EXISTS audit_events_evidence_id_idx ON audit_events(evidence_id);
CREATE INDEX IF NOT EXISTS custody_transfers_evidence_id_idx ON custody_transfers(evidence_id);

-- SEED DATA: Exactly the 6 Roles
INSERT INTO roles (name, description) VALUES
  ('INVESTIGATOR', 'Case initialization, evidence seizure, registration & initial custody'),
  ('SUPERVISING_OFFICER', 'Case oversight & Level-1 chain-of-custody transfer authorization'),
  ('FORENSIC_ANALYST', 'Cryptographic SHA-256 integrity verification, lab examination & reports'),
  ('FORENSIC_HEAD', 'Level-2 custody approvals, lab command oversight, sealing & integrity alerts'),
  ('LEGAL_OFFICER', 'Court-readiness assessment, compliance checklists & legal hold control'),
  ('COURT_OFFICIAL', 'Public on-chain cryptographic verification & court evidentiary review')
ON CONFLICT (name) DO NOTHING;

-- SEED DATA: Retention Policies
INSERT INTO retention_policies (name, closed_case_retention_days, archive_after_days, disposal_rule) VALUES
  ('Standard Cyber Incident Retention', 2555, 180, 'Supervisory + Legal Officer joint cryptographic sign-off required.'),
  ('Major Federal Felonies Policy', 10950, 90, 'Permanent Archival. Physical destruction requires judicial court order.'),
  ('Internal Compliance & IP Disputes', 1825, 60, 'Automatic cold storage migration upon case closure.')
ON CONFLICT DO NOTHING;

-- SEED DATA: 6 Pre-configured Role Users (Password: secure_passphrase_2024)
INSERT INTO users (name, email, password_hash, wallet_address, badge_number, department) VALUES
  ('Det. Sarah Jenkins', 'investigator@evidencevault.sys', '$2b$10$.w781m6Wfgh2APatcQyYku9ZzB6bMba6Qgg51pPhrs.KQbHkEvsAa', '0x71C200000000000000000000000000000000829A', 'FX-8941-INV', 'Cyber Forensics Division'),
  ('Capt. Marcus Vance', 'supervisor@evidencevault.sys', '$2b$10$.w781m6Wfgh2APatcQyYku9ZzB6bMba6Qgg51pPhrs.KQbHkEvsAa', '0x39B20000000000000000000000000000000014E2', 'SUP-4410-L1', 'Forensic Operations Command'),
  ('Alex Kumar', 'analyst@evidencevault.sys', '$2b$10$.w781m6Wfgh2APatcQyYku9ZzB6bMba6Qgg51pPhrs.KQbHkEvsAa', '0x88F20000000000000000000000000000000090BC', 'ANL-9022-FX', 'Digital Artifact Examination Lab'),
  ('Dr. Arthur Vance', 'head@evidencevault.sys', '$2b$10$.w781m6Wfgh2APatcQyYku9ZzB6bMba6Qgg51pPhrs.KQbHkEvsAa', '0x12D20000000000000000000000000000000078FA', 'DIR-0011-L2', 'Forensic Directorate'),
  ('Elena Rodriguez, Esq.', 'legal@evidencevault.sys', '$2b$10$.w781m6Wfgh2APatcQyYku9ZzB6bMba6Qgg51pPhrs.KQbHkEvsAa', '0x44C200000000000000000000000000000000B210', 'JUR-3319-LE', 'Evidentiary Compliance & Court Affairs'),
  ('Hon. Judge Evelyn Carter', 'judge@evidencevault.sys', '$2b$10$.w781m6Wfgh2APatcQyYku9ZzB6bMba6Qgg51pPhrs.KQbHkEvsAa', '0x99A20000000000000000000000000000000033FE', 'JUD-0001-CR', 'Federal District Judicial Terminal')
ON CONFLICT (email) DO NOTHING;

-- Map user_roles
INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id FROM users u, roles r
WHERE (u.email = 'investigator@evidencevault.sys' AND r.name = 'INVESTIGATOR')
   OR (u.email = 'supervisor@evidencevault.sys' AND r.name = 'SUPERVISING_OFFICER')
   OR (u.email = 'analyst@evidencevault.sys' AND r.name = 'FORENSIC_ANALYST')
   OR (u.email = 'head@evidencevault.sys' AND r.name = 'FORENSIC_HEAD')
   OR (u.email = 'legal@evidencevault.sys' AND r.name = 'LEGAL_OFFICER')
   OR (u.email = 'judge@evidencevault.sys' AND r.name = 'COURT_OFFICIAL')
ON CONFLICT DO NOTHING;

-- Seed Cases
INSERT INTO cases (case_number, title, description, status, priority, type, jurisdictions, assigned_investigator_id, legal_hold)
SELECT 
  'INV-2024-089',
  'Operation Silent Night — Server Seizure',
  'Investigation into unauthorized external data exfiltration targeting primary financial databases.',
  'UNDER_INVESTIGATION'::case_status,
  'Critical',
  'Cyber Incident',
  '{"US-CYBERCOM", "INTERPOL"}',
  u.id,
  FALSE
FROM users u WHERE u.email = 'investigator@evidencevault.sys'
ON CONFLICT (case_number) DO NOTHING;

INSERT INTO cases (case_number, title, description, status, priority, type, jurisdictions, assigned_investigator_id, legal_hold)
SELECT 
  'INV-2024-088',
  'Data Breach — Alpha Corporation',
  'Ransomware telemetry acquisition and raw memory dump analysis from cloud node cluster.',
  'UNDER_INVESTIGATION'::case_status,
  'High',
  'Criminal',
  '{"FINCEN", "DOJ-CYBER"}',
  u.id,
  TRUE
FROM users u WHERE u.email = 'investigator@evidencevault.sys'
ON CONFLICT (case_number) DO NOTHING;

INSERT INTO cases (case_number, title, description, status, priority, type, jurisdictions, assigned_investigator_id, legal_hold)
SELECT 
  'INV-2024-085',
  'Insider Threat — Project X Repository',
  'Proprietary source code leakage and illegal credential sharing across foreign developer endpoints.',
  'UNDER_LEGAL_REVIEW'::case_status,
  'Medium',
  'Internal',
  '{"IP-CRIME-UNIT"}',
  u.id,
  FALSE
FROM users u WHERE u.email = 'investigator@evidencevault.sys'
ON CONFLICT (case_number) DO NOTHING;

-- Seed Evidence Items
INSERT INTO evidence_items (case_id, evidence_number, type, description, sha256, state, current_custodian_id, registered_by_id, blockchain_tx_hash)
SELECT 
  c.id,
  'EV-IMG-0042',
  'Encrypted Forensic Image (.E01)',
  'Physical bitstream disk image of SVR-01 captured during server seizure raid.',
  '8f4e2c9b1d3a5f7e6c8a9b0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f',
  'IN_CUSTODY'::evidence_state,
  u.id,
  u.id,
  '0x3a9f1b2c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a'
FROM cases c, users u 
WHERE c.case_number = 'INV-2024-089' AND u.email = 'investigator@evidencevault.sys'
ON CONFLICT (evidence_number) DO NOTHING;

INSERT INTO evidence_files (evidence_id, encrypted_storage_key, encryption_key_reference, mime_type, size_bytes)
SELECT 
  e.id,
  'evidence-originals/INV-2024-089/EV-IMG-0042.enc',
  'ev_master_key_v1',
  'application/octet-stream',
  1048576000
FROM evidence_items e
WHERE e.evidence_number = 'EV-IMG-0042'
ON CONFLICT (evidence_id) DO NOTHING;

-- Seed Sample Transfer
INSERT INTO custody_transfers (transfer_number, evidence_id, from_user_id, to_user_id, reason, status, level1_approved, level2_approved, recipient_accepted)
SELECT
  'TR-2024-00441',
  e.id,
  u1.id,
  u2.id,
  'Transfer for advanced forensic imaging, file recovery and malware carving.',
  'PENDING_L1',
  FALSE,
  FALSE,
  FALSE
FROM evidence_items e, users u1, users u2
WHERE e.evidence_number = 'EV-IMG-0042'
  AND u1.email = 'investigator@evidencevault.sys'
  AND u2.email = 'analyst@evidencevault.sys'
ON CONFLICT (transfer_number) DO NOTHING;

-- Seed Sample Audit Event
INSERT INTO audit_events (actor_id, case_id, evidence_id, action, severity, blockchain_tx_hash, details)
SELECT 
  u.id,
  c.id,
  e.id,
  'Evidence Registered On-Chain',
  'SUCCESS',
  '0x3a9f1b2c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a',
  'Calculated SHA-256 (8f4e2c...) & anchored to Sepolia smart contract.'
FROM users u, cases c, evidence_items e
WHERE u.email = 'investigator@evidencevault.sys'
  AND c.case_number = 'INV-2024-089'
  AND e.evidence_number = 'EV-IMG-0042'
ON CONFLICT DO NOTHING;
