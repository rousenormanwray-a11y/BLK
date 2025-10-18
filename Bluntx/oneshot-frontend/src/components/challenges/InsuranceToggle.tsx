import React from 'react';

interface InsuranceToggleProps {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  stakeAmount: number;
  disabled?: boolean;
}

const InsuranceToggle: React.FC<InsuranceToggleProps> = ({ 
  enabled, 
  onToggle, 
  stakeAmount, 
  disabled = false 
}) => {
  const isEligible = stakeAmount >= 5000;
  const fee = stakeAmount * 0.10; // 10% fee

  if (!isEligible) {
    return (
      <div className="bg-gray-600/20 border border-gray-600 rounded-lg p-4">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 bg-gray-600 rounded-full flex items-center justify-center">
            <span className="text-xs text-gray-400">ℹ</span>
          </div>
          <div>
            <div className="text-sm font-medium text-gray-400">MatchGuard Insurance</div>
            <div className="text-xs text-gray-500">
              Available for stakes ≥₦5,000
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`border rounded-lg p-4 transition-colors ${
      enabled 
        ? 'bg-green-500/20 border-green-500' 
        : 'bg-oneshot-bg border-oneshot-border'
    }`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onToggle(!enabled)}
            disabled={disabled}
            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
              enabled
                ? 'bg-green-500 border-green-500'
                : 'border-oneshot-border hover:border-oneshot-primary'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          >
            {enabled && (
              <span className="text-xs text-black font-bold">✓</span>
            )}
          </button>
          <div>
            <div className="text-sm font-medium text-oneshot-text">
              MatchGuard Insurance
            </div>
            <div className="text-xs text-oneshot-text-muted">
              Premium protection for high-stakes matches
            </div>
          </div>
        </div>
        
        <div className="text-right">
          <div className="text-sm font-medium text-oneshot-text">
            +₦{fee.toLocaleString()}
          </div>
          <div className="text-xs text-oneshot-text-muted">
            (10% fee)
          </div>
        </div>
      </div>

      {enabled && (
        <div className="mt-3 pt-3 border-t border-green-500/30">
          <div className="text-xs text-green-400 space-y-1">
            <div>✓ Guaranteed payout even if dispute arises</div>
            <div>✓ Admin resolves within 6 hours (SLA)</div>
            <div>✓ Available to Premium Members only</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InsuranceToggle;
