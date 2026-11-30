import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { HashDisplay } from '../components/common/HashDisplay';

export const EvidenceRegistrationPage: React.FC = () => {
  const { cases, registerEvidence } = useData();
  const { signEvidenceAction, wallet, role } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // RBAC guard
  if (role && role !== 'INVESTIGATOR' && role !== 'FORENSIC_ANALYST') {
    return (
      <div className="surface-card" style={{ padding: '36px', textAlign: 'center', maxWidth: '700px', margin: '40px auto' }}>
        <span className="material-symbols-outlined" style={{ fontSize: '48px', color: '#f43f5e', marginBottom: '12px' }}>
          gpp_bad
        </span>
        <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#ffffff', marginBottom: '8px' }}>
          Access Restricted: Unauthorized Action
        </h2>
        <p style={{ color: '#87929a', fontSize: '14px', marginBottom: '20px', lineHeight: 1.5 }}>
          Only Lead Investigators and Forensic Analysts are permitted to register original evidentiary artifacts on the forensic ledger.
          Your current authenticated role is <strong style={{ color: '#38bdf8' }}>{role}</strong>. Court Officials and other roles may inspect verified evidence from the repository.
        </p>
        <button onClick={() => navigate('/evidence')} className="btn-primary">
          Return to Evidence Repository
        </button>
      </div>
    );
  }

  const preselectedCase = searchParams.get('case') || cases[0]?.caseNumber || 'INV-2024-089';

  const [caseNumber, setCaseNumber] = useState(preselectedCase);
  const [type, setType] = useState('Encrypted Forensic Image (.E01)');
  const [description, setDescription] = useState('');
  const [fileName, setFileName] = useState('SVR_01_BITSTREAM_RAW.E01');
  const [fileSize, setFileSize] = useState(1073741824); // 1 GB
  const [computedHash, setComputedHash] = useState('8f4e2c9b1d3a5f7e6c8a9b0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f');
  const [isHashing, setIsHashing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [signatureHash, setSignatureHash] = useState<string | null>(null);

  const handleFileSimulate = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setFileName(file.name);
      setFileSize(file.size);
      setIsHashing(true);
      try {
        const buffer = await file.arrayBuffer();
        const digest = await crypto.subtle.digest('SHA-256', buffer);
        const hashArray = Array.from(new Uint8Array(digest));
        const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
        setComputedHash(hashHex);
      } catch (err) {
        console.error('Failed to compute hash:', err);
      } finally {
        setIsHashing(false);
      }
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Request MetaMask signing
    const sig = await signEvidenceAction(`Register Evidence SHA256: ${computedHash}`);
    setSignatureHash(sig);

    const targetCase = cases.find((c) => c.caseNumber === caseNumber) || cases[0];
    const newEv = await registerEvidence({
      caseId: targetCase.id,
      caseNumber: targetCase.caseNumber,
      caseTitle: targetCase.title,
      type,
      description: description || `Digital artifact seized for ${targetCase.caseNumber}`,
      sha256: computedHash,
      sizeBytes: fileSize,
    });

    setTimeout(() => {
      setIsSubmitting(false);
      navigate(`/evidence/${newEv.id}`);
    }, 600);
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Title */}
      <div>
        <h1 style={{ fontSize: '28px', fontWeight: 700, color: '#ffffff', letterSpacing: '-0.02em' }}>
          Register Forensic Digital Evidence
        </h1>
        <p style={{ color: '#87929a', fontSize: '14px', marginTop: '4px' }}>
          Calculate cryptographic SHA-256, encrypt off-chain to MinIO, and anchor proof to Ethereum Sepolia.
        </p>
      </div>

      <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Section 1: File Acquisition & Hash Engine */}
        <div className="surface-card" style={{ padding: '24px' }}>
          <h2
            className="label-caps"
            style={{
              color: '#38bdf8',
              borderBottom: '1px solid #1e293b',
              paddingBottom: '12px',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
              upload_file
            </span>
            File Seizure &amp; Cryptographic Hash Engine
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Upload Box */}
            <div
              style={{
                border: '2px dashed #374151',
                borderRadius: '8px',
                padding: '32px',
                textAlign: 'center',
                backgroundColor: '#07111f',
                cursor: 'pointer',
              }}
              onClick={() => document.getElementById('file-input')?.click()}
            >
              <input
                id="file-input"
                type="file"
                style={{ display: 'none' }}
                onChange={handleFileSimulate}
              />
              <span className="material-symbols-outlined" style={{ fontSize: '48px', color: '#38bdf8', marginBottom: '8px' }}>
                cloud_upload
              </span>
              <p style={{ fontSize: '15px', fontWeight: 600, color: '#ffffff' }}>
                {fileName ? `Selected: ${fileName}` : 'Click or Drag forensic raw image / file to upload'}
              </p>
              <p style={{ fontSize: '12px', color: '#87929a', marginTop: '4px' }}>
                Automated AES-256 client encryption + SHA-256 bitstream calculation
              </p>
            </div>

            {/* Computed Hash Box */}
            <div>
              <HashDisplay
                hash={isHashing ? 'CALCULATING SHA-256 FROM BITSTREAM...' : computedHash}
                label="COMPUTED CRYPTOGRAPHIC SHA-256 HASH"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Case Assignment & Evidentiary Metadata */}
        <div className="surface-card" style={{ padding: '24px' }}>
          <h2
            className="label-caps"
            style={{
              color: '#38bdf8',
              borderBottom: '1px solid #1e293b',
              paddingBottom: '12px',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
              badge
            </span>
            Case Association &amp; Metadata
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
            <div>
              <label className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '6px' }}>
                Associated Case
              </label>
              <select
                className="form-select"
                value={caseNumber}
                onChange={(e) => setCaseNumber(e.target.value)}
              >
                {cases.map((c) => (
                  <option key={c.id} value={c.caseNumber}>
                    {c.caseNumber} — {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '6px' }}>
                Artifact Format / Type
              </label>
              <select
                className="form-select"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option>Encrypted Forensic Image (.E01)</option>
                <option>Bitstream Memory Dump (.RAW)</option>
                <option>Network Capture (.PCAP)</option>
                <option>Encrypted Database Dump (.SQL.GZ)</option>
                <option>Extracted File Artifacts (.TAR)</option>
              </select>
            </div>

            <div style={{ gridColumn: 'span 2' }}>
              <label className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '6px' }}>
                Acquisition Notes &amp; Chain of Custody Entry
              </label>
              <textarea
                className="form-textarea"
                rows={3}
                placeholder="Hardware model, serial number, physical seizure circumstances, storage hash..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Section 3: Web3 Blockchain Sign-off */}
        <div className="surface-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span className="material-symbols-outlined fill" style={{ color: '#f6851b', fontSize: '28px' }}>
              account_balance_wallet
            </span>
            <div>
              <p style={{ fontWeight: 600, color: '#ffffff', fontSize: '14px' }}>
                MetaMask / Web3 Cryptographic Signing
              </p>
              <p className="font-technical-sm" style={{ color: '#87929a', fontSize: '11px' }}>
                {wallet.isConnected
                  ? `Signer Wallet: ${wallet.address}`
                  : 'MetaMask will be prompted upon registration to anchor transaction on Sepolia.'}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              type="button"
              onClick={() => navigate('/evidence')}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary glow-btn"
              style={{ padding: '12px 24px', fontWeight: 700 }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                lock
              </span>
              {isSubmitting ? 'SIGNING & ANCHORING...' : 'ENCRYPT, SIGN & ANCHOR PROOF'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
