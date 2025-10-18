import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CircleWavyCheck,
  Gift,
  Star,
  Trophy,
  Crown,
  Lightning,
  Sparkle,
  Coins,
  Target,
  Timer,
  Play,
  Pause,
  RotateCcw,
  Info,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'phosphor-react';
import {
  GlassCard,
  AnimatedButton,
  PremiumTypography,
  PremiumLoadingSpinner,
  SuccessAnimation,
  ErrorAnimation,
  PageTransition
} from '../ui';
import { apiService } from '../../services/api';

interface SpinReward {
  type: 'coins' | 'xp' | 'item' | 'badge';
  amount: number;
  value: number;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic';
  description: string;
  item_id?: string;
  badge_id?: string;
}

interface StreakInfo {
  current_streak: number;
  longest_streak: number;
  last_spin_date: string | null;
  can_spin_today: boolean;
  next_milestone: {
    days_remaining: number;
    milestone: number | null;
    reward: string | null;
  };
}

interface SpinResult {
  spin_id: string;
  rewards: SpinReward[];
  streak: number;
  next_streak_milestone: {
    days_remaining: number;
    milestone: number | null;
    reward: string | null;
  };
  message: string;
}

const DailySpinWheel: React.FC = () => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [isDoubleSpin, setIsDoubleSpin] = useState(false);
  const [streakInfo, setStreakInfo] = useState<StreakInfo | null>(null);
  const [spinResult, setSpinResult] = useState<SpinResult | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const wheelRef = useRef<HTMLDivElement>(null);
  const [wheelRotation, setWheelRotation] = useState(0);

  // Load streak info on component mount
  useEffect(() => {
    loadStreakInfo();
  }, []);

  const loadStreakInfo = async () => {
    try {
      setIsLoading(true);
      const response = await apiService.get('/daily-spin/streak-info');
      if (response.data.success) {
        setStreakInfo(response.data.data);
      }
    } catch (error: any) {
      console.error('Failed to load streak info:', error);
      setError('Failed to load streak information');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSpin = async () => {
    if (isSpinning) return;

    try {
      setIsSpinning(true);
      setError('');
      setSuccess('');

      // Animate wheel rotation
      const spins = 5 + Math.random() * 5; // 5-10 full rotations
      const finalRotation = wheelRotation + (spins * 360);
      setWheelRotation(finalRotation);

      // Call API after animation starts
      setTimeout(async () => {
        try {
          const response = await apiService.post('/daily-spin/spin', {
            is_double_spin: isDoubleSpin
          });

          if (response.data.success) {
            setSpinResult(response.data);
            setShowResult(true);
            setSuccess(response.data.message);
            
            // Update streak info
            await loadStreakInfo();
          } else {
            setError(response.data.message);
          }
        } catch (error: any) {
          console.error('Spin failed:', error);
          setError(error.response?.data?.message || 'Failed to spin');
        } finally {
          setIsSpinning(false);
        }
      }, 2000); // Wait for wheel animation

    } catch (error: any) {
      console.error('Spin failed:', error);
      setError('Failed to spin');
      setIsSpinning(false);
    }
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'text-gray-400';
      case 'uncommon': return 'text-green-400';
      case 'rare': return 'text-blue-400';
      case 'epic': return 'text-purple-400';
      case 'legendary': return 'text-yellow-400';
      case 'mythic': return 'text-pink-400';
      default: return 'text-gray-400';
    }
  };

  const getRarityIcon = (rarity: string) => {
    switch (rarity) {
      case 'common': return <CircleWavyCheck className="w-4 h-4" />;
      case 'uncommon': return <Star className="w-4 h-4" />;
      case 'rare': return <Trophy className="w-4 h-4" />;
      case 'epic': return <Crown className="w-4 h-4" />;
      case 'legendary': return <Lightning className="w-4 h-4" />;
      case 'mythic': return <Sparkle className="w-4 h-4" />;
      default: return <CircleWavyCheck className="w-4 h-4" />;
    }
  };

  const getRewardIcon = (type: string) => {
    switch (type) {
      case 'coins': return <Coins className="w-6 h-6 text-yellow-400" />;
      case 'xp': return <Target className="w-6 h-6 text-blue-400" />;
      case 'item': return <Gift className="w-6 h-6 text-green-400" />;
      case 'badge': return <Trophy className="w-6 h-6 text-purple-400" />;
      default: return <Gift className="w-6 h-6" />;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-oneshot-bg flex items-center justify-center">
        <PremiumLoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-oneshot-bg p-4">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header */}
          <div className="text-center">
            <PremiumTypography variant="h1" className="text-4xl font-bold mb-2">
              Daily Spin Wheel
            </PremiumTypography>
            <PremiumTypography variant="body" className="text-oneshot-text-muted">
              Spin daily for rewards and build your streak for epic prizes!
            </PremiumTypography>
          </div>

          {/* Streak Info */}
          {streakInfo && (
            <GlassCard className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <Timer className="w-6 h-6 text-oneshot-primary" />
                  <PremiumTypography variant="h3" className="text-xl font-bold">
                    Current Streak: {streakInfo.current_streak} days
                  </PremiumTypography>
                </div>
                <div className="text-right">
                  <PremiumTypography variant="body" className="text-oneshot-text-muted">
                    Longest: {streakInfo.longest_streak} days
                  </PremiumTypography>
                </div>
              </div>

              {streakInfo.next_milestone.milestone && (
                <div className="bg-oneshot-primary/10 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <PremiumTypography variant="body" className="font-semibold">
                        Next Milestone: {streakInfo.next_milestone.milestone} days
                      </PremiumTypography>
                      <PremiumTypography variant="body" className="text-oneshot-text-muted">
                        Reward: {streakInfo.next_milestone.reward}
                      </PremiumTypography>
                    </div>
                    <div className="text-right">
                      <PremiumTypography variant="h3" className="text-2xl font-bold text-oneshot-primary">
                        {streakInfo.next_milestone.days_remaining}
                      </PremiumTypography>
                      <PremiumTypography variant="body" className="text-oneshot-text-muted">
                        days to go
                      </PremiumTypography>
                    </div>
                  </div>
                </div>
              )}
            </GlassCard>
          )}

          {/* Spin Wheel */}
          <GlassCard className="p-8">
            <div className="text-center">
              <div className="relative mx-auto w-80 h-80 mb-8">
                {/* Wheel */}
                <div
                  ref={wheelRef}
                  className="w-full h-full rounded-full border-8 border-oneshot-primary/20 relative overflow-hidden"
                  style={{
                    transform: `rotate(${wheelRotation}deg)`,
                    transition: isSpinning ? 'transform 2s cubic-bezier(0.25, 0.46, 0.45, 0.94)' : 'none'
                  }}
                >
                  {/* Wheel segments */}
                  {Array.from({ length: 8 }, (_, i) => (
                    <div
                      key={i}
                      className="absolute w-full h-full"
                      style={{
                        transform: `rotate(${i * 45}deg)`,
                        transformOrigin: 'center'
                      }}
                    >
                      <div
                        className="w-1/2 h-1/2 absolute top-0 left-1/2 transform -translate-x-1/2"
                        style={{
                          background: `conic-gradient(from 0deg, ${
                            i % 2 === 0 ? '#10b981' : '#059669'
                          } 0deg, ${
                            i % 2 === 0 ? '#10b981' : '#059669'
                          } 45deg, transparent 45deg)`
                        }}
                      />
                    </div>
                  ))}
                  
                  {/* Center circle */}
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-oneshot-primary rounded-full flex items-center justify-center">
                    <Sparkle className="w-8 h-8 text-oneshot-bg" />
                  </div>
                </div>

                {/* Pointer */}
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-2">
                  <div className="w-0 h-0 border-l-4 border-r-4 border-b-8 border-l-transparent border-r-transparent border-b-oneshot-primary" />
                </div>
              </div>

              {/* Spin Button */}
              <div className="space-y-4">
                <AnimatedButton
                  onClick={handleSpin}
                  disabled={isSpinning || !streakInfo?.can_spin_today}
                  className="w-full py-4 text-lg font-bold"
                  variant="primary"
                >
                  {isSpinning ? (
                    <div className="flex items-center space-x-2">
                      <RotateCcw className="w-5 h-5 animate-spin" />
                      <span>Spinning...</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <Play className="w-5 h-5" />
                      <span>Spin Now</span>
                    </div>
                  )}
                </AnimatedButton>

                {/* Double Spin Option */}
                {streakInfo?.can_spin_today && (
                  <div className="flex items-center justify-center space-x-3">
                    <input
                      type="checkbox"
                      id="doubleSpin"
                      checked={isDoubleSpin}
                      onChange={(e) => setIsDoubleSpin(e.target.checked)}
                      className="w-4 h-4 text-oneshot-primary bg-oneshot-bg border-oneshot-text-muted rounded focus:ring-oneshot-primary focus:ring-2"
                    />
                    <label htmlFor="doubleSpin" className="text-oneshot-text">
                      Double Spin (₦200) - Get extra rewards!
                    </label>
                  </div>
                )}

                {!streakInfo?.can_spin_today && (
                  <div className="bg-oneshot-text-muted/10 rounded-lg p-4">
                    <PremiumTypography variant="body" className="text-center text-oneshot-text-muted">
                      You've already spun today! Come back tomorrow for your next spin.
                    </PremiumTypography>
                  </div>
                )}
              </div>
            </div>
          </GlassCard>

          {/* Error/Success Messages */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <ErrorAnimation message={error} />
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {success && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <SuccessAnimation message={success} />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Spin Results Modal */}
          <AnimatePresence>
            {showResult && spinResult && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
                onClick={() => setShowResult(false)}
              >
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  className="bg-oneshot-card rounded-lg p-6 max-w-md w-full"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="text-center">
                    <div className="w-16 h-16 bg-oneshot-primary rounded-full flex items-center justify-center mx-auto mb-4">
                      <CheckCircle className="w-8 h-8 text-oneshot-bg" />
                    </div>
                    
                    <PremiumTypography variant="h3" className="text-2xl font-bold mb-2">
                      Spin Complete!
                    </PremiumTypography>
                    
                    <PremiumTypography variant="body" className="text-oneshot-text-muted mb-6">
                      You earned {spinResult.rewards.length} reward{spinResult.rewards.length !== 1 ? 's' : ''}!
                    </PremiumTypography>

                    {/* Rewards */}
                    <div className="space-y-3 mb-6">
                      {spinResult.rewards.map((reward, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="flex items-center justify-between bg-oneshot-bg rounded-lg p-3"
                        >
                          <div className="flex items-center space-x-3">
                            {getRewardIcon(reward.type)}
                            <div>
                              <PremiumTypography variant="body" className="font-semibold">
                                {reward.description}
                              </PremiumTypography>
                              <PremiumTypography variant="body" className="text-oneshot-text-muted">
                                {reward.amount} {reward.type}
                              </PremiumTypography>
                            </div>
                          </div>
                          <div className={`flex items-center space-x-1 ${getRarityColor(reward.rarity)}`}>
                            {getRarityIcon(reward.rarity)}
                            <span className="text-sm font-semibold capitalize">{reward.rarity}</span>
                          </div>
                        </motion.div>
                      ))}
                    </div>

                    {/* Streak Info */}
                    <div className="bg-oneshot-primary/10 rounded-lg p-4 mb-6">
                      <PremiumTypography variant="body" className="font-semibold mb-2">
                        Streak: {spinResult.streak} days
                      </PremiumTypography>
                      {spinResult.next_streak_milestone.milestone && (
                        <PremiumTypography variant="body" className="text-oneshot-text-muted">
                          {spinResult.next_streak_milestone.days_remaining} days until {spinResult.next_streak_milestone.reward}
                        </PremiumTypography>
                      )}
                    </div>

                    <AnimatedButton
                      onClick={() => setShowResult(false)}
                      className="w-full"
                      variant="primary"
                    >
                      Awesome!
                    </AnimatedButton>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </PageTransition>
  );
};

export default DailySpinWheel;

