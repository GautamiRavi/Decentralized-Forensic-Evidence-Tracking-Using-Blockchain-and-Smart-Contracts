import React from 'react';

interface PipelineStepperProps {
  currentStep: number; // 1 to 5
  isError?: boolean;
}

export const PipelineStepper: React.FC<PipelineStepperProps> = ({
  currentStep = 3,
  isError = false,
}) => {
  const steps = [
    { num: 1, label: 'Retrieve Object', icon: 'cloud_download' },
    { num: 2, label: 'Decrypt Container', icon: 'lock_open' },
    { num: 3, label: 'Calculate SHA-256', icon: 'calculate' },
    { num: 4, label: 'Compare Hash', icon: 'compare_arrows' },
    { num: 5, label: 'Verification Result', icon: 'fact_check' },
  ];

  return (
    <div
      style={{
        backgroundColor: '#111827',
        border: '1px solid #1e293b',
        borderRadius: '8px',
        padding: '20px',
        overflowX: 'auto',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', borderBottom: '1px solid #1e293b', paddingBottom: '8px' }}>
        <span className="material-symbols-outlined" style={{ color: '#38bdf8' }}>
          route
        </span>
        <h3 className="label-caps" style={{ color: '#ffffff', letterSpacing: '0.1em' }}>
          Cryptographic Verification Pipeline
        </h3>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minWidth: '640px', padding: '0 16px' }}>
        {steps.map((step, idx) => {
          const isDone = step.num < currentStep;
          const isActive = step.num === currentStep;
          const isFailed = isActive && isError;

          let borderColor = '#374151';
          let iconColor = '#87929a';
          let bg = '#07111f';
          let labelColor = '#87929a';

          if (isDone) {
            borderColor = '#10b981';
            iconColor = '#10b981';
            labelColor = '#dee3e8';
          } else if (isFailed) {
            borderColor = '#f43f5e';
            iconColor = '#f43f5e';
            labelColor = '#f43f5e';
          } else if (isActive) {
            borderColor = '#38bdf8';
            iconColor = '#38bdf8';
            labelColor = '#38bdf8';
          }

          return (
            <React.Fragment key={step.num}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', width: '100px' }}>
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '6px',
                    border: `2px solid ${borderColor}`,
                    backgroundColor: bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: isActive ? '0 0 15px rgba(56, 189, 248, 0.2)' : 'none',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <span className="material-symbols-outlined" style={{ color: iconColor, fontSize: '22px' }}>
                    {isDone ? 'check' : step.icon}
                  </span>
                </div>
                <span
                  className="font-technical-sm"
                  style={{
                    fontSize: '11px',
                    color: labelColor,
                    textAlign: 'center',
                    fontWeight: isActive || isDone ? 600 : 400,
                  }}
                >
                  {step.label}
                </span>
              </div>

              {idx < steps.length - 1 && (
                <div
                  style={{
                    flex: 1,
                    height: '2px',
                    backgroundColor: step.num < currentStep ? '#10b981' : '#374151',
                    margin: '0 8px',
                    marginBottom: '24px',
                    borderTop: step.num >= currentStep ? '2px dashed #374151' : 'none',
                  }}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
