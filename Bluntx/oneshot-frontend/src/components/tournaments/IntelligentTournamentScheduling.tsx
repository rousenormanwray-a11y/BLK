// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle, Eye, GameController, Gear, Plus, Target, TrendUp, XCircle, Calendar } from 'phosphor-react';
import { apiService } from '../../services/api';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard, 
  PremiumBadge,
  PremiumLoadingSpinner 
} from '../ui';

interface ScheduleConflict {
  id: string;
  type: 'venue' | 'player' | 'table' | 'time';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  affected_entities: string[];
  suggested_resolution: string;
  auto_resolvable: boolean;
}

interface ScheduleOptimization {
  id: string;
  type: 'efficiency' | 'fairness' | 'venue_utilization' | 'player_preference';
  description: string;
  impact_score: number;
  implementation_effort: 'low' | 'medium' | 'high';
  estimated_benefit: string;
  auto_apply: boolean;
}

interface TournamentSchedule {
  id: string;
  tournament_id: string;
  tournament_name: string;
  venue_id: string;
  venue_name: string;
  start_date: string;
  end_date: string;
  total_duration: number;
  matches: Array<{
    id: string;
    round: number;
    player1: string;
    player2: string;
    scheduled_time: string;
    estimated_duration: number;
    table_id: string;
    status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
    conflicts: ScheduleConflict[];
    optimizations: ScheduleOptimization[];
  }>;
  conflicts: ScheduleConflict[];
  optimizations: ScheduleOptimization[];
  efficiency_score: number;
  fairness_score: number;
  venue_utilization: number;
  player_satisfaction: number;
  created_at: string;
  updated_at: string;
}

interface SchedulingPreferences {
  venue_id: string;
  preferred_days: string[];
  preferred_times: string[];
  max_daily_matches: number;
  break_duration: number;
  buffer_time: number;
  consider_player_preferences: boolean;
  consider_venue_capacity: boolean;
  consider_travel_time: boolean;
  auto_resolve_conflicts: boolean;
  optimization_priority: 'efficiency' | 'fairness' | 'venue_utilization' | 'player_satisfaction';
}

const IntelligentTournamentScheduling: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'schedule' | 'conflicts' | 'optimizations' | 'preferences'>('overview');
  const [selectedTournament, setSelectedTournament] = useState<string | null>(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showPreferencesModal, setShowPreferencesModal] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<any>(null);
  const [preferences, setPreferences] = useState<SchedulingPreferences>({
    venue_id: '',
    preferred_days: [],
    preferred_times: [],
    max_daily_matches: 8,
    break_duration: 15,
    buffer_time: 30,
    consider_player_preferences: true,
    consider_venue_capacity: true,
    consider_travel_time: true,
    auto_resolve_conflicts: false,
    optimization_priority: 'efficiency'
  });
  const queryClient = useQueryClient();

  // Fetch tournament schedules
  const { data: schedules, isLoading } = useQuery({
    queryKey: ['tournament-schedules', selectedTournament],
    queryFn: async () => {
      const response = await apiService.get('/tournaments/schedules', {
        params: { tournament_id: selectedTournament }
      });
      return response.data || [];
    }
  });

  // Fetch tournaments for selection
  const { data: tournaments } = useQuery({
    queryKey: ['tournaments-list'],
    queryFn: async () => {
      const response = await apiService.get('/tournaments');
      return response.data || [];
    }
  });

  // Generate schedule mutation
  const generateScheduleMutation = useMutation({
    mutationFn: ({ tournamentId, preferences }: { tournamentId: string, preferences: SchedulingPreferences }) => 
      apiService.post(`/tournaments/${tournamentId}/generate-schedule`, preferences),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tournament-schedules'] });
      setShowScheduleModal(false);
    }
  });

  // Resolve conflict mutation
  const resolveConflictMutation = useMutation({
    mutationFn: ({ scheduleId, conflictId, resolution }: { scheduleId: string, conflictId: string, resolution: string }) => 
      apiService.post(`/tournaments/schedules/${scheduleId}/conflicts/${conflictId}/resolve`, { resolution }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tournament-schedules'] });
    }
  });

  // Apply optimization mutation
  const applyOptimizationMutation = useMutation({
    mutationFn: ({ scheduleId, optimizationId }: { scheduleId: string, optimizationId: string }) => 
      apiService.post(`/tournaments/schedules/${scheduleId}/optimizations/${optimizationId}/apply`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tournament-schedules'] });
    }
  });

  const handleGenerateSchedule = () => {
    if (selectedTournament) {
      generateScheduleMutation.mutate({ tournamentId: selectedTournament, preferences });
    }
  };

  const handleResolveConflict = (scheduleId: string, conflictId: string, resolution: string) => {
    resolveConflictMutation.mutate({ scheduleId, conflictId, resolution });
  };

  const handleApplyOptimization = (scheduleId: string, optimizationId: string) => {
    applyOptimizationMutation.mutate({ scheduleId, optimizationId });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const getConflictColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-500/20 text-red-400 border-red-500/40';
      case 'high': return 'bg-orange-500/20 text-orange-400 border-orange-500/40';
      case 'medium': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40';
      case 'low': return 'bg-blue-500/20 text-blue-400 border-blue-500/40';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/40';
    }
  };

  const getOptimizationColor = (type: string) => {
    switch (type) {
      case 'efficiency': return 'bg-green-500/20 text-green-400 border-green-500/40';
      case 'fairness': return 'bg-blue-500/20 text-blue-400 border-blue-500/40';
      case 'venue_utilization': return 'bg-purple-500/20 text-purple-400 border-purple-500/40';
      case 'player_preference': return 'bg-pink-500/20 text-pink-400 border-pink-500/40';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/40';
    }
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Schedule Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Matches</p>
              <p className="text-2xl font-bold text-white">
                {schedules?.reduce((total: number, schedule: TournamentSchedule) => 
                  total + schedule.matches.length, 0) || 0}
              </p>
            </div>
            <GameController className="w-8 h-8 text-blue-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Active Conflicts</p>
              <p className="text-2xl font-bold text-white">
                {schedules?.reduce((total: number, schedule: TournamentSchedule) => 
                  total + schedule.conflicts.length, 0) || 0}
              </p>
            </div>
            <XCircle className="w-8 h-8 text-red-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Optimizations</p>
              <p className="text-2xl font-bold text-white">
                {schedules?.reduce((total: number, schedule: TournamentSchedule) => 
                  total + schedule.optimizations.length, 0) || 0}
              </p>
            </div>
            <Target className="w-8 h-8 text-green-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Efficiency Score</p>
              <p className="text-2xl font-bold text-white">
                {schedules?.length > 0 ? 
                  Math.round(schedules.reduce((total: number, schedule: TournamentSchedule) => 
                    total + schedule.efficiency_score, 0) / schedules.length) : 0}/100
              </p>
            </div>
            <TrendUp className="w-8 h-8 text-purple-400" />
          </div>
        </GlassCard>
      </div>

      {/* Schedule Summary */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Schedule Summary</h3>
        <div className="space-y-4">
          {schedules?.map((schedule: TournamentSchedule) => (
            <div key={schedule.id} className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg">
              <div className="flex-1">
                <h4 className="text-white font-medium">{schedule.tournament_name}</h4>
                <p className="text-gray-400 text-sm">
                  {formatDate(schedule.start_date)} - {formatDate(schedule.end_date)}
                </p>
                <p className="text-gray-400 text-sm">
                  {schedule.matches.length} matches • {formatDuration(schedule.total_duration)}
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-center">
                  <p className="text-white font-semibold">{schedule.efficiency_score}/100</p>
                  <p className="text-gray-400 text-xs">Efficiency</p>
                </div>
                <div className="text-center">
                  <p className="text-white font-semibold">{schedule.fairness_score}/100</p>
                  <p className="text-gray-400 text-xs">Fairness</p>
                </div>
                <div className="text-center">
                  <p className="text-white font-semibold">{schedule.venue_utilization}%</p>
                  <p className="text-gray-400 text-xs">Utilization</p>
                </div>
                <AnimatedButton
                  onClick={() => setSelectedMatch(schedule)}
                  size="sm"
                  variant="secondary"
                >
                  <Eye className="w-4 h-4" />
                </AnimatedButton>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Quick Actions */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          <AnimatedButton
            onClick={() => setShowScheduleModal(true)}
            className="flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Generate Schedule</span>
          </AnimatedButton>
          <AnimatedButton
            onClick={() => setShowPreferencesModal(true)}
            variant="secondary"
            className="flex items-center space-x-2"
          >
            <Gear className="w-4 h-4" />
            <span>Preferences</span>
          </AnimatedButton>
          <AnimatedButton
            onClick={() => setActiveTab('conflicts')}
            variant="secondary"
            className="flex items-center space-x-2"
          >
            <XCircle className="w-4 h-4" />
            <span>View Conflicts</span>
          </AnimatedButton>
          <AnimatedButton
            onClick={() => setActiveTab('optimizations')}
            variant="secondary"
            className="flex items-center space-x-2"
          >
            <Target className="w-4 h-4" />
            <span>View Optimizations</span>
          </AnimatedButton>
        </div>
      </GlassCard>
    </div>
  );

  const renderSchedule = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Tournament Schedule</h3>
      
      {schedules?.map((schedule: TournamentSchedule) => (
        <GlassCard key={schedule.id} className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-white font-medium">{schedule.tournament_name}</h4>
            <div className="flex items-center space-x-2">
              <PremiumBadge className="bg-green-500/20 text-green-400">
                {schedule.efficiency_score}/100 Efficiency
              </PremiumBadge>
              <PremiumBadge className="bg-blue-500/20 text-blue-400">
                {schedule.fairness_score}/100 Fairness
              </PremiumBadge>
            </div>
          </div>

          <div className="space-y-3">
            {schedule.matches.map((match) => (
              <div key={match.id} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="text-center">
                    <p className="text-white font-semibold">Round {match.round}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-white font-medium">{match.player1}</span>
                    <span className="text-gray-400">vs</span>
                    <span className="text-white font-medium">{match.player2}</span>
                  </div>
                  <div className="text-gray-400 text-sm">
                    Table {match.table_id}
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="text-center">
                    <p className="text-white font-semibold">{formatDate(match.scheduled_time)}</p>
                    <p className="text-gray-400 text-xs">{formatDuration(match.estimated_duration)}</p>
                  </div>
                  <PremiumBadge className={getConflictColor(match.status)}>
                    {match.status}
                  </PremiumBadge>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      ))}
    </div>
  );

  const renderConflicts = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Schedule Conflicts</h3>
      
      {schedules?.map((schedule: TournamentSchedule) => (
        <GlassCard key={schedule.id} className="p-6">
          <h4 className="text-white font-medium mb-4">{schedule.tournament_name}</h4>
          
          {schedule.conflicts.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <p className="text-gray-400">No conflicts found in this schedule</p>
            </div>
          ) : (
            <div className="space-y-3">
              {schedule.conflicts.map((conflict) => (
                <div key={conflict.id} className={`p-4 rounded-lg border ${getConflictColor(conflict.severity)}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h5 className="text-white font-medium">{conflict.description}</h5>
                        <PremiumBadge className={`text-xs ${getConflictColor(conflict.severity)}`}>
                          {conflict.severity}
                        </PremiumBadge>
                      </div>
                      <p className="text-gray-300 text-sm mb-2">{conflict.suggested_resolution}</p>
                      <p className="text-gray-400 text-xs">
                        Affected: {conflict.affected_entities.join(', ')}
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      {conflict.auto_resolvable && (
                        <AnimatedButton
                          onClick={() => handleResolveConflict(schedule.id, conflict.id, 'auto')}
                          size="sm"
                          variant="secondary"
                        >
                          Auto Resolve
                        </AnimatedButton>
                      )}
                      <AnimatedButton
                        onClick={() => handleResolveConflict(schedule.id, conflict.id, 'manual')}
                        size="sm"
                        variant="secondary"
                      >
                        Manual Resolve
                      </AnimatedButton>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      ))}
    </div>
  );

  const renderOptimizations = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Schedule Optimizations</h3>
      
      {schedules?.map((schedule: TournamentSchedule) => (
        <GlassCard key={schedule.id} className="p-6">
          <h4 className="text-white font-medium mb-4">{schedule.tournament_name}</h4>
          
          {schedule.optimizations.length === 0 ? (
            <div className="text-center py-8">
              <Target className="w-16 h-16 text-gray-500 mx-auto mb-4" />
              <p className="text-gray-400">No optimizations available for this schedule</p>
            </div>
          ) : (
            <div className="space-y-3">
              {schedule.optimizations.map((optimization) => (
                <div key={optimization.id} className={`p-4 rounded-lg border ${getOptimizationColor(optimization.type)}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h5 className="text-white font-medium">{optimization.description}</h5>
                        <PremiumBadge className={`text-xs ${getOptimizationColor(optimization.type)}`}>
                          {optimization.type}
                        </PremiumBadge>
                      </div>
                      <p className="text-gray-300 text-sm mb-2">{optimization.estimated_benefit}</p>
                      <div className="flex items-center space-x-4 text-xs text-gray-400">
                        <span>Impact: {optimization.impact_score}/100</span>
                        <span>Effort: {optimization.implementation_effort}</span>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <AnimatedButton
                        onClick={() => handleApplyOptimization(schedule.id, optimization.id)}
                        size="sm"
                        variant="secondary"
                      >
                        Apply
                      </AnimatedButton>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      ))}
    </div>
  );

  const renderPreferences = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Scheduling Preferences</h3>
      
      <GlassCard className="p-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Venue</label>
            <select
              value={preferences.venue_id}
              onChange={(e) => setPreferences({...preferences, venue_id: e.target.value})}
              className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
            >
              <option value="">Select Venue</option>
              {/* Venue options would be populated from API */}
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Max Daily Matches</label>
            <input
              type="number"
              min="1"
              max="20"
              value={preferences.max_daily_matches}
              onChange={(e) => setPreferences({...preferences, max_daily_matches: parseInt(e.target.value)})}
              className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Break Duration (minutes)</label>
            <input
              type="number"
              min="5"
              max="60"
              value={preferences.break_duration}
              onChange={(e) => setPreferences({...preferences, break_duration: parseInt(e.target.value)})}
              className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Buffer Time (minutes)</label>
            <input
              type="number"
              min="0"
              max="120"
              value={preferences.buffer_time}
              onChange={(e) => setPreferences({...preferences, buffer_time: parseInt(e.target.value)})}
              className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Optimization Priority</label>
            <select
              value={preferences.optimization_priority}
              onChange={(e) => setPreferences({...preferences, optimization_priority: e.target.value as any})}
              className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
            >
              <option value="efficiency">Efficiency</option>
              <option value="fairness">Fairness</option>
              <option value="venue_utilization">Venue Utilization</option>
              <option value="player_satisfaction">Player Satisfaction</option>
            </select>
          </div>

          <div className="space-y-3">
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={preferences.consider_player_preferences}
                onChange={(e) => setPreferences({...preferences, consider_player_preferences: e.target.checked})}
                className="w-4 h-4 text-oneshot-primary bg-gray-800 border-gray-600 rounded focus:ring-oneshot-primary"
              />
              <span className="text-white">Consider Player Preferences</span>
            </label>
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={preferences.consider_venue_capacity}
                onChange={(e) => setPreferences({...preferences, consider_venue_capacity: e.target.checked})}
                className="w-4 h-4 text-oneshot-primary bg-gray-800 border-gray-600 rounded focus:ring-oneshot-primary"
              />
              <span className="text-white">Consider Venue Capacity</span>
            </label>
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={preferences.consider_travel_time}
                onChange={(e) => setPreferences({...preferences, consider_travel_time: e.target.checked})}
                className="w-4 h-4 text-oneshot-primary bg-gray-800 border-gray-600 rounded focus:ring-oneshot-primary"
              />
              <span className="text-white">Consider Travel Time</span>
            </label>
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={preferences.auto_resolve_conflicts}
                onChange={(e) => setPreferences({...preferences, auto_resolve_conflicts: e.target.checked})}
                className="w-4 h-4 text-oneshot-primary bg-gray-800 border-gray-600 rounded focus:ring-oneshot-primary"
              />
              <span className="text-white">Auto Resolve Conflicts</span>
            </label>
          </div>
        </div>
      </GlassCard>
    </div>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-center py-12">
            <PremiumLoadingSpinner />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Intelligent Tournament Scheduling</h1>
            <p className="text-gray-400">AI-powered scheduling with conflict resolution and optimization</p>
          </div>
          
          <div className="flex space-x-3">
            <AnimatedButton
              onClick={() => setShowScheduleModal(true)}
              className="flex items-center space-x-2"
            >
              <Plus className="w-5 h-5" />
              <span>Generate Schedule</span>
            </AnimatedButton>
          </div>
        </div>

        {/* Tournament Selection */}
        <GlassCard className="p-4 mb-6">
          <div className="flex items-center space-x-4">
            <label className="text-white font-medium">Select Tournament:</label>
            <select
              value={selectedTournament || ''}
              onChange={(e) => setSelectedTournament(e.target.value || null)}
              className="flex-1 p-2 bg-gray-800 border border-gray-600 rounded-lg text-white"
            >
              <option value="">All Tournaments</option>
              {tournaments?.map((tournament: any) => (
                <option key={tournament.id} value={tournament.id}>
                  {tournament.name}
                </option>
              ))}
            </select>
          </div>
        </GlassCard>

        {/* Tabs */}
        <div className="flex space-x-1 mb-6 bg-gray-800/30 p-1 rounded-lg">
          {[
            { id: 'overview', label: 'Overview', icon: Eye },
            { id: 'schedule', label: 'Schedule', icon: Calendar },
            { id: 'conflicts', label: 'Conflicts', icon: XCircle },
            { id: 'optimizations', label: 'Optimizations', icon: Target },
            { id: 'preferences', label: 'Preferences', icon: Gear }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-md transition-colors ${
                activeTab === tab.id
                  ? 'bg-oneshot-primary text-black font-medium'
                  : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="space-y-6">
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'schedule' && renderSchedule()}
          {activeTab === 'conflicts' && renderConflicts()}
          {activeTab === 'optimizations' && renderOptimizations()}
          {activeTab === 'preferences' && renderPreferences()}
        </div>

        {/* Generate Schedule Modal */}
        {showScheduleModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <GlassCard className="p-6 w-full max-w-md">
              <h3 className="text-xl font-bold text-white mb-4">Generate Schedule</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Select Tournament</label>
                  <select
                    value={selectedTournament || ''}
                    onChange={(e) => setSelectedTournament(e.target.value || null)}
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                  >
                    <option value="">Select Tournament</option>
                    {tournaments?.map((tournament: any) => (
                      <option key={tournament.id} value={tournament.id}>
                        {tournament.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex space-x-3">
                  <AnimatedButton
                    variant="secondary"
                    onClick={() => setShowScheduleModal(false)}
                    className="flex-1"
                  >
                    Cancel
                  </AnimatedButton>
                  <AnimatedButton
                    onClick={handleGenerateSchedule}
                    disabled={generateScheduleMutation.isPending || !selectedTournament}
                    className="flex-1"
                  >
                    {generateScheduleMutation.isPending ? 'Generating...' : 'Generate'}
                  </AnimatedButton>
                </div>
              </div>
            </GlassCard>
          </div>
        )}
      </div>
    </div>
  );
};

export default IntelligentTournamentScheduling;