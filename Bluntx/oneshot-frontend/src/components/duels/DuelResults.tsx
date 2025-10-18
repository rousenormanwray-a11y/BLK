import React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Camera, Clock, Download, GameController, Lightning, Share, Star, Target, TrendUp, Trophy, Users } from 'phosphor-react';
import { apiService } from '../../services/api';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard, 
  PremiumBadge 
} from '../ui';

interface DuelResultsProps {
  duelResult: {
    id: string;
    game_type: string;
    stake_amount: number;
    venue: {
      name: string;
      address: string;
    };
    participants: Array<{
      id: string;
      name: string;
      avatar: string;
      skill_level: string;
      final_score: number;
      position: number;
      xp_gained: number;
      achievements_unlocked: string[];
    }>;
    winner: {
      id: string;
      name: string;
      avatar: string;
    };
    duration: number; // in minutes
    completed_at: string;
    photos: string[];
    statistics: {
      total_shots: number;
      accuracy: number;
      best_shot: string;
      longest_streak: number;
    };
    rewards: {
      xp: number;
      achievements: string[];
      badges: string[];
      coins: number;
    };
  };
  onClose: () => void;
  onPlayAgain: () => void;
}

const DuelResults: React.FC<DuelResultsProps> = ({ 
  duelResult, 
  onClose, 
  onPlayAgain 
}) => {
  const queryClient = useQueryClient();

  // Share result mutation
  const shareResultMutation = useMutation({
    mutationFn: () => apiService.post(`/friendly-duels/${duelResult.id}/share`),
    onSuccess: () => {
      // Handle share success
    }
  });

  // Save photo mutation
  const savePhotoMutation = useMutation({
    mutationFn: (photoUrl: string) => apiService.post('/photos/save', { url: photoUrl }),
    onSuccess: () => {
      // Handle save success
    }
  });

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const getPositionColor = (position: number) => {
    switch (position) {
      case 1: return 'text-yellow-400';
      case 2: return 'text-gray-300';
      case 3: return 'text-orange-400';
      default: return 'text-gray-400';
    }
  };

  const getPositionIcon = (position: number) => {
    switch (position) {
      case 1: return <Trophy className="w-6 h-6 text-yellow-400" />;
      case 2: return <Trophy className="w-6 h-6 text-gray-300" />;
      case 3: return <Trophy className="w-6 h-6 text-orange-400" />;
      default: return <Star className="w-6 h-6 text-gray-400" />;
    }
  };

  const handleShare = () => {
    shareResultMutation.mutate();
    
    // Also use native share if available
    if (navigator.share) {
      navigator.share({
        title: `Duel Results: ${duelResult.game_type}`,
        text: `I just completed a ${duelResult.game_type} duel at ${duelResult.venue.name}!`,
        url: window.location.href
      });
    }
  };

  const handleSavePhoto = (photoUrl: string) => {
    savePhotoMutation.mutate(photoUrl);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <GlassCard className="p-6">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="flex justify-center mb-4">
              <div className="relative">
                <Trophy className="w-16 h-16 text-yellow-400" />
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-oneshot-primary rounded-full flex items-center justify-center">
                  <span className="text-black text-xs font-bold">!</span>
                </div>
              </div>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Duel Complete!</h1>
            <p className="text-gray-400">
              {duelResult.game_type} • ${duelResult.stake_amount} stake • {duelResult.venue.name}
            </p>
          </div>

          {/* Winner Announcement */}
          <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 p-6 rounded-lg mb-6">
            <div className="flex items-center justify-center space-x-4">
              <img 
                src={duelResult.winner.avatar} 
                alt={duelResult.winner.name}
                className="w-16 h-16 rounded-full border-4 border-yellow-400"
              />
              <div className="text-center">
                <h2 className="text-2xl font-bold text-white mb-1">Winner!</h2>
                <p className="text-xl text-yellow-400 font-semibold">{duelResult.winner.name}</p>
              </div>
            </div>
          </div>

          {/* Results Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Participants */}
            <GlassCard className="p-4">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                <Users className="w-5 h-5 mr-2 text-oneshot-primary" />
                Final Results
              </h3>
              <div className="space-y-3">
                {duelResult.participants
                  .sort((a, b) => a.position - b.position)
                  .map((participant) => (
                    <div
                      key={participant.id}
                      className={`p-3 rounded-lg border-2 ${
                        participant.position === 1
                          ? 'border-yellow-400 bg-yellow-400/10'
                          : 'border-gray-600 bg-gray-800/30'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          {getPositionIcon(participant.position)}
                          <img 
                            src={participant.avatar} 
                            alt={participant.name}
                            className="w-10 h-10 rounded-full border border-gray-600"
                          />
                          <div>
                            <h4 className="font-semibold text-white">{participant.name}</h4>
                            <p className="text-sm text-gray-400">{participant.skill_level}</p>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <p className={`text-xl font-bold ${getPositionColor(participant.position)}`}>
                            {participant.final_score}
                          </p>
                          <p className="text-sm text-gray-400">Score</p>
                        </div>
                      </div>

                      {participant.xp_gained > 0 && (
                        <div className="mt-2 pt-2 border-t border-gray-600">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-400">XP Gained:</span>
                            <span className="text-green-400 font-medium">+{participant.xp_gained}</span>
                          </div>
                          
                          {participant.achievements_unlocked.length > 0 && (
                            <div className="mt-1">
                              <span className="text-gray-400 text-sm">Achievements:</span>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {participant.achievements_unlocked.map((achievement, index) => (
                                  <PremiumBadge key={index} className="bg-purple-500/20 text-purple-400 text-xs">
                                    {achievement}
                                  </PremiumBadge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            </GlassCard>

            {/* Statistics */}
            <GlassCard className="p-4">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                <TrendUp className="w-5 h-5 mr-2 text-oneshot-primary" />
                Game Statistics
              </h3>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-800/30 p-3 rounded-lg">
                    <div className="flex items-center space-x-2 mb-1">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-400">Duration</span>
                    </div>
                    <p className="text-white font-semibold">{formatDuration(duelResult.duration)}</p>
                  </div>

                  <div className="bg-gray-800/30 p-3 rounded-lg">
                    <div className="flex items-center space-x-2 mb-1">
                      <Target className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-400">Total Shots</span>
                    </div>
                    <p className="text-white font-semibold">{duelResult.statistics.total_shots}</p>
                  </div>

                  <div className="bg-gray-800/30 p-3 rounded-lg">
                    <div className="flex items-center space-x-2 mb-1">
                      <Lightning className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-400">Accuracy</span>
                    </div>
                    <p className="text-white font-semibold">{duelResult.statistics.accuracy}%</p>
                  </div>

                  <div className="bg-gray-800/30 p-3 rounded-lg">
                    <div className="flex items-center space-x-2 mb-1">
                      <Star className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-400">Best Shot</span>
                    </div>
                    <p className="text-white font-semibold">{duelResult.statistics.best_shot}</p>
                  </div>
                </div>

                <div className="bg-gray-800/30 p-3 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <Trophy className="w-4 h-4 text-yellow-400" />
                    <span className="text-sm text-gray-400">Longest Streak</span>
                  </div>
                  <p className="text-white font-semibold">{duelResult.statistics.longest_streak} shots</p>
                </div>
              </div>
            </GlassCard>
          </div>

          {/* Rewards */}
          {duelResult.rewards && (
            <GlassCard className="p-4 mb-6">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                <Trophy className="w-5 h-5 mr-2 text-oneshot-primary" />
                Rewards Earned
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gray-800/30 p-3 rounded-lg text-center">
                  <Lightning className="w-8 h-8 text-green-400 mx-auto mb-2" />
                  <p className="text-white font-semibold">+{duelResult.rewards.xp}</p>
                  <p className="text-sm text-gray-400">XP</p>
                </div>
                
                <div className="bg-gray-800/30 p-3 rounded-lg text-center">
                  <Trophy className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
                  <p className="text-white font-semibold">+{duelResult.rewards.coins}</p>
                  <p className="text-sm text-gray-400">Coins</p>
                </div>

                <div className="bg-gray-800/30 p-3 rounded-lg text-center">
                  <Star className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                  <p className="text-white font-semibold">{duelResult.rewards.achievements.length}</p>
                  <p className="text-sm text-gray-400">Achievements</p>
                </div>

                <div className="bg-gray-800/30 p-3 rounded-lg text-center">
                  <Trophy className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                  <p className="text-white font-semibold">{duelResult.rewards.badges.length}</p>
                  <p className="text-sm text-gray-400">Badges</p>
                </div>
              </div>
            </GlassCard>
          )}

          {/* Photos */}
          {duelResult.photos.length > 0 && (
            <GlassCard className="p-4 mb-6">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                <Camera className="w-5 h-5 mr-2 text-oneshot-primary" />
                Duel Photos
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {duelResult.photos.map((photo, index) => (
                  <div key={index} className="relative group">
                    <img 
                      src={photo} 
                      alt={`Duel photo ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                      <AnimatedButton
                        size="sm"
                        onClick={() => handleSavePhoto(photo)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Download className="w-4 h-4 mr-1" />
                        Save
                      </AnimatedButton>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4">
            <AnimatedButton
              onClick={handleShare}
              disabled={shareResultMutation.isPending}
              className="flex-1"
            >
              <Share className="w-5 h-5 mr-2" />
              {shareResultMutation.isPending ? 'Sharing...' : 'Share Results'}
            </AnimatedButton>
            
            <AnimatedButton
              onClick={onPlayAgain}
              variant="secondary"
              className="flex-1"
            >
              <GameController className="w-5 h-5 mr-2" />
              Play Again
            </AnimatedButton>
            
            <AnimatedButton
              onClick={onClose}
              variant="secondary"
              className="flex-1"
            >
              Close
            </AnimatedButton>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default DuelResults;
