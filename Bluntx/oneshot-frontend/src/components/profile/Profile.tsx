import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useFeedback } from '../../contexts/FeedbackContext';
import { useAuth } from '../../contexts/AuthContext';
import ProfileModal from '../common/ProfileModal';
import { GlassCard, AnimatedButton, PageTransition, PremiumAvatarIcon } from '../ui';
import { motion } from 'framer-motion';
import { Bell, ChartBar, Gear, Pencil, Shield, Target, Trash, Trophy, User } from 'phosphor-react';

const Profile: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'stats' | 'settings'>('overview');
  const [showProfileModal, setShowProfileModal] = useState(false);
  
  const { showSuccess, showError } = useFeedback();
  const { logout } = useAuth();
  const queryClient = useQueryClient();

  // Fetch user profile
  const { data: profileData, isLoading: profileLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: () => apiService.getProfile(),
  });

  // Fetch user's leaderboard position
  const { data: leaderboardData } = useQuery({
    queryKey: ['leaderboard-position'],
  });

  // Fetch user's challenges for recent games
  const { data: challengesData } = useQuery({
    queryKey: ['user-challenges'],
    queryFn: () => apiService.getChallenges(),
  });

  const user = (profileData as any)?.data;
  const userPosition = (leaderboardData as any)?.data;
  const challenges = React.useMemo(() => (challengesData as any)?.data?.data || [], [(challengesData as any)?.data?.data]);


  // Calculate stats from challenges
  const userStats = React.useMemo(() => {
    if (!challenges.length) {
      return {
        gamesPlayed: 0,
        gamesWon: 0,
        winRate: 0,
        rank: 'Beginner',
        level: user?.profile?.level || 1,
        experience: user?.xp_points || 0,
        nextLevel: 1000
      };
    }

    const completedChallenges = challenges.filter((c: any) => c.status === 'completed');
    const gamesWon = completedChallenges.filter((c: any) => c.winner_id === user?.id).length;
    const gamesPlayed = completedChallenges.length;
    const winRate = gamesPlayed > 0 ? Math.round((gamesWon / gamesPlayed) * 100) : 0;

    return {
      gamesPlayed,
      gamesWon,
      winRate,
      rank: user?.profile?.skill_level || 'Beginner',
      level: user?.profile?.level || 1,
      experience: user?.xp_points || 0,
      nextLevel: (user?.profile?.level || 1) * 1000
    };
  }, [challenges, user]);

  // Get recent games from challenges
  const recentGames = React.useMemo(() => {
    return challenges
      .filter((c: any) => c.status === 'completed')
      .slice(0, 5)
      .map((challenge: any) => ({
        id: challenge.id,
        opponent: challenge.challenger_id === user?.id ? challenge.opponent_nickname : challenge.challenger_nickname,
        result: challenge.winner_id === user?.id ? 'Won' : 'Lost',
        score: `${challenge.challenger_score}-${challenge.opponent_score}`,
        date: new Date(challenge.completed_at).toLocaleDateString()
      }));
  }, [challenges, user]);

  const handleLogout = () => {
    logout();
  };

  return (
    <PageTransition>
      <div className="min-h-screen bg-oneshot-bg text-oneshot-text p-4">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Enhanced Header */}
          <motion.div 
            className="mb-6 lg:mb-8"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-full flex items-center justify-center shadow-glow">
                  <PremiumAvatarIcon size={48} variant="ankara" className="drop-shadow-lg" />
                </div>
                <div>
                  <h1 className="text-2xl lg:text-3xl font-bold mb-2 font-headline text-gradient">My Profile</h1>
                  <p className="text-oneshot-text-muted lg:text-lg font-body">Manage your account and view stats</p>
                </div>
              </div>
              <AnimatedButton
                onClick={() => setShowProfileModal(true)}
                variant="primary"
                size="md"
                icon="none"
              >
                <Pencil className="w-4 h-4 mr-2" />
                Pencil Profile
              </AnimatedButton>
            </div>
          </motion.div>

        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <GlassCard className="p-6 lg:p-8 mb-6 lg:mb-8 text-center shadow-glow">
            {profileLoading ? (
              <div className="animate-pulse">
                <div className="w-16 h-16 bg-oneshot-text-muted/20 rounded-full mx-auto mb-4"></div>
                <div className="h-6 bg-oneshot-text-muted/20 rounded w-32 mx-auto mb-2"></div>
                <div className="h-4 bg-oneshot-text-muted/20 rounded w-24 mx-auto mb-4"></div>
              </div>
            ) : (
              <>
                <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 shadow-glow">
                  <PremiumAvatarIcon size={80} variant="crown" className="drop-shadow-lg" />
                </div>
                <h2 className="text-xl font-bold mb-2 font-display">{user?.nickname || 'Player'}</h2>
                <p className="text-oneshot-text-muted mb-4 font-body">
                  {userStats.rank} Player • Level {userStats.level}
                  {userPosition && ` • Rank #${userPosition.position}`}
                </p>
              
              <div className="mb-4">
                <div className="flex justify-between text-sm mb-1">
                  <span>Experience</span>
                  <span>{userStats.experience.toLocaleString()}/{userStats.nextLevel.toLocaleString()}</span>
                </div>
                <div className="w-full bg-oneshot-bg rounded-full h-2">
                  <div 
                    className="bg-oneshot-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min((userStats.experience / userStats.nextLevel) * 100, 100)}%` }}
                  ></div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-xl font-bold text-oneshot-primary font-mono">{userStats.gamesPlayed}</div>
                  <div className="text-xs text-oneshot-text-muted font-body">Games</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-green-400 font-mono">{userStats.gamesWon}</div>
                  <div className="text-xs text-oneshot-text-muted font-body">Wins</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-oneshot-accent font-mono">{userStats.winRate}%</div>
                  <div className="text-xs text-oneshot-text-muted font-body">Win Rate</div>
                </div>
              </div>
            </>
          )}
          </GlassCard>
        </motion.div>

        {/* Tab Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <GlassCard className="p-1 mb-6 lg:mb-8">
            <div className="flex">
              <button
                onClick={() => setActiveTab('overview')}
                className={`flex-1 py-2 px-3 lg:py-3 lg:px-6 rounded-md font-bold text-sm lg:text-base transition-colors flex items-center justify-center space-x-2 ${
                  activeTab === 'overview'
                    ? 'bg-oneshot-primary text-oneshot-bg'
                    : 'text-oneshot-text-muted hover:text-oneshot-text'
                }`}
              >
                <User className="w-4 h-4" />
                <span>Overview</span>
              </button>
              <button
                onClick={() => setActiveTab('stats')}
                className={`flex-1 py-2 px-3 lg:py-3 lg:px-6 rounded-md font-bold text-sm lg:text-base transition-colors flex items-center justify-center space-x-2 ${
                  activeTab === 'stats'
                    ? 'bg-oneshot-primary text-oneshot-bg'
                    : 'text-oneshot-text-muted hover:text-oneshot-text'
                }`}
              >
                <ChartBar className="w-4 h-4" />
                <span>Stats</span>
              </button>
              <button
                onClick={() => setActiveTab('settings')}
                className={`flex-1 py-2 px-3 lg:py-3 lg:px-6 rounded-md font-bold text-sm lg:text-base transition-colors flex items-center justify-center space-x-2 ${
                  activeTab === 'settings'
                    ? 'bg-oneshot-primary text-oneshot-bg'
                    : 'text-oneshot-text-muted hover:text-oneshot-text'
                }`}
              >
                <Gear className="w-4 h-4" />
                <span>Gear</span>
              </button>
            </div>
          </GlassCard>
        </motion.div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <motion.div 
            className="space-y-4 lg:space-y-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <GlassCard className="p-4 lg:p-6">
              <div className="flex items-center space-x-3 mb-4 lg:mb-6">
                <Target className="w-5 h-5 text-oneshot-primary" />
                <h3 className="font-bold text-lg lg:text-xl font-display">Recent Games</h3>
              </div>
              <div className="space-y-3">
                {recentGames.map((game: any) => (
                  <div key={game.id} className="flex items-center justify-between p-3 bg-oneshot-bg rounded-lg">
                    <div>
                      <div className="font-medium">{game.opponent}</div>
                      <div className="text-sm text-oneshot-text-muted">{game.date}</div>
                    </div>
                    <div className="text-right">
                      <div className={`font-bold ${game.result === 'Won' ? 'text-green-400' : 'text-red-400'}`}>
                        {game.result}
                      </div>
                      <div className="text-sm text-oneshot-text-muted">{game.score}</div>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>

            <GlassCard className="p-4">
              <div className="flex items-center space-x-3 mb-4">
                <Trophy className="w-5 h-5 text-oneshot-accent" />
                <h3 className="font-bold text-lg font-display">Achievements</h3>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-oneshot-bg rounded-lg">
                  <div className="text-2xl mb-2">🥇</div>
                  <div className="text-sm font-medium font-body">First Win</div>
                </div>
                <div className="text-center p-3 bg-oneshot-bg rounded-lg">
                  <div className="text-2xl mb-2">🔥</div>
                  <div className="text-sm font-medium font-body">Win Streak</div>
                </div>
                <div className="text-center p-3 bg-oneshot-bg rounded-lg">
                  <div className="text-2xl mb-2">🎯</div>
                  <div className="text-sm font-medium font-body">Perfect Shot</div>
                </div>
                <div className="text-center p-3 bg-oneshot-bg rounded-lg">
                  <div className="text-2xl mb-2">👑</div>
                  <div className="text-sm font-medium font-body">King Status</div>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        )}

        {/* Stats Tab */}
        {activeTab === 'stats' && (
          <motion.div 
            className="space-y-4 lg:space-y-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <GlassCard className="p-4 lg:p-6">
              <div className="flex items-center space-x-3 mb-4 lg:mb-6">
                <ChartBar className="w-5 h-5 text-oneshot-primary" />
                <h3 className="font-bold text-lg lg:text-xl font-display">Detailed Stats</h3>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span>Games Played</span>
                  <span className="font-bold">{userStats.gamesPlayed}</span>
                </div>
                <div className="flex justify-between">
                  <span>Games Won</span>
                  <span className="font-bold text-green-400">{userStats.gamesWon}</span>
                </div>
                <div className="flex justify-between">
                  <span>Games Lost</span>
                  <span className="font-bold text-red-400">{userStats.gamesPlayed - userStats.gamesWon}</span>
                </div>
                <div className="flex justify-between">
                  <span>Win Rate</span>
                  <span className="font-bold text-oneshot-primary">{userStats.winRate}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Current Rank</span>
                  <span className="font-bold text-oneshot-accent">{userStats.rank}</span>
                </div>
                <div className="flex justify-between">
                  <span>Level</span>
                  <span className="font-bold">{userStats.level}</span>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        )}

        {/* Gear Tab */}
        {activeTab === 'settings' && (
          <motion.div 
            className="space-y-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <GlassCard className="p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <Gear className="w-5 h-5 text-oneshot-primary" />
                  <h3 className="font-bold text-lg font-display">Account Gear</h3>
                </div>
                <AnimatedButton
                  onClick={() => setShowProfileModal(true)}
                  variant="ghost"
                  size="sm"
                  icon="none"
                >
                  <Pencil className="w-4 h-4 mr-2" />
                  Pencil Profile
                </AnimatedButton>
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Display Name</label>
                    <div className="p-3 bg-oneshot-bg border border-oneshot-text-muted rounded text-oneshot-text">
                      {user?.nickname || 'Not set'}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Email</label>
                    <div className="p-3 bg-oneshot-bg border border-oneshot-text-muted rounded text-oneshot-text">
                      {user?.email || 'Not set'}
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Phone</label>
                  <div className="p-3 bg-oneshot-bg border border-oneshot-text-muted rounded text-oneshot-text">
                    {user?.phone || 'Not set'}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Bio</label>
                  <div className="p-3 bg-oneshot-bg border border-oneshot-text-muted rounded text-oneshot-text min-h-[80px]">
                    {user?.profile?.bio || 'No bio set'}
                  </div>
                </div>
              </div>
            </GlassCard>

            <GlassCard className="p-4">
              <div className="flex items-center space-x-3 mb-4">
                <Bell className="w-5 h-5 text-oneshot-accent" />
                <h3 className="font-bold text-lg font-display">Notifications</h3>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span>Game Invites</span>
                  <input type="checkbox" defaultChecked className="toggle" />
                </div>
                <div className="flex items-center justify-between">
                  <span>Tournament Updates</span>
                  <input type="checkbox" defaultChecked className="toggle" />
                </div>
                <div className="flex items-center justify-between">
                  <span>Crew Messages</span>
                  <input type="checkbox" defaultChecked className="toggle" />
                </div>
              </div>
            </GlassCard>

            <GlassCard className="p-4">
              <div className="flex items-center space-x-3 mb-4">
                <Shield className="w-5 h-5 text-oneshot-primary" />
                <h3 className="font-bold text-lg font-display">Account Actions</h3>
              </div>
              <div className="space-y-3">
                <AnimatedButton 
                  onClick={handleLogout}
                  variant="secondary"
                  size="lg"
                  className="w-full"
                  icon="none"
                >
                  Logout
                </AnimatedButton>
              </div>
            </GlassCard>

            <GlassCard className="p-4 border-red-500/20 bg-red-500/5">
              <div className="flex items-center space-x-3 mb-2">
                <Trash className="w-5 h-5 text-red-400" />
                <h3 className="font-bold text-lg text-red-400 font-display">Danger Zone</h3>
              </div>
              <p className="text-sm text-oneshot-text-muted mb-4 font-body">
                These actions cannot be undone. Please be careful.
              </p>
              <AnimatedButton 
                variant="danger"
                size="md"
                icon="none"
              >
                Delete Account
              </AnimatedButton>
            </GlassCard>
          </motion.div>
        )}
      </div>
      
      {/* Profile Modal */}
      <ProfileModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        user={user}
      />
    </div>
    </PageTransition>
  );
};

export default Profile;
