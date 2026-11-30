import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QRCodeDisplayProps {
  value: string;
  size?: number;
  label?: string;
  subtitle?: string;
  clickable?: boolean;
}

export const QRCodeDisplay: React.FC<QRCodeDisplayProps> = ({
  value,
  size = 140,
  label = 'CRYPTOGRAPHIC VERIFICATION QR',
  subtitle,
  clickable = true,
}) => {
  const [dataUrl, setDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (value) {
      QRCode.toDataURL(value, {
        width: size,
        margin: 2,
        color: {
          dark: '#0369a1',
          light: '#f8fafc',
        },
        errorCorrectionLevel: 'M',
      })
        .then((url) => setDataUrl(url))
        .catch((err) => console.error('Failed to generate QR code:', err));
    }
  }, [value, size]);

  const copyUrl = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      style={{
        backgroundColor: '#07111f',
        border: '1px solid #1e293b',
        borderRadius: '8px',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '10px',
        textAlign: 'center',
      }}
    >
      {label && (
        <span className="label-caps" style={{ color: '#87929a', fontSize: '10px', letterSpacing: '0.05em' }}>
          {label}
        </span>
      )}

      {dataUrl ? (
        <div
          style={{
            backgroundColor: '#ffffff',
            padding: '8px',
            borderRadius: '6px',
            display: 'inline-block',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.4)',
            cursor: clickable ? 'pointer' : 'default',
          }}
          title={clickable ? 'Click to open verification URL' : undefined}
          onClick={() => {
            if (clickable && value.startsWith('http')) {
              window.open(value, '_blank');
            }
          }}
        >
          <img
            src={dataUrl}
            alt="Cryptographic QR Verification Code"
            style={{ width: `${size}px`, height: `${size}px`, display: 'block' }}
          />
        </div>
      ) : (
        <div
          style={{
            width: `${size}px`,
            height: `${size}px`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#1e293b',
            borderRadius: '6px',
            color: '#87929a',
            fontSize: '11px',
          }}
        >
          Generating QR...
        </div>
      )}

      {subtitle && (
        <p className="font-technical-sm" style={{ color: '#87929a', fontSize: '11px', maxWidth: '280px' }}>
          {subtitle}
        </p>
      )}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          backgroundColor: '#0a0f12',
          border: '1px solid #1e293b',
          borderRadius: '4px',
          padding: '4px 8px',
          maxWidth: '100%',
          overflow: 'hidden',
        }}
      >
        <code
          className="font-technical-sm"
          style={{
            color: '#38bdf8',
            fontSize: '10px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            maxWidth: '220px',
          }}
        >
          {value}
        </code>
        <button
          onClick={copyUrl}
          style={{
            background: 'transparent',
            border: 'none',
            color: copied ? '#10b981' : '#87929a',
            cursor: 'pointer',
            padding: '2px',
            display: 'flex',
            alignItems: 'center',
          }}
          title="Copy Verification Link"
        >
          <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>
            {copied ? 'check' : 'content_copy'}
          </span>
        </button>
      </div>
    </div>
  );
};
