import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useFeedback } from '../../contexts/FeedbackContext';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard,
  PremiumBadge,
  PremiumLoadingSpinner
} from '../ui';
import { motion } from 'framer-motion';
import { CheckCircle, Clock, Warning, XCircle } from 'phosphor-react';

interface StakeLimit {
  venue_id: string;
  table_id: string;
  min_stake: number;
  max_stake: number;
  daily_limit: number;
  weekly_limit: number;
  monthly_limit: number;
  current_daily_usage: number;
  current_weekly_usage: number;
  current_monthly_usage: number;
  last_updated: string;
}

interface Venue {
  id: string;
  name: string;
  address: string;
  stake_limits: StakeLimit[];
}

interface Table {
  id: string;
  name: string;
  venue_id: string;
  stake_limits: StakeLimit;
}

interface StakeLimitsValidatorProps {
  venueId: string;
  tableId?: string;
  stakeAmount: number;
  onValidationComplete: (isValid: boolean, message?: string) => void;
  showDetails?: boolean;
}

const StakeLimitsValidator: React.FC<StakeLimitsValidatorProps> = ({
  venueId,
  tableId,
  stakeAmount,
  onValidationComplete,
  showDetails = false
}) => {
  const [validationResult, setValidationResult] = useState<{
    isValid: boolean;
    message: string;
    warnings: string[];
    limits: StakeLimit | null;
  } | null>(null);
  
  const { showError } = useFeedback();

  // Fetch venue stake limits
  const { data: venueData, isLoading: venueLoading } = useQuery<Venue>(
    ['venue-stake-limits', venueId],
    async () => {
      const response = await apiService.get(`/venues/${venueId}/stake-limits`);
      return response.data;
    },
    {
      enabled: !!venueId,
    }
  );

  // Fetch table-specific limits if tableId is provided
  const { data: tableData, isLoading: tableLoading } = useQuery<Table>(
    ['table-stake-limits', tableId],
    async () => {
      const response = await apiService.get(`/tables/${tableId}/stake-limits`);
      return response.data;
    },
    {
      enabled: !!tableId,
    }
  );

  // Validate stake amount against limits
  useEffect(() => {
    if (venueData && stakeAmount > 0) {
      const limits = tableData?.stake_limits || venueData.stake_limits[0];
      if (!limits) {
        setValidationResult({
          isValid: false,
          message: 'No stake limits found for this venue/table',
          warnings: [],
          limits: null
        });
        onValidationComplete(false, 'No stake limits found');
        return;
      }

      const warnings: string[] = [];
      let isValid = true;
      let message = '';

      // Check minimum stake
      if (stakeAmount < limits.min_stake) {
        isValid = false;
        message = `Stake amount (₦${stakeAmount.toLocaleString()}) is below minimum (₦${limits.min_stake.toLocaleString()})`;
      }
      // Check maximum stake
      else if (stakeAmount > limits.max_stake) {
        isValid = false;
        message = `Stake amount (₦${stakeAmount.toLocaleString()}) exceeds maximum (₦${limits.max_stake.toLocaleString()})`;
      }
      // Check daily limit
      else if (limits.current_daily_usage + stakeAmount > limits.daily_limit) {
        isValid = false;
        message = `Stake amount would exceed daily limit (₦${limits.daily_limit.toLocaleString()})`;
      }
      // Check weekly limit
      else if (limits.current_weekly_usage + stakeAmount > limits.weekly_limit) {
        isValid = false;
        message = `Stake amount would exceed weekly limit (₦${limits.weekly_limit.toLocaleString()})`;
      }
      // Check monthly limit
      else if (limits.current_monthly_usage + stakeAmount > limits.monthly_limit) {
        isValid = false;
        message = `Stake amount would exceed monthly limit (₦${limits.monthly_limit.toLocaleString()})`;
      }
      else {
        message = 'Stake amount is within limits';
        
        // Add warnings for approaching limits
        const dailyUsagePercent = ((limits.current_daily_usage + stakeAmount) / limits.daily_limit) * 100;
        const weeklyUsagePercent = ((limits.current_weekly_usage + stakeAmount) / limits.weekly_limit) * 100;
        const monthlyUsagePercent = ((limits.current_monthly_usage + stakeAmount) / limits.monthly_limit) * 100;

        if (dailyUsagePercent > 80) {
          warnings.push(`Daily limit usage will be ${dailyUsagePercent.toFixed(1)}%`);
        }
        if (weeklyUsagePercent > 80) {
          warnings.push(`Weekly limit usage will be ${weeklyUsagePercent.toFixed(1)}%`);
        }
        if (monthlyUsagePercent > 80) {
          warnings.push(`Monthly limit usage will be ${monthlyUsagePercent.toFixed(1)}%`);
        }
      }

      setValidationResult({
        isValid,
        message,
        warnings,
        limits
      });

      onValidationComplete(isValid, message);
    }
  }, [venueData, tableData, stakeAmount, onValidationComplete]);

  const getStatusColor = (isValid: boolean) => {
    return isValid ? 'text-green-500 bg-green-500/10' : 'text-red-500 bg-red-500/10';
  };

  const getStatusIcon = (isValid: boolean) => {
    return isValid ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />;
  };

  const getUsageColor = (usage: number, limit: number) => {
    const percentage = (usage / limit) * 100;
    if (percentage >= 90) return 'text-red-500';
    if (percentage >= 80) return 'text-orange-500';
    if (percentage >= 60) return 'text-yellow-500';
    return 'text-green-500';
  };

  const getUsageBarColor = (usage: number, limit: number) => {
    const percentage = (usage / limit) * 100;
    if (percentage >= 90) return 'bg-red-500';
    if (percentage >= 80) return 'bg-orange-500';
    if (percentage >= 60) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  if (venueLoading || tableLoading) {
    return (
      <div className="flex justify-center py-4">
        <PremiumLoadingSpinner />
      </div>
    );
  }

  if (!validationResult) {
    return null;
  }

  return (
    <div className="space-y-4">
      {/* Validation Result */}
      <GlassCard className="p-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-full ${getStatusColor(validationResult.isValid)}`}>
            {getStatusIcon(validationResult.isValid)}
          </div>
          <div className="flex-1">
            <h3 className="font-medium text-oneshot-text">Stake Validation</h3>
            <p className={`text-sm ${validationResult.isValid ? 'text-green-500' : 'text-red-500'}`}>
              {validationResult.message}
            </p>
          </div>
          <PremiumBadge className={getStatusColor(validationResult.isValid)}>
            {validationResult.isValid ? 'Valid' : 'Invalid'}
          </PremiumBadge>
        </div>

        {/* Warnings */}
        {validationResult.warnings.length > 0 && (
          <div className="mt-3 pt-3 border-t border-oneshot-border">
            <div className="flex items-start gap-2">
              <Warning className="w-4 h-4 text-orange-500 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-orange-500 mb-1">Warnings:</p>
                <ul className="text-sm text-oneshot-text-muted space-y-1">
                  {validationResult.warnings.map((warning, index) => (
                    <li key={index}>• {warning}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </GlassCard>

      {/* Detailed Limits (if showDetails is true) */}
      {showDetails && validationResult.limits && (
        <GlassCard className="p-6">
          <h3 className="text-lg font-semibold text-oneshot-text mb-4">Stake Limits Details</h3>
          
          {/* Basic Limits */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <PremiumCard className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-oneshot-text-muted">Minimum Stake</span>
                <span className="font-medium text-oneshot-text">
                  ₦{validationResult.limits.min_stake.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-oneshot-text-muted">Maximum Stake</span>
                <span className="font-medium text-oneshot-text">
                  ₦{validationResult.limits.max_stake.toLocaleString()}
                </span>
              </div>
            </PremiumCard>

            <PremiumCard className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-oneshot-text-muted">Your Stake</span>
                <span className="font-medium text-oneshot-text">
                  ₦{stakeAmount.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-oneshot-text-muted">Status</span>
                <PremiumBadge className={getStatusColor(validationResult.isValid)}>
                  {validationResult.isValid ? 'Within Limits' : 'Exceeds Limits'}
                </PremiumBadge>
              </div>
            </PremiumCard>
          </div>

          {/* Usage Limits */}
          <div className="space-y-4">
            <h4 className="font-medium text-oneshot-text">Usage Limits</h4>
            
            {/* Daily Limit */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-oneshot-text-muted">Daily Limit</span>
                <span className={`font-medium ${getUsageColor(
                  validationResult.limits.current_daily_usage + stakeAmount,
                  validationResult.limits.daily_limit
                )}`}>
                  ₦{(validationResult.limits.current_daily_usage + stakeAmount).toLocaleString()} / ₦{validationResult.limits.daily_limit.toLocaleString()}
                </span>
              </div>
              <div className="w-full bg-oneshot-card rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${getUsageBarColor(
                    validationResult.limits.current_daily_usage + stakeAmount,
                    validationResult.limits.daily_limit
                  )}`}
                  style={{
                    width: `${Math.min(
                      ((validationResult.limits.current_daily_usage + stakeAmount) / validationResult.limits.daily_limit) * 100,
                      100
                    )}%`
                  }}
                />
              </div>
            </div>

            {/* Weekly Limit */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-oneshot-text-muted">Weekly Limit</span>
                <span className={`font-medium ${getUsageColor(
                  validationResult.limits.current_weekly_usage + stakeAmount,
                  validationResult.limits.weekly_limit
                )}`}>
                  ₦{(validationResult.limits.current_weekly_usage + stakeAmount).toLocaleString()} / ₦{validationResult.limits.weekly_limit.toLocaleString()}
                </span>
              </div>
              <div className="w-full bg-oneshot-card rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${getUsageBarColor(
                    validationResult.limits.current_weekly_usage + stakeAmount,
                    validationResult.limits.weekly_limit
                  )}`}
                  style={{
                    width: `${Math.min(
                      ((validationResult.limits.current_weekly_usage + stakeAmount) / validationResult.limits.weekly_limit) * 100,
                      100
                    )}%`
                  }}
                />
              </div>
            </div>

            {/* Monthly Limit */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-oneshot-text-muted">Monthly Limit</span>
                <span className={`font-medium ${getUsageColor(
                  validationResult.limits.current_monthly_usage + stakeAmount,
                  validationResult.limits.monthly_limit
                )}`}>
                  ₦{(validationResult.limits.current_monthly_usage + stakeAmount).toLocaleString()} / ₦{validationResult.limits.monthly_limit.toLocaleString()}
                </span>
              </div>
              <div className="w-full bg-oneshot-card rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${getUsageBarColor(
                    validationResult.limits.current_monthly_usage + stakeAmount,
                    validationResult.limits.monthly_limit
                  )}`}
                  style={{
                    width: `${Math.min(
                      ((validationResult.limits.current_monthly_usage + stakeAmount) / validationResult.limits.monthly_limit) * 100,
                      100
                    )}%`
                  }}
                />
              </div>
            </div>
          </div>

          {/* Last Updated */}
          <div className="mt-4 pt-4 border-t border-oneshot-border">
            <div className="flex items-center gap-2 text-sm text-oneshot-text-muted">
              <Clock className="w-4 h-4" />
              <span>Last updated: {new Date(validationResult.limits.last_updated).toLocaleString()}</span>
            </div>
          </div>
        </GlassCard>
      )}
    </div>
  );
};

export default StakeLimitsValidator;
