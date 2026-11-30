import React from 'react';

interface StatusBadgeProps {
  status: string;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, variant }) => {
  // Determine color and styling based on status string or explicit variant
  let color = '#38bdf8';
  let bg = 'rgba(56, 189, 248, 0.12)';
  let border = 'rgba(56, 189, 248, 0.3)';

  const normalized = status.toUpperCase();

  if (
    variant === 'success' ||
    normalized.includes('VERIFIED') ||
    normalized.includes('READY') ||
    normalized.includes('COMPLETED') ||
    normalized.includes('SECURED') ||
    normalized.includes('COURT READY')
  ) {
    color = '#10b981';
    bg = 'rgba(16, 185, 129, 0.12)';
    border = 'rgba(16, 185, 129, 0.3)';
  } else if (
    variant === 'warning' ||
    normalized.includes('PENDING') ||
    normalized.includes('TRANSFER') ||
    normalized.includes('REVIEW') ||
    normalized.includes('LEGAL_HOLD')
  ) {
    color = '#ffc176';
    bg = 'rgba(255, 193, 118, 0.12)';
    border = 'rgba(255, 193, 118, 0.3)';
  } else if (
    variant === 'error' ||
    normalized.includes('ALERT') ||
    normalized.includes('CRITICAL') ||
    normalized.includes('MISMATCH') ||
    normalized.includes('TAMPER') ||
    normalized.includes('REJECTED')
  ) {
    color = '#ffb4ab';
    bg = 'rgba(147, 0, 10, 0.35)';
    border = 'rgba(255, 180, 171, 0.4)';
  } else if (normalized.includes('INVESTIGATION') || normalized.includes('OPEN') || normalized.includes('IN_CUSTODY')) {
    color = '#38bdf8';
    bg = 'rgba(56, 189, 248, 0.12)';
    border = 'rgba(56, 189, 248, 0.3)';
  }

  return (
    <span
      className="font-technical-sm"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        padding: '3px 8px',
        borderRadius: '3px',
        backgroundColor: bg,
        color: color,
        border: `1px solid ${border}`,
        fontSize: '11px',
        fontWeight: 600,
        letterSpacing: '0.04em',
      }}
    >
      <span
        style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          backgroundColor: color,
        }}
      />
      {status.replace(/_/g, ' ')}
    </span>
  );
};
