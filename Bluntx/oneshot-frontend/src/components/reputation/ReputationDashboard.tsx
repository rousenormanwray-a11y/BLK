import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Star, 
  Shield, 
  Warning, 
  TrendUp, 
  TrendDown, 
  Eye, 
  MessageCircle, 
  Clock, 
  Award, 
  AlertTriangle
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
  reputationService, 
  ReputationScore, 
  Rating, 
  ReputationHistory,
  ReputationAnalytics
} from '../../services/reputationService';

interface ReputationDashboardProps {
  className?: string;
}

const ReputationDashboard: React.FC<ReputationDashboardProps> = ({
  className = ''
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'ratings' | 'history' | 'leaderboard' | 'settings'>('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Data states
  const [myReputation, setMyReputation] = useState<ReputationScore | null>(null);
  const [ratingHistory, setRatingHistory] = useState<Rating[]>([]);
  const [reputationHistory, setReputationHistory] = useState<ReputationHistory[]>([]);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<ReputationAnalytics | null>(null);
  
  // Modal states
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [showAppealModal, setShowAppealModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Rating form states
  const [ratingForm, setRatingForm] = useState({
    toUserId: '',
    matchId: '',
    transactionId: '',
    rating: 5,
    category: 'match_performance',
    comment: ''
  });

  // Appeal form states
  const [appealForm, setAppealForm] = useState({
    restrictionType: '',
    reason: '',
    evidence: ''
  });

  // Load data
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    setError('');

    try {
      const [reputationData, ratingsData, historyData, leaderboardData, analyticsData] = await Promise.all([
        reputationService.getMyReputation(),
        reputationService.getRatingHistory('me', 10),
        reputationService.getReputationHistory('me', 20),
        reputationService.getReputationLeaderboard(20),
        reputationService.getReputationAnalytics()
      ]);

      setMyReputation(reputationData);
      setRatingHistory(ratingsData.ratings);
      setReputationHistory(historyData.history);
      setLeaderboard(leaderboardData);
      setAnalytics(analyticsData);
    } catch (error) {
      console.error('Dashboard data load error:', error);
      setError('Failed to load reputation data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitRating = async () => {
    setIsProcessing(true);
    setError('');

    try {
      const result = await reputationService.submitRating(ratingForm);

      if (result.success) {
        alert('Rating submitted successfully!');
        setShowRatingModal(false);
        setRatingForm({
          toUserId: '',
          matchId: '',
          transactionId: '',
          rating: 5,
          category: 'match_performance',
          comment: ''
        });
        loadDashboardData();
      } else {
        setError(result.message || 'Failed to submit rating');
      }
    } catch (error) {
      console.error('Submit rating error:', error);
      setError('Failed to submit rating');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSubmitAppeal = async () => {
    setIsProcessing(true);
    setError('');

    try {
      const result = await reputationService.appealRestriction(appealForm);

      if (result.success) {
        alert('Appeal submitted successfully!');
        setShowAppealModal(false);
        setAppealForm({
          restrictionType: '',
          reason: '',
          evidence: ''
        });
      } else {
        setError(result.message || 'Failed to submit appeal');
      }
    } catch (error) {
      console.error('Submit appeal error:', error);
      setError('Failed to submit appeal');
    } finally {
      setIsProcessing(false);
    }
  };

  const renderOverviewTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">My Reputation</PremiumTypography>

      {/* Reputation Score Card */}
      {myReputation && (
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                <Shield size={32} className="text-oneshot-primary" />
              </div>
              <div>
                <PremiumTypography variant="h2" className="text-oneshot-primary">
                  {reputationService.formatScore(myReputation.overallScore)}
                </PremiumTypography>
                <PremiumTypography variant="h4" className={reputationService.getTrustLevelColor(myReputation.trustLevel)}>
                  {reputationService.getTrustLevelBadge(myReputation.trustLevel)} {myReputation.trustLevel}
                </PremiumTypography>
                <PremiumTypography variant="caption" color="muted">
                  Based on {myReputation.totalRatings} ratings
                </PremiumTypography>
              </div>
            </div>
            
            <div className="text-right">
              <PremiumBadge variant="info">
                {myReputation.badges.length} Badges
              </PremiumBadge>
              {myReputation.warnings > 0 && (
                <PremiumBadge variant="warning" className="mt-2">
                  {myReputation.warnings} Warnings
                </PremiumBadge>
              )}
              {myReputation.strikes > 0 && (
                <PremiumBadge variant="danger" className="mt-2">
                  {myReputation.strikes} Strikes
                </PremiumBadge>
              )}
            </div>
          </div>

          {/* Score Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
            {Object.entries(myReputation.breakdown).map(([key, value]) => (
              <div key={key} className="text-center">
                <PremiumTypography variant="caption" color="muted" className="block mb-1">
                  {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                </PremiumTypography>
                <PremiumTypography variant="h4" className={reputationService.getScoreColor(value)}>
                  {reputationService.formatScore(value)}
                </PremiumTypography>
                <PremiumProgressBar 
                  value={value} 
                  max={100} 
                  size="sm" 
                  className="mt-2"
                />
              </div>
            ))}
          </div>

          {/* Restrictions */}
          {Object.values(myReputation.restrictions).some(restriction => 
            typeof restriction === 'boolean' ? !restriction : restriction > 0
          ) && (
            <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-4">
              <div className="flex items-start space-x-2">
                <AlertTriangle size={20} className="text-orange-500 mt-0.5" />
                <div>
                  <PremiumTypography variant="h5" className="text-orange-500 mb-1">
                    Current Restrictions
                  </PremiumTypography>
                  <PremiumTypography variant="body" className="text-sm">
                    {reputationService.getRestrictionMessage(myReputation.restrictions)}
                  </PremiumTypography>
                </div>
              </div>
            </div>
          )}
        </GlassCard>
      )}

      {/* Recent Activity */}
      {myReputation && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <GlassCard className="p-6">
            <PremiumTypography variant="h4" className="mb-3">Recent Activity</PremiumTypography>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <PremiumTypography variant="body" className="text-sm">Last Match</PremiumTypography>
                <PremiumTypography variant="caption" color="muted">
                  {new Date(myReputation.recentActivity.lastMatch).toLocaleDateString()}
                </PremiumTypography>
              </div>
              <div className="flex items-center justify-between">
                <PremiumTypography variant="body" className="text-sm">Last Rating</PremiumTypography>
                <PremiumTypography variant="caption" color="muted">
                  {new Date(myReputation.recentActivity.lastRating).toLocaleDateString()}
                </PremiumTypography>
              </div>
              <div className="flex items-center justify-between">
                <PremiumTypography variant="body" className="text-sm">Activity Level</PremiumTypography>
                <PremiumBadge 
                  variant={myReputation.recentActivity.activityLevel === 'High' ? 'success' : 
                          myReputation.recentActivity.activityLevel === 'Medium' ? 'warning' : 'danger'}
                >
                  {myReputation.recentActivity.activityLevel}
                </PremiumBadge>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <PremiumTypography variant="h4" className="mb-3">Badges</PremiumTypography>
            <div className="flex flex-wrap gap-2">
              {myReputation.badges.length > 0 ? (
                myReputation.badges.map((badge, index) => (
                  <PremiumBadge key={index} variant="info">
                    {badge}
                  </PremiumBadge>
                ))
              ) : (
                <PremiumTypography variant="body" color="muted" className="text-sm">
                  No badges yet
                </PremiumTypography>
              )}
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <PremiumTypography variant="h4" className="mb-3">Quick Actions</PremiumTypography>
            <div className="space-y-2">
              <AnimatedButton
                onClick={() => setShowRatingModal(true)}
                variant="outline"
                size="sm"
                className="w-full"
              >
                <Star size={16} className="mr-2" />
                Rate Someone
              </AnimatedButton>
              
              {myReputation.restrictions && Object.values(myReputation.restrictions).some(restriction => 
                typeof restriction === 'boolean' ? !restriction : restriction > 0
              ) && (
                <AnimatedButton
                  onClick={() => setShowAppealModal(true)}
                  variant="outline"
                  size="sm"
                  className="w-full"
                >
                  <MessageCircle size={16} className="mr-2" />
                  Appeal Restrictions
                </AnimatedButton>
              )}
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );

  const renderRatingsTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">Rating History</PremiumTypography>
        <AnimatedButton onClick={() => setShowRatingModal(true)}>
          <Star size={20} className="mr-2" />
          Rate Someone
        </AnimatedButton>
      </div>

      <div className="space-y-4">
        {ratingHistory.map((rating) => (
          <GlassCard key={rating.id} className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={16}
                        className={i < rating.rating ? 'text-yellow-500 fill-current' : 'text-gray-400'}
                      />
                    ))}
                  </div>
                  <div>
                    <PremiumTypography variant="h4">
                      {rating.category.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </PremiumTypography>
                    <PremiumTypography variant="caption" color="muted">
                      {new Date(rating.createdAt).toLocaleDateString()}
                    </PremiumTypography>
                  </div>
                </div>
                
                <div className="text-right">
                  <PremiumBadge variant={rating.isVerified ? 'success' : 'warning'}>
                    {rating.isVerified ? 'Verified' : 'Pending'}
                  </PremiumBadge>
                </div>
              </div>

              {rating.comment && (
                <PremiumTypography variant="body" className="text-sm">
                  "{rating.comment}"
                </PremiumTypography>
              )}

              <div className="flex items-center justify-between text-sm">
                <PremiumTypography variant="caption" color="muted">
                  From: User {rating.fromUserId.slice(-6)}
                </PremiumTypography>
                {rating.matchId && (
                  <PremiumTypography variant="caption" color="muted">
                    Match: {rating.matchId.slice(-6)}
                  </PremiumTypography>
                )}
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderHistoryTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">Reputation History</PremiumTypography>

      <div className="space-y-4">
        {reputationHistory.map((entry, index) => (
          <GlassCard key={index} className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  entry.change > 0 ? 'bg-green-500/20' : 
                  entry.change < 0 ? 'bg-red-500/20' : 'bg-gray-500/20'
                }`}>
                  {entry.change > 0 ? (
                    <TrendUp size={20} className="text-green-500" />
                  ) : entry.change < 0 ? (
                    <TrendDown size={20} className="text-red-500" />
                  ) : (
                    <Clock size={20} className="text-gray-500" />
                  )}
                </div>
                <div>
                  <PremiumTypography variant="h4">
                    {reputationService.formatScore(entry.score)}
                  </PremiumTypography>
                  <PremiumTypography variant="body" className="text-sm">
                    {entry.reason}
                  </PremiumTypography>
                  {entry.details && (
                    <PremiumTypography variant="caption" color="muted">
                      {entry.details}
                    </PremiumTypography>
                  )}
                </div>
              </div>
              
              <div className="text-right">
                <PremiumTypography variant="caption" color="muted">
                  {new Date(entry.date).toLocaleDateString()}
                </PremiumTypography>
                {entry.change !== 0 && (
                  <PremiumTypography 
                    variant="body" 
                    className={`text-sm font-medium ${
                      entry.change > 0 ? 'text-green-500' : 'text-red-500'
                    }`}
                  >
                    {entry.change > 0 ? '+' : ''}{entry.change.toFixed(1)}
                  </PremiumTypography>
                )}
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderLeaderboardTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">Reputation Leaderboard</PremiumTypography>

      <div className="space-y-4">
        {leaderboard.map((user, index) => (
          <GlassCard key={user.userId} className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                  <Award size={24} className="text-oneshot-primary" />
                </div>
                <div>
                  <PremiumTypography variant="h4">
                    #{user.rank} {user.username}
                  </PremiumTypography>
                  <PremiumTypography variant="caption" color="muted">
                    {user.totalRatings} ratings
                  </PremiumTypography>
                </div>
              </div>
              
              <div className="text-right">
                <PremiumTypography variant="h4" className="text-oneshot-primary">
                  {reputationService.formatScore(user.reputationScore)}
                </PremiumTypography>
                <PremiumBadge variant="info">
                  {user.trustLevel}
                </PremiumBadge>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderGearTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">Reputation Gear</PremiumTypography>

      <GlassCard className="p-6">
        <PremiumTypography variant="h4" className="mb-4">Notification Preferences</PremiumTypography>
        <div className="space-y-4">
          <label className="flex items-center space-x-2">
            <input type="checkbox" defaultChecked className="rounded border-oneshot-border" />
            <span className="text-sm">Email notifications for reputation changes</span>
          </label>
          <label className="flex items-center space-x-2">
            <input type="checkbox" defaultChecked className="rounded border-oneshot-border" />
            <span className="text-sm">Push notifications for new ratings</span>
          </label>
          <label className="flex items-center space-x-2">
            <input type="checkbox" className="rounded border-oneshot-border" />
            <span className="text-sm">Weekly reputation summary</span>
          </label>
        </div>
      </GlassCard>

      <GlassCard className="p-6">
        <PremiumTypography variant="h4" className="mb-4">Privacy Gear</PremiumTypography>
        <div className="space-y-4">
          <label className="flex items-center space-x-2">
            <input type="checkbox" defaultChecked className="rounded border-oneshot-border" />
            <span className="text-sm">Show reputation score publicly</span>
          </label>
          <label className="flex items-center space-x-2">
            <input type="checkbox" defaultChecked className="rounded border-oneshot-border" />
            <span className="text-sm">Show rating history publicly</span>
          </label>
          <label className="flex items-center space-x-2">
            <input type="checkbox" className="rounded border-oneshot-border" />
            <span className="text-sm">Allow anonymous ratings</span>
          </label>
        </div>
      </GlassCard>
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <PremiumLoadingSpinner size="lg" />
        <span className="ml-3 text-oneshot-text-muted">Loading reputation data...</span>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Tab Navigation */}
      <div className="flex justify-center">
        <div className="flex bg-oneshot-card rounded-lg p-1">
          {[
            { id: 'overview', label: 'Overview', icon: <Shield size={20} /> },
            { id: 'ratings', label: 'Ratings', icon: <Star size={20} /> },
            { id: 'history', label: 'History', icon: <Clock size={20} /> },
            { id: 'leaderboard', label: 'Leaderboard', icon: <Award size={20} /> },
            { id: 'settings', label: 'Gear', icon: <Warning size={20} /> }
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
          {activeTab === 'ratings' && renderRatingsTab()}
          {activeTab === 'history' && renderHistoryTab()}
          {activeTab === 'leaderboard' && renderLeaderboardTab()}
          {activeTab === 'settings' && renderGearTab()}
        </motion.div>
      </AnimatePresence>

      {/* Rating Modal */}
      <PremiumModal
        isOpen={showRatingModal}
        onClose={() => setShowRatingModal(false)}
        title="Rate User"
      >
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">User ID</label>
            <input
              type="text"
              value={ratingForm.toUserId}
              onChange={(e) => setRatingForm(prev => ({ ...prev, toUserId: e.target.value }))}
              className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
              placeholder="Enter user ID"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Rating</label>
            <div className="flex items-center space-x-1">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  onClick={() => setRatingForm(prev => ({ ...prev, rating }))}
                  className={`p-1 ${
                    rating <= ratingForm.rating ? 'text-yellow-500' : 'text-gray-400'
                  }`}
                >
                  <Star size={24} className={rating <= ratingForm.rating ? 'fill-current' : ''} />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Category</label>
            <select
              value={ratingForm.category}
              onChange={(e) => setRatingForm(prev => ({ ...prev, category: e.target.value }))}
              className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
            >
              <option value="match_performance">Match Performance</option>
              <option value="payment_reliability">Payment Reliability</option>
              <option value="communication">Communication</option>
              <option value="sportsmanship">Sportsmanship</option>
              <option value="punctuality">Punctuality</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Comment (Optional)</label>
            <textarea
              value={ratingForm.comment}
              onChange={(e) => setRatingForm(prev => ({ ...prev, comment: e.target.value }))}
              className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
              rows={3}
              placeholder="Share your experience..."
            />
          </div>

          <div className="flex space-x-3">
            <AnimatedButton
              onClick={handleSubmitRating}
              disabled={isProcessing || !ratingForm.toUserId}
              className="flex-1"
            >
              {isProcessing ? (
                <>
                  <PremiumLoadingSpinner size="sm" className="mr-2" />
                  Submitting...
                </>
              ) : (
                <>
                  <Star size={20} className="mr-2" />
                  Submit Rating
                </>
              )}
            </AnimatedButton>
            
            <AnimatedButton
              onClick={() => setShowRatingModal(false)}
              variant="outline"
              className="flex-1"
            >
              Cancel
            </AnimatedButton>
          </div>
        </div>
      </PremiumModal>

      {/* Appeal Modal */}
      <PremiumModal
        isOpen={showAppealModal}
        onClose={() => setShowAppealModal(false)}
        title="Appeal Restrictions"
      >
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">Restriction Type</label>
            <select
              value={appealForm.restrictionType}
              onChange={(e) => setAppealForm(prev => ({ ...prev, restrictionType: e.target.value }))}
              className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
            >
              <option value="">Select restriction type</option>
              <option value="challenge_creation">Challenge Creation</option>
              <option value="challenge_acceptance">Challenge Acceptance</option>
              <option value="selling_items">Selling Items</option>
              <option value="buying_items">Buying Items</option>
              <option value="amount_limit">Amount Limit</option>
              <option value="cooldown_period">Cooldown Period</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Reason for Appeal</label>
            <textarea
              value={appealForm.reason}
              onChange={(e) => setAppealForm(prev => ({ ...prev, reason: e.target.value }))}
              className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
              rows={4}
              placeholder="Explain why you believe this restriction should be lifted..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Evidence (Optional)</label>
            <textarea
              value={appealForm.evidence}
              onChange={(e) => setAppealForm(prev => ({ ...prev, evidence: e.target.value }))}
              className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
              rows={3}
              placeholder="Provide any supporting evidence..."
            />
          </div>

          <div className="flex space-x-3">
            <AnimatedButton
              onClick={handleSubmitAppeal}
              disabled={isProcessing || !appealForm.restrictionType || !appealForm.reason}
              className="flex-1"
            >
              {isProcessing ? (
                <>
                  <PremiumLoadingSpinner size="sm" className="mr-2" />
                  Submitting...
                </>
              ) : (
                <>
                  <MessageCircle size={20} className="mr-2" />
                  Submit Appeal
                </>
              )}
            </AnimatedButton>
            
            <AnimatedButton
              onClick={() => setShowAppealModal(false)}
              variant="outline"
              className="flex-1"
            >
              Cancel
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

export default ReputationDashboard;

