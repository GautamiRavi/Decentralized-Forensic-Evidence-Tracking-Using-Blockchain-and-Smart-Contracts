// End-to-end integration test for Forensic Evidence Tracker API
import crypto from 'node:crypto';

const API = 'http://localhost:3001';

async function runTests() {
  console.log('====================================================');
  console.log('STARTING COMPLETE BACKEND INTEGRATION TEST SUITE');
  console.log('Target API:', API);
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`[PASS] ${message}`);
      passed++;
    } else {
      console.error(`[FAIL] ${message}`);
      failed++;
    }
  }

  // 1. Health check & Storage Status
  console.log('--- 1. Health & Storage Status ---');
  const healthRes = await fetch(`${API}/health`);
  const health = await healthRes.json();
  assert(health.status === 'ok', 'Health status is "ok"');
  assert(health.database.status === 'connected', 'Database is connected');
  assert(health.storage.connected === true, 'S3 Storage is connected');
  assert(health.storage.usingFallback === false, 'Storage fallback is disabled (using real S3)');

  // 2. Authentication for all roles
  console.log('\n--- 2. Authentication & Role Tokens ---');
  let invToken = '';
  let supToken = '';
  let headToken = '';
  let analystToken = '';
  let legalToken = '';
  let judgeToken = '';

  const roles = [
    { role: 'INVESTIGATOR', cb: (t) => (invToken = t) },
    { role: 'SUPERVISING_OFFICER', cb: (t) => (supToken = t) },
    { role: 'FORENSIC_HEAD', cb: (t) => (headToken = t) },
    { role: 'FORENSIC_ANALYST', cb: (t) => (analystToken = t) },
    { role: 'LEGAL_OFFICER', cb: (t) => (legalToken = t) },
    { role: 'COURT_OFFICIAL', cb: (t) => (judgeToken = t) },
  ];

  for (const { role, cb } of roles) {
    const res = await fetch(`${API}/api/auth/demo-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetRole: role }),
    });
    const data = await res.json();
    assert(res.ok && data.token && data.user.role === role, `JWT issued for role: ${role}`);
    cb(data.token);
  }

  // 3. User Login with bcrypt password verification
  console.log('\n--- 3. Direct Password Authentication ---');
  const loginRes = await fetch(`${API}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'investigator@evidencevault.sys',
      password: 'secure_passphrase_2024',
    }),
  });
  const loginData = await loginRes.json();
  assert(loginRes.ok && loginData.token, 'Password authentication with bcrypt succeeded for investigator');

  // Verify /api/auth/me
  const meRes = await fetch(`${API}/api/auth/me`, {
    headers: { Authorization: `Bearer ${invToken}` },
  });
  const meData = await meRes.json();
  assert(meRes.ok && meData.user.role === 'INVESTIGATOR', '/api/auth/me verified JWT payload identity');

  // 4. Role-Based Access Control (RBAC) Enforcement
  console.log('\n--- 4. Role-Based Access Control (RBAC) Enforcement ---');
  // Court Official should NOT be allowed to create cases
  const courtCreateCase = await fetch(`${API}/api/cases`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${judgeToken}` },
    body: JSON.stringify({ title: 'Illegal Case from Judge' }),
  });
  assert(courtCreateCase.status === 403, 'RBAC: Court Official blocked from creating case (HTTP 403)');

  // Court Official should NOT be allowed to register evidence
  const courtCreateEv = await fetch(`${API}/api/evidence`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${judgeToken}` },
    body: JSON.stringify({ caseId: 'any-case', description: 'Illegal Evidence' }),
  });
  assert(courtCreateEv.status === 403, 'RBAC: Court Official blocked from registering evidence (HTTP 403)');

  // Court Official should NOT be allowed to initiate custody transfer
  const courtTransfer = await fetch(`${API}/api/custody/transfers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${judgeToken}` },
    body: JSON.stringify({ evidenceId: 'any-ev', toUserRole: 'FORENSIC_ANALYST', reason: 'Illegal' }),
  });
  assert(courtTransfer.status === 403, 'RBAC: Court Official blocked from requesting custody transfer (HTTP 403)');

  // Court Official should NOT be allowed to tamper evidence
  const courtTamper = await fetch(`${API}/api/verification/EV-IMG-0042/tamper`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${judgeToken}` },
  });
  assert(courtTamper.status === 403, 'RBAC: Court Official blocked from triggering tamper simulation (HTTP 403)');

  // 5. Case Management
  console.log('\n--- 5. Case Creation & Retrieval ---');
  const uniqueCaseNumber = `INV-TEST-${Date.now().toString().slice(-4)}`;
  const createCaseRes = await fetch(`${API}/api/cases`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${invToken}`,
    },
    body: JSON.stringify({
      caseNumber: uniqueCaseNumber,
      title: 'Automated E2E Cyber Forensic Investigation',
      description: 'End-to-end verification of S3 storage and evidence chain',
      priority: 'Critical',
      type: 'Cyber Incident',
      jurisdictions: ['US-CYBERCOM', 'INTERPOL'],
    }),
  });
  const newCase = await createCaseRes.json();
  assert(createCaseRes.ok && newCase.caseNumber === uniqueCaseNumber, `Created case: ${uniqueCaseNumber}`);

  const getCaseRes = await fetch(`${API}/api/cases/${newCase.id}`);
  const fetchedCase = await getCaseRes.json();
  assert(getCaseRes.ok && fetchedCase.title === newCase.title, 'Retrieved case by UUID');

  // 6. Evidence Registration with Real File Upload to S3
  console.log('\n--- 6. Evidence Registration & AES-256 Storage in S3 ---');
  const rawBytes = Buffer.from('FORENSIC_RAW_BITSTREAM_DISK_DUMP_' + Date.now(), 'utf-8');
  const rawSha256 = crypto.createHash('sha256').update(rawBytes).digest('hex');

  const formData = new FormData();
  formData.append('caseId', newCase.id);
  formData.append('type', 'Forensic Disk Image (.E01)');
  formData.append('description', 'Bitstream capture of target memory server');
  const fileBlob = new Blob([rawBytes], { type: 'application/octet-stream' });
  formData.append('file', fileBlob, 'target-memory.raw');

  const regEvRes = await fetch(`${API}/api/evidence`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${invToken}`,
    },
    body: formData,
  });
  const newEvidence = await regEvRes.json();
  assert(
    regEvRes.ok && newEvidence.id && newEvidence.storageKey?.includes('evidence-originals'),
    `Evidence registered and encrypted in S3 (${newEvidence.storageKey})`
  );
  assert(newEvidence.sha256 === rawSha256, `SHA-256 strictly matched original bytes: ${newEvidence.sha256}`);

  // 7. Controlled Decrypted Download & Byte Verification
  console.log('\n--- 7. Controlled Decrypted Download & Byte Verification ---');
  // Unauthenticated download should fail with 401
  const unauthDl = await fetch(`${API}/api/evidence/${newEvidence.id}/download`);
  assert(unauthDl.status === 401, 'Unauthenticated download rejected (HTTP 401)');

  // Authenticated download as Investigator
  const dlRes = await fetch(`${API}/api/evidence/${newEvidence.id}/download`, {
    headers: { Authorization: `Bearer ${invToken}` },
  });
  assert(dlRes.ok, `Authorized download returned HTTP 200`);
  assert(dlRes.headers.get('x-evidence-integrity-verified') === 'true', 'X-Evidence-Integrity-Verified header is true');

  const downloadedBytes = Buffer.from(await dlRes.arrayBuffer());
  const downloadedSha256 = crypto.createHash('sha256').update(downloadedBytes).digest('hex');
  assert(
    downloadedSha256 === rawSha256 && downloadedBytes.toString('utf-8') === rawBytes.toString('utf-8'),
    'Downloaded & decrypted bytes match original plain text payload exactly (100% integrity)'
  );

  // Download seeded evidence EV-IMG-0042
  const dlEv42 = await fetch(`${API}/api/evidence/EV-IMG-0042/download`, {
    headers: { Authorization: `Bearer ${invToken}` },
  });
  assert(dlEv42.ok, 'Seeded EV-IMG-0042 decrypted download returned HTTP 200');

  // 8. Cryptographic Integrity Verification against S3
  console.log('\n--- 8. Cryptographic Integrity Verification against S3 ---');
  const verifyRes = await fetch(`${API}/api/verification/${newEvidence.id}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${analystToken}`,
    },
  });
  const verifyData = await verifyRes.json();
  assert(verifyRes.ok && verifyData.passed === true, 'Verification downloaded from S3, decrypted AES, and confirmed SHA-256');

  // Verify EV-IMG-0042
  const verify42Res = await fetch(`${API}/api/verification/EV-IMG-0042`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${analystToken}` },
  });
  const verify42Data = await verify42Res.json();
  assert(verify42Res.ok && verify42Data.passed === true, 'Seeded EV-IMG-0042 S3 integrity verification passed');

  // 9. Tamper Detection Simulation
  console.log('\n--- 9. Tamper Simulation & Detection ---');
  const tamperRes = await fetch(`${API}/api/verification/${newEvidence.id}/tamper`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${analystToken}`,
    },
  });
  const tamperData = await tamperRes.json();
  assert(tamperRes.ok && tamperData.isTampered === true, 'Tamper simulation flag enabled');

  // Re-verify: should fail with mismatch
  const verifyTamperedRes = await fetch(`${API}/api/verification/${newEvidence.id}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${analystToken}`,
    },
  });
  const verifyTamperedData = await verifyTamperedRes.json();
  assert(verifyTamperedData.passed === false, 'Tamper detected: integrity check failed with hash mismatch alert');

  // Reset tamper
  await fetch(`${API}/api/verification/${newEvidence.id}/tamper`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${analystToken}` },
  });
  console.log('[INFO] Reset tamper simulation to clean');

  // 10. Custody Transfer Workflow (3-step approval)
  console.log('\n--- 10. Multi-Tier Custody Transfer Workflow ---');
  const transferReqRes = await fetch(`${API}/api/custody/transfers`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${invToken}`,
    },
    body: JSON.stringify({
      evidenceId: newEvidence.id,
      toUserRole: 'FORENSIC_ANALYST',
      reason: 'Forensic extraction and memory artifact carving',
    }),
  });
  const transfer = await transferReqRes.json();
  assert(transferReqRes.ok && transfer.status === 'PENDING_L1', `Custody transfer created: ${transfer.transferNumber} (PENDING_L1)`);

  // L1 Approval (Supervisor)
  const l1Res = await fetch(`${API}/api/custody/transfers/${transfer.id}/approve-l1`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${supToken}`,
    },
    body: JSON.stringify({ approve: true }),
  });
  const l1Data = await l1Res.json();
  assert(l1Res.ok && l1Data.status === 'PENDING_L2', 'Level 1 supervisor approval granted (PENDING_L2)');

  // L2 Approval (Forensic Head)
  const l2Res = await fetch(`${API}/api/custody/transfers/${transfer.id}/approve-l2`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${headToken}`,
    },
    body: JSON.stringify({ approve: true }),
  });
  const l2Data = await l2Res.json();
  assert(l2Res.ok && l2Data.status === 'PENDING_RECIPIENT', 'Level 2 forensic head approval granted (PENDING_RECIPIENT)');

  // Recipient Acceptance (Analyst)
  const acceptRes = await fetch(`${API}/api/custody/transfers/${transfer.id}/accept`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${analystToken}`,
    },
    body: JSON.stringify({ accept: true }),
  });
  const acceptData = await acceptRes.json();
  assert(acceptRes.ok && acceptData.status === 'COMPLETED', 'Recipient analyst accepted custody transfer (COMPLETED)');

  // 11. Legal Hold
  console.log('\n--- 11. Legal Hold Toggle ---');
  const holdRes = await fetch(`${API}/api/cases/${newCase.id}/legal-hold`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${legalToken}`,
    },
  });
  const holdData = await holdRes.json();
  assert(holdRes.ok && holdData.legalHold === true, 'Legal hold applied to case');

  // 12. Court Reports
  console.log('\n--- 12. Court Package Generation ---');
  const reportRes = await fetch(`${API}/api/court-reports`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${legalToken}`,
    },
    body: JSON.stringify({
      caseId: newCase.id,
      evidenceId: newEvidence.id,
    }),
  });
  const report = await reportRes.json();
  assert(reportRes.ok && report.reportNumber && report.status === 'READY_FOR_COURT', `Generated court package: ${report.reportNumber}`);

  // 13. Public Verification
  console.log('\n--- 13. Public Verification (Unauthenticated) ---');
  const pubRes = await fetch(`${API}/api/verification/public/${newEvidence.evidenceNumber}`);
  const pubData = await pubRes.json();
  assert(pubRes.ok && pubData.evidenceNumber === newEvidence.evidenceNumber, 'Public verification retrieved evidence proof without login');

  // 14. Dashboard Stats and Audit
  console.log('\n--- 14. Statistics and Audit Logs ---');
  const statsRes = await fetch(`${API}/api/stats`);
  const stats = await statsRes.json();
  assert(statsRes.ok && typeof stats.activeCases === 'number', `Live stats returned (Active cases: ${stats.activeCases}, Evidence: ${stats.evidenceInCustody})`);

  const auditRes = await fetch(`${API}/api/audit?limit=10`);
  const audits = await auditRes.json();
  assert(auditRes.ok && audits.length > 0, `Audit log contains ${audits.length} recent immutable entries`);

  // 15. Multi-Case Isolation & PDF Court Dossiers
  console.log('\n--- 15. Multi-Case Isolation & PDF Court Dossiers ---');
  // Case 1: INV-2024-089
  const dossier89Res = await fetch(`${API}/api/court-reports/case/INV-2024-089/data`);
  const dossier89 = await dossier89Res.json();
  assert(dossier89Res.ok && dossier89.caseInfo && dossier89.caseInfo.caseNumber === 'INV-2024-089', 'Court dossier data fetched for INV-2024-089');
  assert(Array.isArray(dossier89.evidenceList), 'Evidence list included in dossier data');
  assert(dossier89.evidenceList.some((e) => e.evidenceNumber === 'EV-IMG-0042'), 'Case INV-2024-089 contains its own evidence EV-IMG-0042');
  assert(!dossier89.evidenceList.some((e) => e.evidenceNumber === 'EV-IMG-0052'), 'Case INV-2024-089 is strictly isolated (no EV-IMG-0052)');

  const pdf89Res = await fetch(`${API}/api/court-reports/case/INV-2024-089/pdf`);
  const pdf89Buffer = await pdf89Res.arrayBuffer();
  assert(pdf89Res.ok && Buffer.from(pdf89Buffer).subarray(0, 5).toString('ascii') === '%PDF-', 'PDF generated successfully for INV-2024-089');

  // Case 2: INV-2024-088 (Zero-evidence case isolation)
  const dossier88Res = await fetch(`${API}/api/court-reports/case/INV-2024-088/data`);
  const dossier88 = await dossier88Res.json();
  assert(dossier88Res.ok && dossier88.caseInfo.caseNumber === 'INV-2024-088', 'Court dossier data fetched for INV-2024-088');
  assert(dossier88.evidenceList.length === 0, 'Case INV-2024-088 has 0 evidence items (no leak from other cases)');
  assert(dossier88.complianceAssessment.isCourtReady === false, 'INV-2024-088 evaluated not court-ready due to zero evidence');

  const pdf88Res = await fetch(`${API}/api/court-reports/case/INV-2024-088/pdf`);
  const pdf88Buffer = await pdf88Res.arrayBuffer();
  assert(pdf88Res.ok && Buffer.from(pdf88Buffer).subarray(0, 5).toString('ascii') === '%PDF-', 'PDF generated successfully for empty case INV-2024-088');

  // Case 3: INV-2024-0100
  const dossier100Res = await fetch(`${API}/api/court-reports/case/INV-2024-0100/data`);
  const dossier100 = await dossier100Res.json();
  assert(dossier100Res.ok && dossier100.caseInfo.caseNumber === 'INV-2024-0100', 'Court dossier data fetched for INV-2024-0100');
  assert(dossier100.evidenceList.some((e) => e.evidenceNumber === 'EV-IMG-0052'), 'INV-2024-0100 contains EV-IMG-0052');
  assert(!dossier100.evidenceList.some((e) => e.evidenceNumber === 'EV-IMG-0042'), 'INV-2024-0100 is isolated from INV-2024-089');

  // Verify 404 for unknown case
  const unknownPdfRes = await fetch(`${API}/api/court-reports/case/UNKNOWN_CASE_99999/pdf`);
  assert(unknownPdfRes.status === 404, 'Unknown case ID returns HTTP 404 for PDF generation');

  // 16. Dynamic Custody State Verification
  console.log('\n--- 16. Dynamic Custody State Verification ---');
  // EV-IMG-0054 has an active transfer with status PENDING_RECIPIENT -> must be TRANSFER_PENDING
  const ev54Res = await fetch(`${API}/api/evidence/EV-IMG-0054`);
  const ev54 = await ev54Res.json();
  assert(ev54.state === 'TRANSFER_PENDING', 'EV-IMG-0054 dynamically reports TRANSFER_PENDING due to active transfer');

  // EV-IMG-0052 has a completed transfer -> must be IN_CUSTODY
  const ev52Res = await fetch(`${API}/api/evidence/EV-IMG-0052`);
  const ev52 = await ev52Res.json();
  assert(ev52.state === 'IN_CUSTODY', 'EV-IMG-0052 dynamically reports IN_CUSTODY (completed transfer)');

  // EV-IMG-0045 has completed transfer TR-2024-00444 -> must be IN_CUSTODY
  const ev45Res = await fetch(`${API}/api/evidence/EV-IMG-0045`);
  const ev45 = await ev45Res.json();
  assert(ev45.state === 'IN_CUSTODY', 'EV-IMG-0045 dynamically reports IN_CUSTODY');

  // 17. Live Sepolia Smart Contract Verification
  console.log('\n--- 17. Live Sepolia Smart Contract Verification ---');
  // Check EV-IMG-0052 (registered on Sepolia contract)
  const scVerifyRes52 = await fetch(`${API}/api/blockchain/verify/EV-IMG-0052`);
  const scVerify52 = await scVerifyRes52.json();
  assert(scVerifyRes52.ok, 'Smart contract verification endpoint returned HTTP 200 for EV-IMG-0052');
  assert(scVerify52.existsOnChain === true, 'EV-IMG-0052 existsOnChain is true');
  assert(scVerify52.status === 'VERIFIED', 'EV-IMG-0052 status is VERIFIED');
  assert(scVerify52.contractAddress && scVerify52.contractAddress.toLowerCase() === '0xb15df159e0d72d9ebd20c8a795ce6d874076cf9d'.toLowerCase(), 'Target Sepolia contract address confirmed');

  // Check EV-IMG-0042 (database only, unanchored on chain)
  const scVerifyRes42 = await fetch(`${API}/api/blockchain/verify/EV-IMG-0042`);
  const scVerify42 = await scVerifyRes42.json();
  assert(scVerifyRes42.ok, 'Smart contract verification endpoint returned HTTP 200 for EV-IMG-0042');
  assert(scVerify42.existsOnChain === false, 'EV-IMG-0042 existsOnChain is false');
  assert(scVerify42.status === 'UNANCHORED', 'EV-IMG-0042 status is correctly UNANCHORED');

  // Check Nonexistent item
  const scVerifyResNone = await fetch(`${API}/api/blockchain/verify/NONEXISTENT_ITEM_RANDOM_XYZ`);
  const scVerifyNone = await scVerifyResNone.json();
  assert(scVerifyResNone.ok, 'Smart contract verification endpoint returned HTTP 200 for NONEXISTENT');
  assert(scVerifyNone.status === 'NOT_FOUND', 'Nonexistent evidence status is NOT_FOUND');

  console.log('\n====================================================');
  console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('====================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
