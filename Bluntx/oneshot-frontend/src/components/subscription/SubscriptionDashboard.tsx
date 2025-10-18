import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Crown, 
  Star, 
  CheckCircle, 
  XCircle, 
  WarningCircle,
  CreditCard,
  Calendar,
  Clock,
  TrendUp,
  TrendDown,
  Users,
  GameController,
  ChatCircle,
  ChartBar,
  Palette,
  Microphone,
  User,
  Rocket,
  Shield,
  Headset,
  Trophy,
  Wallet,
  Receipt,
  Download,
  Upload,
  ArrowsClockwise,
  Search,
  Filter,
  Eye,
  EyeSlash,
  Pencil,
  FloppyDisk,
  Trash,
  Plus,
  Minus,
  ArrowRight,
  ArrowLeft,
  Timer,
  Coins,
  HandCoins,
  Building,
  Navigation,
  Zap,
  Sparkle,
  Diamond,
  Fire,
  Lightning
} from 'phosphor-react';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumTypography,
  PremiumLoadingSpinner,
  PremiumBadge,
  PremiumModal,
  PremiumProgressBar
} from '../ui';
import { 
  subscriptionService, 
  SubscriptionTier, 
  UserSubscription, 
  SubscriptionHistory,
  SubscriptionPayment 
} from '../../services/subscriptionService';
import { apiService } from '../../services/api';

interface SubscriptionDashboardProps {
  className?: string;
}

const SubscriptionDashboard: React.FC<SubscriptionDashboardProps> = ({
  className = ''
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'plans' | 'history' | 'usage'>('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Data states
  const [currentSubscription, setCurrentSubscription] = useState<UserSubscription | null>(null);
  const [subscriptionTiers, setSubscriptionTiers] = useState<SubscriptionTier[]>([]);
  const [subscriptionHistory, setSubscriptionHistory] = useState<SubscriptionHistory[]>([]);
  const [subscriptionPayments, setSubscriptionPayments] = useState<SubscriptionPayment[]>([]);
  
  // Modal states
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedTier, setSelectedTier] = useState<SubscriptionTier | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [cancellationReason, setCancellationReason] = useState('');

  // Load data
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    setError('');

    try {
      const [subscription, tiers, history] = await Promise.all([
        subscriptionService.getUserSubscription(),
        Promise.resolve(subscriptionService.getSubscriptionTiers()),
        subscriptionService.getSubscriptionHistory()
      ]);

      setCurrentSubscription(subscription);
      setSubscriptionTiers(tiers);
      setSubscriptionHistory(history);

      if (subscription) {
        const payments = await subscriptionService.getSubscriptionPayments(subscription.id);
        setSubscriptionPayments(payments);
      }
    } catch (error) {
      console.error('Dashboard data load error:', error);
      setError('Failed to load subscription data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubscribe = async (tier: SubscriptionTier) => {
    setSelectedTier(tier);
    setIsProcessing(true);
    setError('');

    try {
      const result = await subscriptionService.subscribeToTier(
        tier.id,
        'card', // Default payment method
        'monthly'
      );

      if (result.success) {
        if (result.paymentUrl) {
          // Redirect to payment URL
          window.open(result.paymentUrl, '_blank');
        } else {
          alert('Subscription activated successfully!');
          await loadDashboardData(); // Refresh data
        }
        setShowUpgradeModal(false);
      } else {
        setError(result.message || 'Failed to subscribe');
      }
    } catch (error) {
      console.error('Subscription error:', error);
      setError('Failed to process subscription');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!currentSubscription) return;

    setIsProcessing(true);
    setError('');

    try {
      const result = await subscriptionService.cancelSubscription(
        currentSubscription.id,
        cancellationReason
      );

      if (result.success) {
        alert('Subscription cancelled successfully!');
        setShowCancelModal(false);
        setCancellationReason('');
        await loadDashboardData(); // Refresh data
      } else {
        setError(result.message || 'Failed to cancel subscription');
      }
    } catch (error) {
      console.error('Cancellation error:', error);
      setError('Failed to cancel subscription');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUpgrade = async (tier: SubscriptionTier) => {
    if (!currentSubscription) return;

    setIsProcessing(true);
    setError('');

    try {
      const result = await subscriptionService.updateSubscription(
        currentSubscription.id,
        tier.id,
        true // Immediate upgrade
      );

      if (result.success) {
        alert('Subscription upgraded successfully!');
        setShowUpgradeModal(false);
        await loadDashboardData(); // Refresh data
      } else {
        setError(result.message || 'Failed to upgrade subscription');
      }
    } catch (error) {
      console.error('Upgrade error:', error);
      setError('Failed to upgrade subscription');
    } finally {
      setIsProcessing(false);
    }
  };

  const renderOverviewTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">Subscription Overview</PremiumTypography>

      {currentSubscription ? (
        <div className="space-y-6">
          {/* Current Subscription Card */}
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                  <Crown size={32} className="text-oneshot-primary" />
                </div>
                <div>
                  <PremiumTypography variant="h4">
                    {currentSubscription.tier.displayName} Plan
                  </PremiumTypography>
                  <PremiumTypography variant="body" color="muted">
                    {subscriptionService.formatPrice(currentSubscription.tier.price)}/month
                  </PremiumTypography>
                </div>
              </div>
              <div className="text-right">
                <PremiumBadge 
                  variant={subscriptionService.getTierBadgeVariant(currentSubscription.tier.name)}
                >
                  {currentSubscription.status}
                </PremiumBadge>
                <div className="mt-2">
                  <PremiumTypography variant="body" className="font-medium">
                    {subscriptionService.getDaysUntilRenewal(currentSubscription.endDate)} days left
                  </PremiumTypography>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div>
                <PremiumTypography variant="caption" color="muted">Start Date</PremiumTypography>
                <PremiumTypography variant="body" className="font-medium">
                  {new Date(currentSubscription.startDate).toLocaleDateString()}
                </PremiumTypography>
              </div>
              <div>
                <PremiumTypography variant="caption" color="muted">End Date</PremiumTypography>
                <PremiumTypography variant="body" className="font-medium">
                  {new Date(currentSubscription.endDate).toLocaleDateString()}
                </PremiumTypography>
              </div>
              <div>
                <PremiumTypography variant="caption" color="muted">Auto Renew</PremiumTypography>
                <PremiumTypography variant="body" className="font-medium">
                  {currentSubscription.autoRenew ? 'Yes' : 'No'}
                </PremiumTypography>
              </div>
            </div>

            <div className="flex space-x-3">
              <AnimatedButton
                onClick={() => setShowUpgradeModal(true)}
                className="flex-1"
              >
                <TrendUp size={20} className="mr-2" />
                Upgrade Plan
              </AnimatedButton>
              
              <AnimatedButton
                onClick={() => setShowCancelModal(true)}
                variant="outline"
                className="flex-1"
              >
                <XCircle size={20} className="mr-2" />
                Cancel Plan
              </AnimatedButton>
            </div>
          </GlassCard>

          {/* Usage Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <GlassCard className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <PremiumTypography variant="caption" color="muted">Challenges Today</PremiumTypography>
                  <PremiumTypography variant="h3" className="text-oneshot-primary">
                    {currentSubscription.usage.challengesToday}
                  </PremiumTypography>
                </div>
                <GameController size={32} className="text-oneshot-primary" />
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <PremiumTypography variant="caption" color="muted">Crew Members</PremiumTypography>
                  <PremiumTypography variant="h3" className="text-oneshot-info">
                    {currentSubscription.usage.crewMembers}
                  </PremiumTypography>
                </div>
                <Users size={32} className="text-oneshot-info" />
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <PremiumTypography variant="caption" color="muted">Feed Posts</PremiumTypography>
                  <PremiumTypography variant="h3" className="text-oneshot-success">
                    {currentSubscription.usage.feedPosts}
                  </PremiumTypography>
                </div>
                <ChatCircle size={32} className="text-oneshot-success" />
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <PremiumTypography variant="caption" color="muted">Boost Credits</PremiumTypography>
                  <PremiumTypography variant="h3" className="text-oneshot-warning">
                    {currentSubscription.tier.boostCredits - currentSubscription.usage.boostCreditsUsed}
                  </PremiumTypography>
                </div>
                <Rocket size={32} className="text-oneshot-warning" />
              </div>
            </GlassCard>
          </div>
        </div>
      ) : (
        <GlassCard className="p-8 text-center">
          <Crown size={64} className="mx-auto mb-4 text-oneshot-primary" />
          <PremiumTypography variant="h4" className="mb-4">
            No Active Subscription
          </PremiumTypography>
          <PremiumTypography variant="body" color="muted" className="mb-6">
            Choose a plan to unlock premium features and enhance your OneShot experience
          </PremiumTypography>
          <AnimatedButton onClick={() => setActiveTab('plans')}>
            <Crown size={20} className="mr-2" />
            View Plans
          </AnimatedButton>
        </GlassCard>
      )}
    </div>
  );

  const renderPlansTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">Choose Your Plan</PremiumTypography>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {subscriptionTiers.map((tier) => (
          <GlassCard 
            key={tier.id} 
            className={`p-6 relative ${tier.isPopular ? 'ring-2 ring-oneshot-primary' : ''}`}
          >
            {tier.isPopular && (
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <PremiumBadge variant="primary">
                  <Star size={16} className="mr-1" />
                  Most Popular
                </PremiumBadge>
              </div>
            )}

            <div className="text-center mb-6">
              <div className="w-16 h-16 mx-auto mb-4 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                {tier.name === 'free' && <Users size={32} className="text-oneshot-primary" />}
                {tier.name === 'pro' && <Crown size={32} className="text-oneshot-primary" />}
                {tier.name === 'elite' && <Diamond size={32} className="text-oneshot-warning" />}
              </div>
              
              <PremiumTypography variant="h4" className="mb-2">
                {tier.displayName}
              </PremiumTypography>
              
              <div className="mb-4">
                <PremiumTypography variant="h2" className="text-oneshot-primary">
                  {subscriptionService.formatPrice(tier.price)}
                </PremiumTypography>
                <PremiumTypography variant="body" color="muted">
                  per month
                </PremiumTypography>
              </div>
              
              <PremiumTypography variant="body" color="muted" className="mb-6">
                {tier.description}
              </PremiumTypography>
            </div>

            <div className="space-y-3 mb-6">
              {tier.features.map((feature) => (
                <div key={feature.id} className="flex items-center space-x-3">
                  <CheckCircle 
                    size={20} 
                    className={`${feature.isIncluded ? 'text-oneshot-success' : 'text-oneshot-text-muted'}`} 
                  />
                  <PremiumTypography 
                    variant="body" 
                    className={`${feature.isIncluded ? '' : 'text-oneshot-text-muted'}`}
                  >
                    {feature.description}
                  </PremiumTypography>
                </div>
              ))}
            </div>

            <AnimatedButton
              onClick={() => {
                if (currentSubscription) {
                  if (tier.price > currentSubscription.tier.price) {
                    handleUpgrade(tier);
                  } else {
                    alert('You can only upgrade to a higher tier');
                  }
                } else {
                  handleSubscribe(tier);
                }
              }}
              className="w-full"
              variant={tier.isPopular ? 'primary' : 'outline'}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <>
                  <PremiumLoadingSpinner size="sm" className="mr-2" />
                  Processing...
                </>
              ) : currentSubscription ? (
                tier.price > currentSubscription.tier.price ? (
                  <>
                    <TrendUp size={20} className="mr-2" />
                    Upgrade
                  </>
                ) : (
                  'Current Plan'
                )
              ) : (
                <>
                  <Crown size={20} className="mr-2" />
                  Get Started
                </>
              )}
            </AnimatedButton>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderHistoryTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">Subscription History</PremiumTypography>

      <div className="space-y-4">
        {subscriptionHistory.map((history) => (
          <GlassCard key={history.id} className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                  <Crown size={24} className="text-oneshot-primary" />
                </div>
                <div>
                  <PremiumTypography variant="h4">
                    {history.tier} Plan
                  </PremiumTypography>
                  <PremiumTypography variant="body" color="muted">
                    {new Date(history.startDate).toLocaleDateString()} - {new Date(history.endDate).toLocaleDateString()}
                  </PremiumTypography>
                </div>
              </div>
              <div className="text-right">
                <PremiumTypography variant="h4" className="text-oneshot-success">
                  {subscriptionService.formatPrice(history.amount)}
                </PremiumTypography>
                <PremiumBadge 
                  variant={
                    history.status === 'active' ? 'success' :
                    history.status === 'cancelled' ? 'danger' :
                    history.status === 'expired' ? 'warning' :
                    'default'
                  }
                >
                  {history.status}
                </PremiumBadge>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderUsageTab = () => {
    if (!currentSubscription) return null;

    return (
      <div className="space-y-6">
        <PremiumTypography variant="h3">Usage & Limits</PremiumTypography>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Daily Usage */}
          <GlassCard className="p-6">
            <PremiumTypography variant="h4" className="mb-4">Daily Usage</PremiumTypography>
            
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <PremiumTypography variant="body" className="font-medium">
                    Challenges
                  </PremiumTypography>
                  <PremiumTypography variant="body">
                    {currentSubscription.usage.challengesToday} / {currentSubscription.tier.maxChallengesPerDay === -1 ? '∞' : currentSubscription.tier.maxChallengesPerDay}
                  </PremiumTypography>
                </div>
                {currentSubscription.tier.maxChallengesPerDay !== -1 && (
                  <PremiumProgressBar
                    value={(currentSubscription.usage.challengesToday / currentSubscription.tier.maxChallengesPerDay) * 100}
                    className="h-2"
                  />
                )}
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <PremiumTypography variant="body" className="font-medium">
                    Feed Posts
                  </PremiumTypography>
                  <PremiumTypography variant="body">
                    {currentSubscription.usage.feedPosts} / {currentSubscription.tier.maxFeedPosts === -1 ? '∞' : currentSubscription.tier.maxFeedPosts}
                  </PremiumTypography>
                </div>
                {currentSubscription.tier.maxFeedPosts !== -1 && (
                  <PremiumProgressBar
                    value={(currentSubscription.usage.feedPosts / currentSubscription.tier.maxFeedPosts) * 100}
                    className="h-2"
                  />
                )}
              </div>
            </div>
          </GlassCard>

          {/* Monthly Usage */}
          <GlassCard className="p-6">
            <PremiumTypography variant="h4" className="mb-4">Monthly Usage</PremiumTypography>
            
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <PremiumTypography variant="body" className="font-medium">
                    Crew Members
                  </PremiumTypography>
                  <PremiumTypography variant="body">
                    {currentSubscription.usage.crewMembers} / {currentSubscription.tier.maxCrewMembers === -1 ? '∞' : currentSubscription.tier.maxCrewMembers}
                  </PremiumTypography>
                </div>
                {currentSubscription.tier.maxCrewMembers !== -1 && (
                  <PremiumProgressBar
                    value={(currentSubscription.usage.crewMembers / currentSubscription.tier.maxCrewMembers) * 100}
                    className="h-2"
                  />
                )}
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <PremiumTypography variant="body" className="font-medium">
                    Boost Credits
                  </PremiumTypography>
                  <PremiumTypography variant="body">
                    {currentSubscription.usage.boostCreditsUsed} / {currentSubscription.tier.boostCredits}
                  </PremiumTypography>
                </div>
                <PremiumProgressBar
                  value={(currentSubscription.usage.boostCreditsUsed / currentSubscription.tier.boostCredits) * 100}
                  className="h-2"
                />
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <PremiumTypography variant="body" className="font-medium">
                    Voice Effects
                  </PremiumTypography>
                  <PremiumTypography variant="body">
                    {currentSubscription.usage.voiceEffectsUsed} / {currentSubscription.tier.voiceEffects ? '10' : '0'}
                  </PremiumTypography>
                </div>
                {currentSubscription.tier.voiceEffects && (
                  <PremiumProgressBar
                    value={(currentSubscription.usage.voiceEffectsUsed / 10) * 100}
                    className="h-2"
                  />
                )}
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <PremiumLoadingSpinner size="lg" />
        <span className="ml-3 text-oneshot-text-muted">Loading subscription data...</span>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Tab Navigation */}
      <div className="flex justify-center">
        <div className="flex bg-oneshot-card rounded-lg p-1">
          {[
            { id: 'overview', label: 'Overview', icon: <Crown size={20} /> },
            { id: 'plans', label: 'Plans', icon: <Star size={20} /> },
            { id: 'history', label: 'History', icon: <Receipt size={20} /> },
            { id: 'usage', label: 'Usage', icon: <ChartBar size={20} /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center px-6 py-3 rounded-md transition-all ${
                activeTab === tab.id
                  ? 'bg-oneshot-primary text-oneshot-bg'
                  : 'text-oneshot-text-muted hover:text-oneshot-text'
              }`}
            >
              {tab.icon}
              <span className="ml-2">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'overview' && renderOverviewTab()}
          {activeTab === 'plans' && renderPlansTab()}
          {activeTab === 'history' && renderHistoryTab()}
          {activeTab === 'usage' && renderUsageTab()}
        </motion.div>
      </AnimatePresence>

      {/* Upgrade Modal */}
      <PremiumModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        title="Upgrade Your Plan"
      >
        <div className="space-y-6">
          <PremiumTypography variant="body" color="muted">
            Choose a plan to unlock more features and enhance your OneShot experience.
          </PremiumTypography>

          <div className="space-y-4">
            {subscriptionTiers
              .filter(tier => tier.price > (currentSubscription?.tier.price || 0))
              .map((tier) => (
                <div key={tier.id} className="p-4 border border-oneshot-border rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <PremiumTypography variant="h4">{tier.displayName}</PremiumTypography>
                      <PremiumTypography variant="body" color="muted">
                        {subscriptionService.formatPrice(tier.price)}/month
                      </PremiumTypography>
                    </div>
                    <AnimatedButton
                      onClick={() => handleUpgrade(tier)}
                      disabled={isProcessing}
                    >
                      {isProcessing ? (
                        <>
                          <PremiumLoadingSpinner size="sm" className="mr-2" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <TrendUp size={20} className="mr-2" />
                          Upgrade
                        </>
                      )}
                    </AnimatedButton>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </PremiumModal>

      {/* Cancel Modal */}
      <PremiumModal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        title="Cancel Subscription"
      >
        <div className="space-y-6">
          <PremiumTypography variant="body" color="muted">
            Are you sure you want to cancel your subscription? You'll lose access to premium features.
          </PremiumTypography>

          <div>
            <label className="block text-sm font-medium mb-2">Reason for cancellation (optional)</label>
            <textarea
              value={cancellationReason}
              onChange={(e) => setCancellationReason(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
              placeholder="Tell us why you're cancelling..."
            />
          </div>

          <div className="flex space-x-3">
            <AnimatedButton
              onClick={handleCancelSubscription}
              disabled={isProcessing}
              className="flex-1"
            >
              {isProcessing ? (
                <>
                  <PremiumLoadingSpinner size="sm" className="mr-2" />
                  Cancelling...
                </>
              ) : (
                <>
                  <XCircle size={20} className="mr-2" />
                  Cancel Subscription
                </>
              )}
            </AnimatedButton>
            
            <AnimatedButton
              onClick={() => setShowCancelModal(false)}
              variant="outline"
              className="flex-1"
            >
              Keep Subscription
            </AnimatedButton>
          </div>
        </div>
      </PremiumModal>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-center">
          {error}
        </div>
      )}
    </div>
  );
};

export default SubscriptionDashboard;
