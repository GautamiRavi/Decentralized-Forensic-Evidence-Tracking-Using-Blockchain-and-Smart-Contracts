import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeDisplay } from './QRCodeDisplay';

interface QRVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultEvidenceNumber?: string;
}

export const QRVerificationModal: React.FC<QRVerificationModalProps> = ({
  isOpen,
  onClose,
  defaultEvidenceNumber = 'EV-IMG-0042',
}) => {
  const navigate = useNavigate();
  const [inputVal, setInputVal] = useState(defaultEvidenceNumber);
  const [activeTab, setActiveTab] = useState<'scan' | 'generate'>('scan');

  if (!isOpen) return null;

  const currentVerificationUrl = `${window.location.origin}/public/verify?id=${encodeURIComponent(inputVal.trim())}`;

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;

    let targetId = inputVal.trim();
    // If user pasted a full URL like http://.../verify?id=EV-IMG-0042, extract id parameter
    try {
      if (targetId.includes('?id=')) {
        const urlObj = new URL(targetId);
        targetId = urlObj.searchParams.get('id') || targetId;
      }
    } catch {}

    onClose();
    navigate(`/public/verify?id=${encodeURIComponent(targetId)}`);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(4px)',
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
      onClick={onClose}
    >
      <div
        className="surface-card"
        style={{
          width: '100%',
          maxWidth: '480px',
          padding: '24px',
          borderRadius: '12px',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.5)',
          border: '1px solid #1e293b',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="material-symbols-outlined" style={{ color: '#38bdf8', fontSize: '24px' }}>
              qr_code_scanner
            </span>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#ffffff' }}>
              Cryptographic QR Verification Flow
            </h3>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', color: '#87929a', cursor: 'pointer' }}
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Tab switcher */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', borderBottom: '1px solid #1e293b', paddingBottom: '8px' }}>
          <button
            type="button"
            onClick={() => setActiveTab('scan')}
            style={{
              padding: '6px 12px',
              fontSize: '12px',
              fontWeight: 600,
              backgroundColor: activeTab === 'scan' ? 'rgba(56, 189, 248, 0.15)' : 'transparent',
              color: activeTab === 'scan' ? '#38bdf8' : '#87929a',
              border: activeTab === 'scan' ? '1px solid #38bdf8' : '1px solid transparent',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Verify Scanned / Pasted QR
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('generate')}
            style={{
              padding: '6px 12px',
              fontSize: '12px',
              fontWeight: 600,
              backgroundColor: activeTab === 'generate' ? 'rgba(56, 189, 248, 0.15)' : 'transparent',
              color: activeTab === 'generate' ? '#38bdf8' : '#87929a',
              border: activeTab === 'generate' ? '1px solid #38bdf8' : '1px solid transparent',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            View Scannable QR Code
          </button>
        </div>

        {activeTab === 'scan' ? (
          <form onSubmit={handleVerify} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <p style={{ color: '#87929a', fontSize: '13px', lineHeight: 1.4 }}>
              Scan the physical evidence tamper seal QR code with your camera/barcode scanner, or paste the scanned verification URL or evidence identifier below:
            </p>

            <div>
              <label className="label-caps" style={{ color: '#87929a', display: 'block', marginBottom: '6px' }}>
                Scanned Payload or Evidence Number
              </label>
              <input
                type="text"
                className="form-input"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder="e.g. EV-IMG-0042 or https://.../verify?id=EV-IMG-0042"
                required
                style={{ width: '100%', fontSize: '13px' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '8px' }}>
              <button type="button" onClick={onClose} className="btn-secondary" style={{ padding: '8px 16px', fontSize: '13px' }}>
                Cancel
              </button>
              <button type="submit" className="btn-primary glow-btn" style={{ padding: '8px 20px', fontSize: '13px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                  verified
                </span>
                Verify Evidence Now
              </button>
            </div>
          </form>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
            <p style={{ color: '#87929a', fontSize: '12px', textAlign: 'center' }}>
              Live scannable QR code encoded with public blockchain verifier URL. Scan with smartphone camera to launch verification:
            </p>
            <QRCodeDisplay value={currentVerificationUrl} size={180} subtitle={`Resolves to: ${inputVal}`} />
            <button
              onClick={() => {
                onClose();
                navigate(`/public/verify?id=${encodeURIComponent(inputVal)}`);
              }}
              className="btn-primary"
              style={{ width: '100%', padding: '10px', fontSize: '13px', marginTop: '8px' }}
            >
              Open Verification Page &rarr;
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
