import React from 'react';

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: string;
  change?: string;
  isAlert?: boolean;
  statusColor?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  icon,
  change,
  isAlert = false,
  statusColor,
}) => {
  return (
    <div
      style={{
        backgroundColor: '#111827',
        border: isAlert ? '1px solid rgba(244, 63, 94, 0.4)' : '1px solid #1e293b',
        borderRadius: '8px',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: isAlert ? '0 0 20px rgba(244, 63, 94, 0.12)' : 'none',
        transition: 'border-color 0.15s ease',
      }}
    >
      {isAlert && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '3px',
            backgroundColor: '#f43f5e',
          }}
        />
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
        <span className="label-caps" style={{ color: '#87929a', fontSize: '11px' }}>
          {title}
        </span>
        <span
          className="material-symbols-outlined"
          style={{
            color: isAlert ? '#f43f5e' : statusColor || '#38bdf8',
            fontSize: '22px',
          }}
        >
          {icon}
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <span
          style={{
            fontSize: '36px',
            fontWeight: 700,
            color: isAlert ? '#ffb4ab' : '#ffffff',
            letterSpacing: '-0.02em',
            fontFamily: 'Inter, sans-serif',
          }}
        >
          {value}
        </span>
        {change && (
          <span
            className="font-technical-sm"
            style={{
              color: isAlert ? '#ffb4ab' : '#38bdf8',
              fontSize: '11px',
            }}
          >
            {change}
          </span>
        )}
      </div>
    </div>
  );
};
