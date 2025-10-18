import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ChartBar, CheckCircle, Download, Gear, MagnifyingGlass, Target, UserCircle, XCircle, Clock, Play, Trophy, Question, Globe, Money, Warning } from 'phosphor-react';
import { apiService } from '../../services/api';
import { GlassCard, AnimatedButton, PremiumBadge, PremiumLoadingSpinner } from '../ui';

interface Challenge {
  id: string;
  challenger_id: string;
  opponent_id: string;
  stake_amount: number;
  status: 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled' | 'disputed';
  game_type: string;
  venue_id?: string;
  created_at: string;
  updated_at: string;
  challenger: {
    id: string;
    nickname: string;
    avatar?: string;
    tier: string;
  };
  opponent: {
    id: string;
    nickname: string;
    avatar?: string;
    tier: string;
  };
  venue?: {
    id: string;
    name: string;
    address: string;
  };
  dispute?: {
    id: string;
    reason: string;
    description: string;
    status: 'pending' | 'resolved' | 'dismissed';
    created_at: string;
  };
  result?: {
    winner_id: string;
    challenger_score: number;
    opponent_score: number;
    submitted_at: string;
  };
}

interface ChallengeStats {
  total_challenges: number;
  pending_challenges: number;
  active_challenges: number;
  completed_challenges: number;
  disputed_challenges: number;
  total_stake_amount: number;
  average_stake: number;
  challenges_by_status: Array<{
    status: string;
    count: number;
  }>;
  challenges_by_game_type: Array<{
    game_type: string;
    count: number;
  }>;
  top_venues: Array<{
    venue_name: string;
    challenge_count: number;
  }>;
}

const AdvancedChallengeManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'challenges' | 'disputes' | 'stats' | 'settings'>('challenges');
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled' | 'disputed'>('all');
  const [filterGameType, setFilterGameType] = useState<'all' | '8-ball' | '9-ball' | 'snooker' | 'other'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'created_at' | 'stake_amount' | 'status'>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const queryClient = useQueryClient();

  // Fetch challenges
  const { data: challenges, isLoading: challengesLoading, refetch: refetchChallenges } = useQuery({
    queryKey: ['admin-challenges', filterStatus, filterGameType, searchQuery, sortBy, sortOrder],
    queryFn: () => apiService.get(`/admin/challenges?status=${filterStatus}&game_type=${filterGameType}&search=${searchQuery}&sort=${sortBy}&order=${sortOrder}`),
    select: (response) => response.data?.challenges || []
  });

  // Fetch challenge statistics
  const { data: challengeStats, isLoading: statsLoading } = useQuery({
    queryKey: ['admin-challenge-stats'],
    queryFn: () => apiService.get('/admin/challenges/stats'),
    select: (response) => response.data?.stats
  });

  // Fetch disputes
  const { data: disputes, isLoading: disputesLoading } = useQuery({
    queryKey: ['admin-disputes'],
    queryFn: () => apiService.get('/admin/challenges/disputes'),
    select: (response) => response.data?.disputes || []
  });

  // Update challenge status
  const updateChallengeStatusMutation = useMutation({
    mutationFn: (data: { challengeId: string; status: string; reason?: string }) => 
      apiService.put(`/admin/challenges/${data.challengeId}/status`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-challenges'] });
      queryClient.invalidateQueries({ queryKey: ['admin-challenge-stats'] });
      setSelectedChallenge(null);
    }
  });

  // Resolve dispute
  const resolveDisputeMutation = useMutation({
    mutationFn: (data: { disputeId: string; resolution: string; winnerId?: string }) => 
      apiService.post(`/admin/challenges/disputes/${data.disputeId}/resolve`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-disputes'] });
      queryClient.invalidateQueries({ queryKey: ['admin-challenges'] });
    }
  });

  // Cancel challenge
  const cancelChallengeMutation = useMutation({
    mutationFn: (data: { challengeId: string; reason: string }) => 
      apiService.post(`/admin/challenges/${data.challengeId}/cancel`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-challenges'] });
      queryClient.invalidateQueries({ queryKey: ['admin-challenge-stats'] });
      setSelectedChallenge(null);
    }
  });

  // Export challenges
  const exportChallengesMutation = useMutation({
    mutationFn: (format: 'json' | 'csv') => apiService.get(`/admin/challenges/export?format=${format}&status=${filterStatus}&game_type=${filterGameType}&search=${searchQuery}`),
    onSuccess: (data, format) => {
      const blob = new Blob([JSON.stringify(data)], { 
        type: format === 'json' ? 'application/json' : 'text/csv' 
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `challenges-${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-400';
      case 'accepted': return 'text-blue-400';
      case 'in_progress': return 'text-purple-400';
      case 'completed': return 'text-green-400';
      case 'cancelled': return 'text-gray-400';
      case 'disputed': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return Clock;
      case 'accepted': return CheckCircle;
      case 'in_progress': return Play;
      case 'completed': return Trophy;
      case 'cancelled': return XCircle;
      case 'disputed': return Warning;
      default: return Question;
    }
  };

  const getTierColor = (tier: string) => {
    switch (tier.toLowerCase()) {
      case 'novice': return 'text-gray-400';
      case 'intermediate': return 'text-blue-400';
      case 'advanced': return 'text-purple-400';
      case 'expert': return 'text-yellow-400';
      case 'master': return 'text-orange-400';
      case 'legend': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const renderChallengeCard = (challenge: Challenge) => {
    const StatusIcon = getStatusIcon(challenge.status);
    const statusColor = getStatusColor(challenge.status);
    
    return (
      <GlassCard key={challenge.id} className="p-4 hover:scale-105 transition-transform cursor-pointer" onClick={() => setSelectedChallenge(challenge)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <StatusIcon className={`w-6 h-6 ${statusColor}`} />
            <div>
              <h4 className="font-semibold text-white">
                {challenge.challenger.nickname} vs {challenge.opponent.nickname}
              </h4>
              <p className="text-sm text-oneshot-text-muted">
                {challenge.game_type} • {formatCurrency(challenge.stake_amount)}
              </p>
              <div className="flex items-center space-x-4 text-xs text-oneshot-text-muted">
                <span>{formatDate(challenge.created_at)}</span>
                <span>{formatTime(challenge.created_at)}</span>
                {challenge.venue && <span>{challenge.venue.name}</span>}
                {challenge.dispute && <span className="text-red-400">Disputed</span>}
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <PremiumBadge 
              variant={challenge.status === 'completed' ? 'success' : challenge.status === 'disputed' ? 'danger' : 'neutral'}
              className="text-xs"
            >
              {challenge.status}
            </PremiumBadge>
          </div>
        </div>
      </GlassCard>
    );
  };

  const renderStatsCard = (title: string, value: string | number, icon: React.ComponentType<any>, color: string = 'text-white') => (
    <GlassCard className="p-6 text-center">
      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center mx-auto mb-3">
        {React.createElement(icon, { className: "w-6 h-6 text-white" })}
      </div>
      <div className={`text-2xl font-bold ${color}`}>{value}</div>
      <div className="text-sm text-oneshot-text-muted">{title}</div>
    </GlassCard>
  );

  const renderChallengeDetailModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <GlassCard className="max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-white">Challenge Details</h3>
            <AnimatedButton
              variant="secondary"
              onClick={() => setSelectedChallenge(null)}
            >
              <XCircle className="w-4 h-4" />
            </AnimatedButton>
          </div>
          
          {selectedChallenge && (
            <div className="space-y-6">
              {/* Challenge Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <GlassCard className="p-4">
                  <h4 className="font-semibold text-white mb-3">Challenge Information</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">ID:</span>
                      <span className="text-white">#{selectedChallenge.id.slice(-8)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Game Type:</span>
                      <span className="text-white">{selectedChallenge.game_type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Stake:</span>
                      <span className="text-white">{formatCurrency(selectedChallenge.stake_amount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Status:</span>
                      <span className={`${getStatusColor(selectedChallenge.status)}`}>
                        {selectedChallenge.status}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Created:</span>
                      <span className="text-white">{formatDate(selectedChallenge.created_at)}</span>
                    </div>
                  </div>
                </GlassCard>

                <GlassCard className="p-4">
                  <h4 className="font-semibold text-white mb-3">Venue Information</h4>
                  {selectedChallenge.venue ? (
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-oneshot-text-muted">Name:</span>
                        <span className="text-white">{selectedChallenge.venue.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-oneshot-text-muted">Address:</span>
                        <span className="text-white">{selectedChallenge.venue.address}</span>
                      </div>
                    </div>
                  ) : (
                    <p className="text-oneshot-text-muted">No venue specified</p>
                  )}
                </GlassCard>
              </div>

              {/* Players */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <GlassCard className="p-4">
                  <h4 className="font-semibold text-white mb-3">Challenger</h4>
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center">
                      {selectedChallenge.challenger.avatar ? (
                        <img 
                          src={selectedChallenge.challenger.avatar} 
                          alt={selectedChallenge.challenger.nickname}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      ) : (
                        <UserCircle className="w-8 h-8 text-white" />
                      )}
                    </div>
                    <div>
                      <h5 className="font-semibold text-white">{selectedChallenge.challenger.nickname}</h5>
                      <p className={`text-sm ${getTierColor(selectedChallenge.challenger.tier)}`}>
                        {selectedChallenge.challenger.tier}
                      </p>
                    </div>
                  </div>
                </GlassCard>

                <GlassCard className="p-4">
                  <h4 className="font-semibold text-white mb-3">Opponent</h4>
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center">
                      {selectedChallenge.opponent.avatar ? (
                        <img 
                          src={selectedChallenge.opponent.avatar} 
                          alt={selectedChallenge.opponent.nickname}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      ) : (
                        <UserCircle className="w-8 h-8 text-white" />
                      )}
                    </div>
                    <div>
                      <h5 className="font-semibold text-white">{selectedChallenge.opponent.nickname}</h5>
                      <p className={`text-sm ${getTierColor(selectedChallenge.opponent.tier)}`}>
                        {selectedChallenge.opponent.tier}
                      </p>
                    </div>
                  </div>
                </GlassCard>
              </div>

              {/* Result */}
              {selectedChallenge.result && (
                <GlassCard className="p-4">
                  <h4 className="font-semibold text-white mb-3">Match Result</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Winner:</span>
                      <span className="text-white">
                        {selectedChallenge.result.winner_id === selectedChallenge.challenger_id 
                          ? selectedChallenge.challenger.nickname 
                          : selectedChallenge.opponent.nickname}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Score:</span>
                      <span className="text-white">
                        {selectedChallenge.challenger.nickname} {selectedChallenge.result.challenger_score} - {selectedChallenge.result.opponent_score} {selectedChallenge.opponent.nickname}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Submitted:</span>
                      <span className="text-white">{formatDate(selectedChallenge.result.submitted_at)}</span>
                    </div>
                  </div>
                </GlassCard>
              )}

              {/* Dispute */}
              {selectedChallenge.dispute && (
                <GlassCard className="p-4">
                  <h4 className="font-semibold text-white mb-3">Dispute Information</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Reason:</span>
                      <span className="text-white">{selectedChallenge.dispute.reason}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Status:</span>
                      <span className={`${getStatusColor(selectedChallenge.dispute.status)}`}>
                        {selectedChallenge.dispute.status}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Created:</span>
                      <span className="text-white">{formatDate(selectedChallenge.dispute.created_at)}</span>
                    </div>
                    <div className="mt-3">
                      <span className="text-oneshot-text-muted">Description:</span>
                      <p className="text-white bg-oneshot-card p-3 rounded-lg mt-1">
                        {selectedChallenge.dispute.description}
                      </p>
                    </div>
                  </div>
                </GlassCard>
              )}

              {/* Actions */}
              <div className="flex items-center justify-end space-x-3">
                {selectedChallenge.status === 'pending' && (
                  <AnimatedButton
                    variant="secondary"
                    onClick={() => cancelChallengeMutation.mutate({
                      challengeId: selectedChallenge.id,
                      reason: 'Admin cancellation'
                    })}
                    disabled={cancelChallengeMutation.isPending}
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Cancel Challenge
                  </AnimatedButton>
                )}
                
                {selectedChallenge.status === 'disputed' && selectedChallenge.dispute?.status === 'pending' && (
                  <AnimatedButton
                    variant="primary"
                    onClick={() => resolveDisputeMutation.mutate({
                      disputeId: selectedChallenge.dispute!.id,
                      resolution: 'Dispute resolved by admin',
                      winnerId: selectedChallenge.challenger_id
                    })}
                    disabled={resolveDisputeMutation.isPending}
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Resolve Dispute
                  </AnimatedButton>
                )}
              </div>
            </div>
          )}
        </div>
      </GlassCard>
    </div>
  );

  if (challengesLoading) {
    return (
      <div className="min-h-screen bg-oneshot-bg p-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-center py-8">
            <PremiumLoadingSpinner />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-oneshot-bg p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Advanced Challenge Management</h1>
              <p className="text-oneshot-text-muted">Monitor and manage all platform challenges</p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-2xl font-bold text-white">{challenges?.length || 0}</div>
                <div className="text-sm text-oneshot-text-muted">Total Challenges</div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-red-400">{disputes?.length || 0}</div>
                <div className="text-sm text-oneshot-text-muted">Active Disputes</div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 mb-6 bg-oneshot-card rounded-lg p-1">
          {[
            { key: 'challenges', label: 'Challenges', icon: Target },
            { key: 'disputes', label: 'Disputes', icon: Warning },
            { key: 'stats', label: 'Statistics', icon: ChartBar },
            { key: 'settings', label: 'Gear', icon: Gear }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all ${
                activeTab === tab.key
                  ? 'bg-oneshot-primary text-black font-semibold'
                  : 'text-oneshot-text-muted hover:text-white hover:bg-oneshot-card-light'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="space-y-6">
          {activeTab === 'challenges' && (
            <div>
              {/* Filters */}
              <div className="flex flex-wrap gap-4 mb-6">
                {/* Status Filter */}
                <div className="flex space-x-1 bg-oneshot-card rounded-lg p-1">
                  {[
                    { key: 'all', label: 'All', icon: Globe },
                    { key: 'pending', label: 'Pending', icon: Clock },
                    { key: 'accepted', label: 'Accepted', icon: CheckCircle },
                    { key: 'in_progress', label: 'In Progress', icon: Play },
                    { key: 'completed', label: 'Completed', icon: Trophy },
                    { key: 'cancelled', label: 'Cancelled', icon: XCircle },
                    { key: 'disputed', label: 'Disputed', icon: Warning }
                  ].map((filter) => (
                    <button
                      key={filter.key}
                      onClick={() => setFilterStatus(filter.key as any)}
                      className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-all text-sm ${
                        filterStatus === filter.key
                          ? 'bg-oneshot-primary text-black font-semibold'
                          : 'text-oneshot-text-muted hover:text-white hover:bg-oneshot-card-light'
                      }`}
                    >
                      <filter.icon className="w-4 h-4" />
                      <span>{filter.label}</span>
                    </button>
                  ))}
                </div>

                {/* Game Type Filter */}
                <div className="flex space-x-1 bg-oneshot-card rounded-lg p-1">
                  {[
                    { key: 'all', label: 'All Games', icon: Globe },
                    { key: '8-ball', label: '8-Ball', icon: Target },
                    { key: '9-ball', label: '9-Ball', icon: Target },
                    { key: 'snooker', label: 'Snooker', icon: Target },
                    { key: 'other', label: 'Other', icon: Target }
                  ].map((filter) => (
                    <button
                      key={filter.key}
                      onClick={() => setFilterGameType(filter.key as any)}
                      className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-all text-sm ${
                        filterGameType === filter.key
                          ? 'bg-oneshot-primary text-black font-semibold'
                          : 'text-oneshot-text-muted hover:text-white hover:bg-oneshot-card-light'
                      }`}
                    >
                      <filter.icon className="w-4 h-4" />
                      <span>{filter.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Search and Sort */}
              <div className="flex items-center space-x-4 mb-6">
                <div className="relative flex-1">
                  <MagnifyingGlass className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-oneshot-text-muted" />
                  <input
                    type="text"
                    placeholder="Search challenges..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                  />
                </div>
                
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="px-3 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white"
                >
                  <option value="created_at">Sort by Date</option>
                  <option value="stake_amount">Sort by Stake</option>
                  <option value="status">Sort by Status</option>
                </select>
                
                <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value as any)}
                  className="px-3 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white"
                >
                  <option value="desc">Descending</option>
                  <option value="asc">Ascending</option>
                </select>
              </div>

              {/* Challenges List */}
              <div className="space-y-4">
                {challenges && challenges.length > 0 ? (
                  challenges.map(renderChallengeCard)
                ) : (
                  <GlassCard className="p-8 text-center">
                    <Target className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                    <h4 className="text-lg font-semibold text-white mb-2">No Challenges Found</h4>
                    <p className="text-oneshot-text-muted">No challenges match your current filters.</p>
                  </GlassCard>
                )}
              </div>
            </div>
          )}

          {activeTab === 'disputes' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Active Disputes</h3>
              {disputesLoading ? (
                <div className="flex justify-center py-8">
                  <PremiumLoadingSpinner />
                </div>
              ) : disputes && disputes.length > 0 ? (
                <div className="space-y-4">
                  {disputes.map((dispute: any) => (
                    <GlassCard key={dispute.id} className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <Warning className="w-6 h-6 text-red-400" />
                          <div>
                            <h4 className="font-semibold text-white">Dispute #{dispute.id.slice(-8)}</h4>
                            <p className="text-sm text-oneshot-text-muted">{dispute.reason}</p>
                            <div className="flex items-center space-x-4 text-xs text-oneshot-text-muted">
                              <span>{formatDate(dispute.created_at)}</span>
                              <span>Challenge: {dispute.challenge_id.slice(-8)}</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <PremiumBadge variant="danger" className="text-xs">
                            {dispute.status}
                          </PremiumBadge>
                          
                          <AnimatedButton
                            variant="primary"
                            onClick={() => resolveDisputeMutation.mutate({
                              disputeId: dispute.id,
                              resolution: 'Dispute resolved by admin'
                            })}
                            className="px-3 py-1 text-xs"
                            disabled={resolveDisputeMutation.isPending}
                          >
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Resolve
                          </AnimatedButton>
                        </div>
                      </div>
                    </GlassCard>
                  ))}
                </div>
              ) : (
                <GlassCard className="p-8 text-center">
                  <Warning className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-white mb-2">No Active Disputes</h4>
                  <p className="text-oneshot-text-muted">All disputes have been resolved!</p>
                </GlassCard>
              )}
            </div>
          )}

          {activeTab === 'stats' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Challenge Statistics</h3>
              {statsLoading ? (
                <div className="flex justify-center py-8">
                  <PremiumLoadingSpinner />
                </div>
              ) : challengeStats ? (
                <div className="space-y-6">
                  {/* Overview Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {renderStatsCard('Total Challenges', challengeStats.total_challenges, Target)}
                    {renderStatsCard('Pending', challengeStats.pending_challenges, Clock, 'text-yellow-400')}
                    {renderStatsCard('Active', challengeStats.active_challenges, Play, 'text-blue-400')}
                    {renderStatsCard('Completed', challengeStats.completed_challenges, Trophy, 'text-green-400')}
                    {renderStatsCard('Disputed', challengeStats.disputed_challenges, Warning, 'text-red-400')}
                    {renderStatsCard('Total Stake', formatCurrency(challengeStats.total_stake_amount), Money, 'text-green-400')}
                    {renderStatsCard('Average Stake', formatCurrency(challengeStats.average_stake), Money, 'text-blue-400')}
                  </div>

                  {/* Status Breakdown */}
                  <GlassCard className="p-6">
                    <h4 className="text-lg font-semibold text-white mb-4">Challenges by Status</h4>
                    <div className="space-y-3">
                      {challengeStats.challenges_by_status.map((status: any, index: number) => (
                        <div key={index} className="flex items-center justify-between">
                          <span className="text-oneshot-text-muted capitalize">{status.status}</span>
                          <div className="flex items-center space-x-2">
                            <div className="w-20 bg-oneshot-card rounded-full h-2">
                              <div 
                                className="bg-gradient-to-r from-oneshot-primary to-oneshot-accent h-2 rounded-full"
                                style={{ width: `${(status.count / Math.max(...challengeStats.challenges_by_status.map((s: any) => s.count))) * 100}%` }}
                              ></div>
                            </div>
                            <span className="text-white font-semibold w-8 text-right">{status.count}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </GlassCard>
                </div>
              ) : (
                <GlassCard className="p-8 text-center">
                  <ChartBar className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-white mb-2">No Statistics Available</h4>
                  <p className="text-oneshot-text-muted">Challenge statistics will appear here once challenges are created.</p>
                </GlassCard>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Challenge Gear</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <GlassCard className="p-6">
                  <div className="text-center">
                    <Download className="w-12 h-12 text-oneshot-primary mx-auto mb-4" />
                    <h4 className="text-lg font-semibold text-white mb-2">Export Challenges</h4>
                    <p className="text-oneshot-text-muted mb-4">Export challenge data for analysis.</p>
                    <div className="flex space-x-2">
                      <AnimatedButton
                        variant="primary"
                        onClick={() => exportChallengesMutation.mutate('json')}
                        className="px-3 py-1 text-sm"
                        disabled={exportChallengesMutation.isPending}
                      >
                        <Download className="w-4 h-4 mr-1" />
                        JSON
                      </AnimatedButton>
                      
                      <AnimatedButton
                        variant="secondary"
                        onClick={() => exportChallengesMutation.mutate('csv')}
                        className="px-3 py-1 text-sm"
                        disabled={exportChallengesMutation.isPending}
                      >
                        <Download className="w-4 h-4 mr-1" />
                        CSV
                      </AnimatedButton>
                    </div>
                  </div>
                </GlassCard>

                <GlassCard className="p-6">
                  <div className="text-center">
                    <Gear className="w-12 h-12 text-oneshot-accent mx-auto mb-4" />
                    <h4 className="text-lg font-semibold text-white mb-2">Challenge Rules</h4>
                    <p className="text-oneshot-text-muted mb-4">Configure challenge rules and limits.</p>
                    <AnimatedButton
                      variant="secondary"
                      className="px-3 py-1 text-sm"
                    >
                      <Gear className="w-4 h-4 mr-1" />
                      Configure
                    </AnimatedButton>
                  </div>
                </GlassCard>
              </div>
            </div>
          )}
        </div>

        {/* Challenge Detail Modal */}
        {selectedChallenge && renderChallengeDetailModal()}
      </div>
    </div>
  );
};

export default AdvancedChallengeManagement;

