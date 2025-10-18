import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiService } from '../services/api';

export interface PrizePool {
  id: string;
  tournament_id: number;
  tournament_title: string;
  total_amount: number;
  currency: string;
  distribution_type: 'percentage' | 'fixed' | 'custom';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  created_at: string;
  updated_at: string;
}

export interface PrizeDistribution {
  id: string;
  prize_pool_id: string;
  crew_id: number;
  crew_name: string;
  position: number;
  amount: number;
  percentage: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  payment_method: 'wallet' | 'bank_transfer' | 'crypto' | 'check';
  payment_details: {
    wallet_address?: string;
    bank_account?: string;
    crypto_address?: string;
    check_address?: string;
  };
  transaction_id?: string;
  processed_at?: string;
  created_at: string;
}

export interface PrizeTemplate {
  id: string;
  name: string;
  description: string;
  positions: number;
  distribution_type: 'percentage' | 'fixed';
  distribution_rules: {
    position: number;
    percentage?: number;
    fixed_amount?: number;
  }[];
  is_default: boolean;
  created_at: string;
}

export interface PrizeTransaction {
  id: string;
  prize_distribution_id: string;
  amount: number;
  currency: string;
  transaction_type: 'credit' | 'debit';
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  transaction_hash?: string;
  block_number?: string;
  gas_fee?: number;
  created_at: string;
  completed_at?: string;
}

interface PrizeDistributionContextType {
  // Prize Pools
  prizePools: PrizePool[];
  prizePoolsLoading: boolean;
  prizePoolsError: string | null;
  
  // Prize Distributions
  prizeDistributions: PrizeDistribution[];
  prizeDistributionsLoading: boolean;
  prizeDistributionsError: string | null;
  
  // Prize Templates
  prizeTemplates: PrizeTemplate[];
  prizeTemplatesLoading: boolean;
  prizeTemplatesError: string | null;
  
  // Prize Transactions
  prizeTransactions: PrizeTransaction[];
  prizeTransactionsLoading: boolean;
  prizeTransactionsError: string | null;
  
  // Actions
  createPrizePool: (tournamentId: number, amount: number, distributionType: string) => Promise<void>;
  distributePrizes: (prizePoolId: string, templateId?: string) => Promise<void>;
  processPayment: (distributionId: string, paymentMethod: string, paymentDetails: any) => Promise<void>;
  cancelDistribution: (distributionId: string) => Promise<void>;
  retryFailedPayment: (transactionId: string) => Promise<void>;
  
  // Statistics
  totalPrizePools: number;
  totalDistributed: number;
  pendingDistributions: number;
  completedDistributions: number;
  failedDistributions: number;
}

const PrizeDistributionContext = createContext<PrizeDistributionContextType | undefined>(undefined);

interface PrizeDistributionProviderProps {
  children: ReactNode;
}

export const PrizeDistributionProvider: React.FC<PrizeDistributionProviderProps> = ({ children }) => {
  const [prizePools, setPrizePools] = useState<PrizePool[]>([]);
  const [prizePoolsLoading, setPrizePoolsLoading] = useState(false);
  const [prizePoolsError, setPrizePoolsError] = useState<string | null>(null);
  
  const [prizeDistributions, setPrizeDistributions] = useState<PrizeDistribution[]>([]);
  const [prizeDistributionsLoading, setPrizeDistributionsLoading] = useState(false);
  const [prizeDistributionsError, setPrizeDistributionsError] = useState<string | null>(null);
  
  const [prizeTemplates, setPrizeTemplates] = useState<PrizeTemplate[]>([]);
  const [prizeTemplatesLoading, setPrizeTemplatesLoading] = useState(false);
  const [prizeTemplatesError, setPrizeTemplatesError] = useState<string | null>(null);
  
  const [prizeTransactions, setPrizeTransactions] = useState<PrizeTransaction[]>([]);
  const [prizeTransactionsLoading, setPrizeTransactionsLoading] = useState(false);
  const [prizeTransactionsError, setPrizeTransactionsError] = useState<string | null>(null);

  // Calculate statistics
  const totalPrizePools = prizePools.length;
  const totalDistributed = prizeDistributions
    .filter(d => d.status === 'completed')
    .reduce((sum, d) => sum + d.amount, 0);
  const pendingDistributions = prizeDistributions.filter(d => d.status === 'pending').length;
  const completedDistributions = prizeDistributions.filter(d => d.status === 'completed').length;
  const failedDistributions = prizeDistributions.filter(d => d.status === 'failed').length;

  // Load data
  useEffect(() => {
    const loadData = async () => {
      try {
        setPrizePoolsLoading(true);
        setPrizeDistributionsLoading(true);
        setPrizeTemplatesLoading(true);
        setPrizeTransactionsLoading(true);

        const [poolsResponse, distributionsResponse, templatesResponse, transactionsResponse] = await Promise.all([
          apiService.getPrizePools(),
          apiService.getPrizeDistributions(),
          apiService.getPrizeTemplates(),
          apiService.getPrizeTransactions()
        ]);

        if (poolsResponse.success && poolsResponse.data) {
          setPrizePools(poolsResponse.data);
        }

        if (distributionsResponse.success && distributionsResponse.data) {
          setPrizeDistributions(distributionsResponse.data);
        }

        if (templatesResponse.success && templatesResponse.data) {
          setPrizeTemplates(templatesResponse.data);
        }

        if (transactionsResponse.success && transactionsResponse.data) {
          setPrizeTransactions(transactionsResponse.data);
        }
      } catch (error) {
        console.error('Failed to load prize distribution data:', error);
        setPrizePoolsError('Failed to load prize pools');
        setPrizeDistributionsError('Failed to load prize distributions');
        setPrizeTemplatesError('Failed to load prize templates');
        setPrizeTransactionsError('Failed to load prize transactions');
      } finally {
        setPrizePoolsLoading(false);
        setPrizeDistributionsLoading(false);
        setPrizeTemplatesLoading(false);
        setPrizeTransactionsLoading(false);
      }
    };

    loadData();
  }, []);

  // Create prize pool
  const createPrizePool = async (tournamentId: number, amount: number, distributionType: string) => {
    try {
      const response = await apiService.createPrizePool({
        tournament_id: tournamentId,
        total_amount: amount,
        distribution_type: distributionType
      });

      if (response.success && response.data) {
        setPrizePools(prev => [...prev, response.data]);
      }
    } catch (error) {
      console.error('Failed to create prize pool:', error);
      throw error;
    }
  };

  // Distribute prizes
  const distributePrizes = async (prizePoolId: string, templateId?: string) => {
    try {
      const response = await apiService.distributePrizes({
        prize_pool_id: prizePoolId,
        template_id: templateId
      });

      if (response.success && response.data) {
        setPrizeDistributions(prev => [...prev, ...response.data]);
      }
    } catch (error) {
      console.error('Failed to distribute prizes:', error);
      throw error;
    }
  };

  // Process payment
  const processPayment = async (distributionId: string, paymentMethod: string, paymentDetails: any) => {
    try {
      const response = await apiService.processPrizePayment({
        distribution_id: distributionId,
        payment_method: paymentMethod,
        payment_details: paymentDetails
      });

      if (response.success && response.data) {
        setPrizeDistributions(prev =>
          prev.map(d =>
            d.id === distributionId
              ? { ...d, status: 'processing', payment_method: paymentMethod as any, payment_details: paymentDetails }
              : d
          )
        );
      }
    } catch (error) {
      console.error('Failed to process payment:', error);
      throw error;
    }
  };

  // Cancel distribution
  const cancelDistribution = async (distributionId: string) => {
    try {
      const response = await apiService.cancelPrizeDistribution(distributionId);

      if (response.success) {
        setPrizeDistributions(prev =>
          prev.map(d =>
            d.id === distributionId
              ? { ...d, status: 'failed' }
              : d
          )
        );
      }
    } catch (error) {
      console.error('Failed to cancel distribution:', error);
      throw error;
    }
  };

  // Retry failed payment
  const retryFailedPayment = async (transactionId: string) => {
    try {
      const response = await apiService.retryPrizePayment(transactionId);

      if (response.success && response.data) {
        setPrizeTransactions(prev =>
          prev.map(t =>
            t.id === transactionId
              ? { ...t, status: 'pending' }
              : t
          )
        );
      }
    } catch (error) {
      console.error('Failed to retry payment:', error);
      throw error;
    }
  };

  const value: PrizeDistributionContextType = {
    prizePools,
    prizePoolsLoading,
    prizePoolsError,
    prizeDistributions,
    prizeDistributionsLoading,
    prizeDistributionsError,
    prizeTemplates,
    prizeTemplatesLoading,
    prizeTemplatesError,
    prizeTransactions,
    prizeTransactionsLoading,
    prizeTransactionsError,
    createPrizePool,
    distributePrizes,
    processPayment,
    cancelDistribution,
    retryFailedPayment,
    totalPrizePools,
    totalDistributed,
    pendingDistributions,
    completedDistributions,
    failedDistributions,
  };

  return (
    <PrizeDistributionContext.Provider value={value}>
      {children}
    </PrizeDistributionContext.Provider>
  );
};

export const usePrizeDistribution = () => {
  const context = useContext(PrizeDistributionContext);
  if (context === undefined) {
    throw new Error('usePrizeDistribution must be used within a PrizeDistributionProvider');
  }
  return context;
};
