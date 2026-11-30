import React, { useState } from 'react';

interface HashDisplayProps {
  hash: string;
  label?: string;
  truncate?: boolean;
}

export const HashDisplay: React.FC<HashDisplayProps> = ({
  hash,
  label = 'SHA-256 HASH',
  truncate = false,
}) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const displayText = truncate
    ? `${hash.substring(0, 16)}...${hash.substring(hash.length - 16)}`
    : hash;

  return (
    <div>
      {label && (
        <span
          className="label-caps"
          style={{ color: '#87929a', fontSize: '11px', display: 'block', marginBottom: '4px' }}
        >
          {label}
        </span>
      )}
      <div
        style={{
          backgroundColor: '#07111f',
          border: '1px solid #374151',
          borderRadius: '4px',
          padding: '8px 12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
        }}
      >
        <code
          className="font-technical-md"
          style={{
            color: '#dee3e8',
            fontSize: '12px',
            wordBreak: 'break-all',
            letterSpacing: '0.04em',
          }}
        >
          {displayText}
        </code>
        <button
          onClick={copyToClipboard}
          style={{
            background: 'transparent',
            border: 'none',
            color: copied ? '#10b981' : '#87929a',
            cursor: 'pointer',
            padding: '2px',
            display: 'flex',
            alignItems: 'center',
          }}
          title="Copy Hash"
        >
          <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
            {copied ? 'check' : 'content_copy'}
          </span>
        </button>
      </div>
    </div>
  );
};
