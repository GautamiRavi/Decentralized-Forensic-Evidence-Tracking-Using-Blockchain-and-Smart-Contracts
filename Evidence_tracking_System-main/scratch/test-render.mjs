import fs from 'node:fs';
import PDFDocument from 'pdfkit';

// Simulate the exact data for INV-2024-0106
const testData = {
  reportId: 'CR-INV-2024-0106-224268',
  generatedAt: '2026-10-10 11:37:04 UTC',
  caseInfo: {
    caseNumber: 'INV-2024-0106',
    title: 'Operation Silent Night — Server Seizure',
    description: 'Investigation into unauthorized server compromise and network intrusion across distributed nodes.',
    status: 'UNDER_INVESTIGATION',
    priority: 'High',
    type: 'Cyber Incident',
    jurisdictions: ['US-CYBERCOM', 'INTERPOL'],
    legalHold: false,
    leadInvestigatorName: 'Det. Sarah Jenkins',
  },
  evidenceList: [
    {
      evidenceNumber: 'EV-IMG-0059',
      type: 'Encrypted Forensic Image (.E01)',
      registeredAt: '2026-10-10 11:12 UTC',
      sha256: '3adff0d291165ddcb266cc1671598782a0f616495bf91195f371b69f60b9d539',
      state: 'TRANSFER_PENDING',
      isTampered: false,
      storageKey: 'evidence-originals/INV-2024-0106/EV-IMG-0059.enc',
      custodianName: 'Det. Sarah Jenkins',
      blockchainTxHash: '0x73e82865cac16d186a82e6a51d8f2955b4400b74e361f4436e6ec1af05fcfbb7',
    },
  ],
  blockchainStatus: {
    contractAddress: '0xb15df159e0D72d9ebD20C8a795ce6D874076CF9d',
    network: 'Ethereum Sepolia',
    isConfigured: true,
    blockNumber: 11884276,
  },
  custodyTransfers: [
    {
      transferNumber: 'TR-2024-00457',
      evidenceNumber: 'EV-IMG-0059',
      fromUserName: 'Det. Sarah Jenkins',
      toUserName: 'Alex Kumar',
      status: 'PENDING_RECIPIENT',
      level1Approved: true,
      l1ApproverName: 'Capt. Marcus Vance',
      level2Approved: true,
      l2ApproverName: 'Dr. Arthur Vance',
      recipientAccepted: false,
      reason: 'Transfer for advanced forensic imaging and deep-sector analysis.',
    },
  ],
  auditLogs: [
    {
      occurredAt: '2026-10-10 11:25:16 UTC',
      action: 'Court Package Generated',
      details: 'Generated compliance package CR-2024-00915 with embedded QR verification.',
      actorName: 'Elena Rodriguez, Esq.',
      actorRole: 'LEGAL_OFFICER',
    },
    {
      occurredAt: '2026-10-10 11:22:19 UTC',
      action: 'Custody Transfer Requested',
      details: 'Initiated transfer TR-2024-00457 for EV-IMG-0059. Awaiting Level-1 Approval.',
      actorName: 'Det. Sarah Jenkins',
      actorRole: 'INVESTIGATOR',
    },
    {
      occurredAt: '2026-10-10 11:12:04 UTC',
      action: 'Evidence Registered On-Chain',
      details: 'Registered EV-IMG-0059 with SHA-256 3adff0d291165ddc...',
      actorName: 'Det. Sarah Jenkins',
      actorRole: 'INVESTIGATOR',
    },
    {
      occurredAt: '2026-10-10 11:11:29 UTC',
      action: 'Case Initialized',
      details: 'Initialized case INV-2024-0106: "crime"',
      actorName: 'Det. Sarah Jenkins',
      actorRole: 'INVESTIGATOR',
    },
  ],
  complianceAssessment: {
    scoreString: '4/5 Checks Verified (80%)',
    passedCount: 4,
    totalCount: 5,
    checks: [
      { name: 'Bitstream Integrity Verification', passed: true, detail: 'All 1 evidence items verified free of byte discrepancies.' },
      { name: 'Custody Chain Closure', passed: false, detail: '1 custody transfer(s) currently pending sign-off.' },
      { name: 'Supervisory & Directorate Approvals', passed: true, detail: 'All completed transfers verified with required Level 1 and Level 2 authorizations.' },
      { name: 'Legal Hold Compliance Status', passed: true, detail: 'Standard investigative preservation active (no active hold conflicts).' },
      { name: 'Smart Contract Ledger Proof', passed: true, detail: 'All 1 artifacts anchored on Ethereum Sepolia smart contract.' },
    ],
    limitations: ['1 custody transfer request(s) awaiting completion.'],
  },
};

function renderPdf(data) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      margin: 36,
      size: 'A4',
      bufferPages: true,
      info: {
        Title: `Forensic Dossier — ${data.caseInfo.caseNumber}`,
        Author: 'Decentralized Forensic Evidence Vault',
        Subject: `Case Evidence Readiness Dossier: ${data.caseInfo.caseNumber}`,
      },
    });

    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', (err) => reject(err));

    const primaryColor = '#0f172a';
    const accentBlue = '#0284c7';
    const textMuted = '#475569';
    const borderLine = '#cbd5e1';
    const cardBg = '#f8fafc';

    let cursorY = 36;

    const checkPageBreak = (neededHeight) => {
      if (cursorY + neededHeight > 780) {
        doc.addPage();
        cursorY = 40;
      }
    };

    // 1. Header
    doc.fontSize(15).fillColor(primaryColor).font('Helvetica-Bold')
      .text('DECISION-READY FORENSIC EVIDENTIARY DOSSIER', 36, cursorY, { align: 'center', width: 523 });
    cursorY += 18;

    doc.fontSize(8.5).fillColor(accentBlue).font('Helvetica-Bold')
      .text('CONFIDENTIAL // FOR OFFICIAL JUDICIAL & LEGAL USE ONLY', 36, cursorY, { align: 'center', width: 523 });
    cursorY += 14;

    doc.strokeColor(borderLine).lineWidth(1).moveTo(36, cursorY).lineTo(559, cursorY).stroke();
    cursorY += 6;

    // 2. Metadata Box
    doc.rect(36, cursorY, 523, 44).fillAndStroke(cardBg, borderLine);
    doc.fillColor(primaryColor).fontSize(8).font('Helvetica-Bold');
    doc.text(`REPORT ID: ${data.reportId}`, 44, cursorY + 6);
    doc.text(`CASE NUMBER: ${data.caseInfo.caseNumber}`, 44, cursorY + 18);
    doc.text(`STATUS: ${data.caseInfo.status.replace(/_/g, ' ')}`, 44, cursorY + 30);

    doc.text(`GENERATED: ${data.generatedAt}`, 300, cursorY + 6);
    doc.text(`LEAD OFFICER: ${data.caseInfo.leadInvestigatorName || 'NOT RECORDED'}`, 300, cursorY + 18);
    doc.text(`COMPLIANCE: ${data.complianceAssessment.scoreString}`, 300, cursorY + 30);
    cursorY += 50;

    // 3. Section 1: Case Summary
    checkPageBreak(55);
    doc.fontSize(9.5).fillColor(accentBlue).font('Helvetica-Bold').text('1. CASE SUMMARY & INVESTIGATION PROFILE', 36, cursorY);
    doc.strokeColor(accentBlue).lineWidth(0.5).moveTo(36, cursorY + 12).lineTo(559, cursorY + 12).stroke();
    cursorY += 16;

    doc.rect(36, cursorY, 523, 44).fillAndStroke(cardBg, borderLine);
    doc.fillColor(primaryColor).fontSize(8).font('Helvetica-Bold');
    doc.text(`Title: `, 44, cursorY + 5, { continued: true }).font('Helvetica').text(data.caseInfo.title || 'NOT RECORDED');
    doc.font('Helvetica-Bold').text(`Priority: `, 44, cursorY + 15, { continued: true })
      .font('Helvetica').text(`${data.caseInfo.priority || 'Standard'} | Type: ${data.caseInfo.type || 'Digital Evidence'} | Jurisdictions: ${(data.caseInfo.jurisdictions || []).join(', ') || 'Internal'}`);
    doc.font('Helvetica-Bold').text(`Legal Hold: `, 44, cursorY + 25, { continued: true })
      .font('Helvetica').fillColor(data.caseInfo.legalHold ? '#b91c1c' : '#15803d')
      .text(data.caseInfo.legalHold ? 'ACTIVE (Preservation Lockdown Enforced)' : 'Standard (No active hold restrictions)');
    doc.fillColor(primaryColor).font('Helvetica-Bold').text(`Description: `, 44, cursorY + 35, { continued: true })
      .font('Helvetica').fillColor(textMuted).text(data.caseInfo.description || 'NOT RECORDED', { width: 450 });
    cursorY += 50;

    // 4. Section 2: Evidence Inventory
    checkPageBreak(50);
    doc.fontSize(9.5).fillColor(accentBlue).font('Helvetica-Bold').text('2. FORENSIC EVIDENCE INVENTORY & ACQUISITION METADATA', 36, cursorY);
    doc.strokeColor(accentBlue).lineWidth(0.5).moveTo(36, cursorY + 12).lineTo(559, cursorY + 12).stroke();
    cursorY += 16;

    if (data.evidenceList.length === 0) {
      doc.fontSize(8).font('Helvetica-Oblique').fillColor(textMuted).text('No evidence items registered for this case.', 44, cursorY);
      cursorY += 14;
    } else {
      data.evidenceList.forEach((ev) => {
        checkPageBreak(46);
        doc.rect(36, cursorY, 523, 42).fillAndStroke(cardBg, borderLine);

        // Line 1: ID, Type, Acquired, Status
        doc.fillColor(accentBlue).fontSize(8.5).font('Helvetica-Bold');
        doc.text(ev.evidenceNumber, 44, cursorY + 5);

        doc.fillColor(primaryColor).fontSize(7.5).font('Helvetica');
        doc.text(`Format: ${ev.type || 'NOT RECORDED'}`, 140, cursorY + 6);
        doc.text(`Acquired: ${ev.registeredAt || 'NOT RECORDED'}`, 300, cursorY + 6);

        const statusColor = ev.isTampered ? '#b91c1c' : (ev.state === 'TRANSFER_PENDING' ? '#b45309' : '#15803d');
        const statusText = ev.isTampered ? 'TAMPERED' : ev.state.replace(/_/g, ' ');
        doc.fillColor(statusColor).fontSize(7.5).font('Helvetica-Bold');
        doc.text(statusText, 440, cursorY + 6, { width: 110, align: 'right' });

        // Line 2: Monospace SHA-256 Digest
        doc.fontSize(7).font('Helvetica-Bold').fillColor(textMuted);
        doc.text('SHA-256: ', 44, cursorY + 17, { continued: true })
          .font('Courier').fillColor(primaryColor).text(ev.sha256 || 'NOT RECORDED');

        // Line 3: Storage Key & Custodian
        doc.fontSize(7).font('Helvetica-Bold').fillColor(textMuted);
        doc.text('Vault Key: ', 44, cursorY + 28, { continued: true })
          .font('Helvetica').fillColor(primaryColor).text(ev.storageKey || 'NOT AVAILABLE', { continued: true })
          .font('Helvetica-Bold').fillColor(textMuted).text('   |   Custodian: ', { continued: true })
          .font('Helvetica').fillColor(primaryColor).text(ev.custodianName || 'NOT RECORDED');

        cursorY += 46;
      });
    }

    // 5. Section 3: Integrity Verification & Blockchain Anchor
    checkPageBreak(50);
    doc.fontSize(9.5).fillColor(accentBlue).font('Helvetica-Bold').text('3. INTEGRITY VERIFICATION & ETHEREUM BLOCKCHAIN ANCHOR', 36, cursorY);
    doc.strokeColor(accentBlue).lineWidth(0.5).moveTo(36, cursorY + 12).lineTo(559, cursorY + 12).stroke();
    cursorY += 16;

    doc.rect(36, cursorY, 523, 20).fillAndStroke('#f1f5f9', borderLine);
    doc.fontSize(7.5).font('Helvetica-Bold').fillColor(primaryColor);
    doc.text(`Smart Contract: `, 44, cursorY + 5, { continued: true })
      .font('Courier').text(data.blockchainStatus.contractAddress || '0xb15df159e0D72d9ebD20C8a795ce6D874076CF9d', { continued: true })
      .font('Helvetica').text(` (${data.blockchainStatus.network || 'Ethereum Sepolia'})`, { continued: true })
      .font('Helvetica-Bold').text(`   |   Status: `, { continued: true })
      .font('Helvetica').fillColor(data.blockchainStatus.isConfigured ? '#15803d' : '#b45309')
      .text(data.blockchainStatus.isConfigured ? `Connected & Synced (Block #${data.blockchainStatus.blockNumber || 'LIVE'})` : 'Off-Chain Ledger Active');
    cursorY += 24;

    data.evidenceList.forEach((ev) => {
      checkPageBreak(30);
      doc.fontSize(7.5).font('Helvetica-Bold').fillColor(primaryColor)
        .text(`• ${ev.evidenceNumber}: `, 44, cursorY, { continued: true })
        .fillColor(ev.isTampered ? '#b91c1c' : '#15803d')
        .text(ev.isTampered ? 'INTEGRITY ALERT [FAILED - HASH MISMATCH]' : 'INTEGRITY VERIFIED [PASS - 100% BITSTREAM MATCH]');
      cursorY += 11;

      if (ev.blockchainTxHash) {
        doc.fontSize(7).font('Helvetica-Bold').fillColor(textMuted)
          .text('    Sepolia Tx: ', 44, cursorY, { continued: true })
          .font('Courier').fillColor(primaryColor).text(ev.blockchainTxHash);
        cursorY += 11;
      } else {
        doc.fontSize(7).font('Helvetica-Oblique').fillColor(textMuted)
          .text('    Ledger Record: Preserved in PostgreSQL database audit trail (Sepolia unanchored)', 44, cursorY);
        cursorY += 11;
      }
      cursorY += 3;
    });

    // 6. Section 4: Chain of Custody & Approvals
    checkPageBreak(50);
    doc.fontSize(9.5).fillColor(accentBlue).font('Helvetica-Bold').text('4. MULTI-LEVEL FORENSIC REVIEW & CHAIN-OF-CUSTODY AUDIT', 36, cursorY);
    doc.strokeColor(accentBlue).lineWidth(0.5).moveTo(36, cursorY + 12).lineTo(559, cursorY + 12).stroke();
    cursorY += 16;

    if (data.custodyTransfers.length === 0) {
      doc.fontSize(8).font('Helvetica-Oblique').fillColor(textMuted).text('No custody transfers initiated. Initial custody held continuously by registered lead officer.', 44, cursorY);
      cursorY += 14;
    } else {
      data.custodyTransfers.forEach((tr) => {
        checkPageBreak(44);
        doc.rect(36, cursorY, 523, 40).fillAndStroke(cardBg, borderLine);

        doc.fillColor(accentBlue).fontSize(8).font('Helvetica-Bold');
        doc.text(`Transfer ${tr.transferNumber} (${tr.evidenceNumber})`, 44, cursorY + 5);

        doc.fillColor(primaryColor).fontSize(7.5).font('Helvetica');
        doc.text(`Route: ${tr.fromUserName || 'NOT RECORDED'} -> ${tr.toUserName || 'NOT RECORDED'}`, 210, cursorY + 5);

        const trStatusColor = tr.status === 'COMPLETED' ? '#15803d' : '#b45309';
        doc.fillColor(trStatusColor).fontSize(7.5).font('Helvetica-Bold');
        doc.text(tr.status.replace(/_/g, ' '), 430, cursorY + 5, { width: 120, align: 'right' });

        const l1Text = tr.level1Approved ? `L1 Supervisor [APPROVED by ${tr.l1ApproverName || 'Supervisor'}]` : 'L1 Supervisor [PENDING]';
        const l2Text = tr.level2Approved ? `L2 Directorate [APPROVED by ${tr.l2ApproverName || 'Director'}]` : 'L2 Directorate [PENDING]';
        const recText = tr.recipientAccepted ? 'Recipient [ACCEPTED]' : 'Recipient [PENDING SIGN-OFF]';

        doc.fontSize(7).font('Helvetica-Bold').fillColor(textMuted);
        doc.text('Approvals: ', 44, cursorY + 17, { continued: true })
          .font('Helvetica').fillColor(primaryColor).text(`${l1Text}   |   ${l2Text}   |   ${recText}`);

        doc.fontSize(7).font('Helvetica-Bold').fillColor(textMuted);
        doc.text('Reason: ', 44, cursorY + 27, { continued: true })
          .font('Helvetica').fillColor(primaryColor).text(tr.reason || 'NOT RECORDED', { width: 460 });

        cursorY += 44;
      });
    }

    // 7. Section 5: Audit History
    checkPageBreak(50);
    doc.fontSize(9.5).fillColor(accentBlue).font('Helvetica-Bold').text('5. RELEVANT AUDIT TRAIL & SYSTEM LOG HISTORY', 36, cursorY);
    doc.strokeColor(accentBlue).lineWidth(0.5).moveTo(36, cursorY + 12).lineTo(559, cursorY + 12).stroke();
    cursorY += 16;

    if (data.auditLogs.length === 0) {
      doc.fontSize(8).font('Helvetica-Oblique').fillColor(textMuted).text('No audit events logged.', 44, cursorY);
      cursorY += 14;
    } else {
      data.auditLogs.slice(0, 4).forEach((aud) => {
        const lineText = `[${aud.occurredAt || 'NOT RECORDED'}] ${aud.action}: ${aud.details || 'NOT RECORDED'} (Operator: ${aud.actorName || 'NOT RECORDED'} - ${aud.actorRole || 'NOT RECORDED'})`;
        const textHeight = doc.fontSize(7).font('Helvetica').heightOfString(`• ${lineText}`, { width: 505 });
        checkPageBreak(textHeight + 4);
        doc.fontSize(7).font('Helvetica-Bold').fillColor(textMuted)
          .text('• ', 44, cursorY, { continued: true })
          .text(`[${aud.occurredAt || 'NOT RECORDED'}] `, { continued: true })
          .fillColor(primaryColor).text(`${aud.action}: `, { continued: true })
          .font('Helvetica').fillColor(textMuted).text(`${aud.details || 'NOT RECORDED'} `, { continued: true })
          .font('Helvetica-Oblique').text(`(Operator: ${aud.actorName || 'NOT RECORDED'} - ${aud.actorRole || 'NOT RECORDED'})`, { width: 505 });
        cursorY += textHeight + 3;
      });
      cursorY += 4;
    }

    // 8. Section 6: Court Readiness Assessment
    checkPageBreak(70);
    doc.fontSize(9.5).fillColor(accentBlue).font('Helvetica-Bold').text('6. COURT READINESS ASSESSMENT & EVIDENTIARY LIMITATIONS', 36, cursorY);
    doc.strokeColor(accentBlue).lineWidth(0.5).moveTo(36, cursorY + 12).lineTo(559, cursorY + 12).stroke();
    cursorY += 16;

    doc.fontSize(8).font('Helvetica-Bold').fillColor(primaryColor)
      .text('Evaluated Compliance Admissibility: ', 44, cursorY, { continued: true })
      .fillColor(data.complianceAssessment.passedCount === data.complianceAssessment.totalCount ? '#15803d' : '#b45309')
      .text(data.complianceAssessment.scoreString);
    cursorY += 12;

    data.complianceAssessment.checks.forEach((chk) => {
      checkPageBreak(12);
      doc.fontSize(7.5).font('Helvetica-Bold').fillColor(chk.passed ? '#15803d' : '#b91c1c')
        .text(chk.passed ? '  [PASSED] ' : '  [ATTENTION] ', 44, cursorY, { continued: true })
        .fillColor(primaryColor).text(`${chk.name}: `, { continued: true })
        .font('Helvetica').fillColor(textMuted).text(chk.detail);
      cursorY += 11;
    });

    if (data.complianceAssessment.limitations.length > 0) {
      cursorY += 3;
      checkPageBreak(24);
      const limBoxY = cursorY;
      const limHeight = 12 + (data.complianceAssessment.limitations.length * 11);
      doc.rect(36, limBoxY, 523, limHeight).fillAndStroke('#fef2f2', '#fecaca');
      doc.fontSize(7.5).font('Helvetica-Bold').fillColor('#991b1b')
        .text('Identified Evidentiary Limitations & Action Items:', 44, limBoxY + 3);
      data.complianceAssessment.limitations.forEach((lim, lIdx) => {
        doc.fontSize(7).font('Helvetica').fillColor('#991b1b')
          .text(`  ! ${lim}`, 48, limBoxY + 14 + (lIdx * 11));
      });
      cursorY += limHeight + 4;
    }

    // 9. Legal Notice Box
    checkPageBreak(30);
    cursorY += 4;
    doc.rect(36, cursorY, 523, 24).fillAndStroke(cardBg, borderLine);
    doc.fontSize(6.5).font('Helvetica-Oblique').fillColor(textMuted)
      .text(
        'Notice: This automated dossier compiles recorded immutable cryptographic hashes, custody transfers, and system verification proofs from the Decentralized Forensic Evidence Vault. Verification is mathematically anchored to SHA-256 bitstreams and Ethereum Sepolia smart contracts where specified. Not a replacement for sworn witness testimony.',
        42,
        cursorY + 3,
        { align: 'justify', width: 511 }
      );
    cursorY += 28;

    // 10. Multi-Page Running Headers & Footers
    const range = doc.bufferedPageRange();
    for (let i = range.start; i < range.start + range.count; i++) {
      doc.switchToPage(i);
      const oldBottom = doc.page.margins.bottom;
      const oldTop = doc.page.margins.top;
      doc.page.margins.bottom = 0;
      doc.page.margins.top = 0;

      // Running header on page 2+
      if (i > range.start) {
        doc.fontSize(7.5).font('Helvetica-Bold').fillColor('#94a3b8')
          .text(`DECISION-READY FORENSIC DOSSIER // CASE: ${data.caseInfo.caseNumber}`, 36, 18, { width: 523, lineBreak: false });
        doc.strokeColor('#cbd5e1').lineWidth(0.5).moveTo(36, 28).lineTo(559, 28).stroke();
      }

      // Running footer on all pages
      doc.strokeColor('#cbd5e1').lineWidth(0.5).moveTo(36, 808).lineTo(559, 808).stroke();
      doc.fontSize(7).font('Helvetica').fillColor('#64748b')
        .text(`Dossier ID: ${data.reportId} // Case: ${data.caseInfo.caseNumber}`, 36, 814, { width: 350, lineBreak: false });
      doc.fontSize(7).font('Helvetica-Bold').fillColor('#64748b')
        .text(`Page ${i + 1} of ${range.count}`, 36, 814, { align: 'right', width: 523, lineBreak: false });

      doc.page.margins.bottom = oldBottom;
      doc.page.margins.top = oldTop;
    }

    doc.end();
  });
}

async function main() {
  const buf = await renderPdf(testData);
  fs.writeFileSync('scratch/test-render.pdf', buf);
  console.log(`Rendered scratch/test-render.pdf (${buf.length} bytes)`);
}

main().catch(console.error);
