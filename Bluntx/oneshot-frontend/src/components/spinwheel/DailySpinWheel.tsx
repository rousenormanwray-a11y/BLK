import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CircleWavyCheck, 
  CircleWavy, 
  CircleWavyWarning,
  Coins, 
  Rocket, 
  Microphone, 
  Palette, 
  Trophy, 
  Chest,
  Clock, 
  CheckCircle, 
  XCircle, 
  WarningCircle,
  TrendUp,
  TrendDown,
  Users,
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
  GameController,
  Calendar,
  Timer,
  Wallet,
  HandCoins,
  Building,
  Navigation,
  Zap,
  Sparkle,
  Diamond,
  Fire,
  Lightning,
  FileText,
  Camera,
  PaperPlane,
  Star,
  Target,
  Warning,
  Info,
  Question,
  Shield,
  ShieldCheck,
  ShieldWarning,
  ShieldSlash,
  CreditCard,
  PiggyBank,
  Calculator,
  ChartLine,
  Percent,
  Play,
  Pause,
  Stop,
  SkipForward,
  SkipBack,
  Repeat,
  Shuffle,
  VolumeHigh,
  VolumeLow,
  VolumeX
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
  spinWheelService, 
  SpinReward, 
  SpinResult,
  DailySpin,
  EpicChest,
  SpinWheelStats 
} from '../../services/spinWheelService';
import { apiService } from '../../services/api';

interface DailySpinWheelProps {
  className?: string;
}

const DailySpinWheel: React.FC<DailySpinWheelProps> = ({
  className = ''
}) => {
  const [activeTab, setActiveTab] = useState<'wheel' | 'history' | 'chests' | 'stats'>('wheel');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Data states
  const [dailySpin, setDailySpin] = useState<DailySpin | null>(null);
  const [rewards, setRewards] = useState<SpinReward[]>([]);
  const [spinHistory, setSpinHistory] = useState<SpinResult[]>([]);
  const [epicChests, setEpicChests] = useState<EpicChest[]>([]);
  const [stats, setStats] = useState<SpinWheelStats | null>(null);
  
  // Spin wheel states
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinResult, setSpinResult] = useState<SpinResult | null>(null);
  const [showResultModal, setShowResultModal] = useState(false);
  const [isDoubleSpin, setIsDoubleSpin] = useState(false);
  const [wheelRotation, setWheelRotation] = useState(0);
  const [selectedReward, setSelectedReward] = useState<SpinReward | null>(null);
  
  // Timer states
  const [timeUntilNextSpin, setTimeUntilNextSpin] = useState({
    hours: 0,
    minutes: 0,
    seconds: 0,
    isAvailable: false
  });

  const wheelRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Load data
  useEffect(() => {
    loadDashboardData();
  }, []);

  // Timer effect
  useEffect(() => {
    if (dailySpin && !dailySpin.isSpun) {
      const updateTimer = () => {
        const timeInfo = spinWheelService.getTimeUntilNextSpin(dailySpin.nextSpinAvailable);
        setTimeUntilNextSpin(timeInfo);
      };

      updateTimer();
      timerRef.current = setInterval(updateTimer, 1000);

      return () => {
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }
      };
    }
  }, [dailySpin]);

  const loadDashboardData = async () => {
    setIsLoading(true);
    setError('');

    try {
      const [dailySpinData, rewardsData, historyData, chestsData, statsData] = await Promise.all([
        spinWheelService.getDailySpinStatus(),
        spinWheelService.getAvailableRewards(),
        spinWheelService.getSpinHistory({ limit: 20 }),
        spinWheelService.getEpicChests(),
        spinWheelService.getSpinWheelStats()
      ]);

      setDailySpin(dailySpinData);
      setRewards(rewardsData);
      setSpinHistory(historyData.results);
      setEpicChests(chestsData);
      setStats(statsData);
    } catch (error) {
      console.error('Dashboard data load error:', error);
      setError('Failed to load spin wheel data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSpin = async () => {
    if (!dailySpin || isSpinning) return;

    setIsSpinning(true);
    setError('');

    try {
      const result = await spinWheelService.performSpin(isDoubleSpin);

      if (result.success && result.result) {
        // Simulate wheel spin animation
        const spinDuration = 3000; // 3 seconds
        const finalRotation = 360 * 5 + (Math.random() * 360); // 5 full rotations + random
        
        setWheelRotation(prev => prev + finalRotation);
        setSelectedReward(result.result.reward);
        
        setTimeout(() => {
          setSpinResult(result.result!);
          setShowResultModal(true);
          setIsSpinning(false);
          setIsDoubleSpin(false);
          await loadDashboardData(); // Refresh data
        }, spinDuration);
      } else {
        setError(result.message || 'Failed to spin');
        setIsSpinning(false);
      }
    } catch (error) {
      console.error('Spin error:', error);
      setError('Failed to spin');
      setIsSpinning(false);
    }
  };

  const handleOpenEpicChest = async (chestId: string) => {
    try {
      const result = await spinWheelService.openEpicChest(chestId);

      if (result.success) {
        alert('Epic chest opened successfully!');
        await loadDashboardData(); // Refresh data
      } else {
        setError(result.message || 'Failed to open epic chest');
      }
    } catch (error) {
      console.error('Epic chest error:', error);
      setError('Failed to open epic chest');
    }
  };

  const renderWheelTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3" className="text-center">Daily Spin Wheel</PremiumTypography>

      {/* Daily Status */}
      {dailySpin && (
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                <CircleWavyCheck size={32} className="text-oneshot-primary" />
              </div>
              <div>
                <PremiumTypography variant="h4">Daily Spin Status</PremiumTypography>
                <PremiumTypography variant="body" color="muted">
                  {spinWheelService.getStreakDisplay(dailySpin.streakCount)}
                </PremiumTypography>
              </div>
            </div>
            <div className="text-right">
              <PremiumBadge 
                variant={dailySpin.isSpun ? 'success' : 'warning'}
              >
                {dailySpin.isSpun ? 'SPUN TODAY' : 'AVAILABLE'}
              </PremiumBadge>
              <div className="mt-2">
                <PremiumTypography variant="h4" className="text-oneshot-primary">
                  {dailySpin.streakCount}
                </PremiumTypography>
                <PremiumTypography variant="caption" color="muted">
                  Day Streak
                </PremiumTypography>
              </div>
            </div>
          </div>

          {!timeUntilNextSpin.isAvailable && dailySpin.isSpun && (
            <div className="text-center">
              <PremiumTypography variant="body" color="muted" className="mb-2">
                Next spin available in:
              </PremiumTypography>
              <PremiumTypography variant="h4" className="text-oneshot-primary">
                {timeUntilNextSpin.hours.toString().padStart(2, '0')}:
                {timeUntilNextSpin.minutes.toString().padStart(2, '0')}:
                {timeUntilNextSpin.seconds.toString().padStart(2, '0')}
              </PremiumTypography>
            </div>
          )}
        </GlassCard>
      )}

      {/* Spin Wheel */}
      <div className="flex justify-center">
        <GlassCard className="p-8">
          <div className="relative">
            {/* Wheel */}
            <div 
              ref={wheelRef}
              className="w-80 h-80 rounded-full border-8 border-oneshot-primary relative overflow-hidden"
              style={{
                transform: `rotate(${wheelRotation}deg)`,
                transition: isSpinning ? 'transform 3s cubic-bezier(0.25, 0.46, 0.45, 0.94)' : 'none'
              }}
            >
              {rewards.map((reward, index) => {
                const angle = (360 / rewards.length) * index;
                const isSelected = selectedReward?.id === reward.id;
                
                return (
                  <div
                    key={reward.id}
                    className="absolute w-1/2 h-1/2 origin-bottom-right"
                    style={{
                      transform: `rotate(${angle}deg)`,
                      transformOrigin: 'bottom right'
                    }}
                  >
                    <div
                      className={`w-full h-full flex items-center justify-center text-white font-bold text-sm ${
                        isSelected ? 'bg-oneshot-primary' : ''
                      }`}
                      style={{
                        backgroundColor: isSelected ? '#3B82F6' : reward.color,
                        clipPath: 'polygon(0 0, 100% 0, 50% 100%)'
                      }}
                    >
                      <div className="transform -rotate-90 text-center">
                        <div className="text-xs">{reward.name}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pointer */}
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-2">
              <div className="w-0 h-0 border-l-4 border-r-4 border-b-8 border-l-transparent border-r-transparent border-b-oneshot-primary"></div>
            </div>

            {/* Center Circle */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-oneshot-primary rounded-full flex items-center justify-center">
              <CircleWavy size={32} className="text-white" />
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Spin Controls */}
      <div className="flex justify-center space-x-4">
        <AnimatedButton
          onClick={() => handleSpin()}
          disabled={isSpinning || (dailySpin?.isSpun && dailySpin?.doubleSpinUsed)}
          className="px-8 py-4"
        >
          {isSpinning ? (
            <>
              <PremiumLoadingSpinner size="sm" className="mr-2" />
              Spinning...
            </>
          ) : (
            <>
              <CircleWavyCheck size={20} className="mr-2" />
              {dailySpin?.isSpun ? 'Double Spin' : 'Spin Now'}
            </>
          )}
        </AnimatedButton>

        {dailySpin?.isSpun && !dailySpin?.doubleSpinUsed && (
          <AnimatedButton
            onClick={() => {
              setIsDoubleSpin(true);
              handleSpin();
            }}
            disabled={isSpinning}
            variant="outline"
            className="px-8 py-4"
          >
            <Diamond size={20} className="mr-2" />
            Double Spin (₦200)
          </AnimatedButton>
        )}
      </div>

      {/* Epic Chest Progress */}
      {dailySpin && (
        <GlassCard className="p-6">
          <PremiumTypography variant="h4" className="mb-4">Epic Chest Progress</PremiumTypography>
          
          {(() => {
            const progress = spinWheelService.getEpicChestProgress(dailySpin.streakCount);
            return (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <PremiumTypography variant="body">
                    {progress.current} / {progress.required} days
                  </PremiumTypography>
                  <PremiumBadge 
                    variant={progress.isUnlocked ? 'success' : 'warning'}
                  >
                    {progress.isUnlocked ? 'UNLOCKED' : 'LOCKED'}
                  </PremiumBadge>
                </div>
                
                <PremiumProgressBar value={progress.progress} className="h-3" />
                
                <PremiumTypography variant="caption" color="muted" className="text-center block">
                  {progress.isUnlocked 
                    ? 'Epic chest is ready to open!'
                    : `${progress.required - progress.current} more days to unlock epic chest`
                  }
                </PremiumTypography>
              </div>
            );
          })()}
        </GlassCard>
      )}
    </div>
  );

  const renderHistoryTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">Spin History</PremiumTypography>
        <div className="flex items-center space-x-3">
          <PremiumBadge variant="info">
            {spinHistory.length} Spins
          </PremiumBadge>
          <AnimatedButton onClick={loadDashboardData} variant="outline">
            <Refresh size={20} className="mr-2" />
            Refresh
          </AnimatedButton>
        </div>
      </div>

      <div className="space-y-4">
        {spinHistory.map((result) => (
          <GlassCard key={result.id} className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div 
                  className="w-12 h-12 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: result.reward.color }}
                >
                  {result.reward.type === 'coins' && <Coins size={24} className="text-white" />}
                  {result.reward.type === 'boost_credits' && <Rocket size={24} className="text-white" />}
                  {result.reward.type === 'voice_effects' && <Microphone size={24} className="text-white" />}
                  {result.reward.type === 'themes' && <Palette size={24} className="text-white" />}
                  {result.reward.type === 'badges' && <Trophy size={24} className="text-white" />}
                  {result.reward.type === 'epic_chest' && <Chest size={24} className="text-white" />}
                </div>
                <div>
                  <PremiumTypography variant="h4">
                    {result.reward.name}
                  </PremiumTypography>
                  <PremiumTypography variant="body" color="muted">
                    {new Date(result.spunAt).toLocaleDateString()}
                  </PremiumTypography>
                </div>
              </div>
              <div className="text-right">
                <PremiumBadge 
                  variant={spinWheelService.getRarityBadgeVariant(result.reward.rarity)}
                >
                  {result.reward.rarity.toUpperCase()}
                </PremiumBadge>
                {result.isDoubleSpin && (
                  <PremiumBadge variant="warning" className="mt-1">
                    DOUBLE SPIN
                  </PremiumBadge>
                )}
                {result.streakBonus && result.streakBonus > 1 && (
                  <PremiumTypography variant="caption" color="muted" className="block mt-1">
                    {result.streakBonus}x Streak Bonus
                  </PremiumTypography>
                )}
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderChestsTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">Epic Chests</PremiumTypography>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {epicChests.map((chest) => (
          <GlassCard key={chest.id} className="p-6">
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-4 bg-oneshot-warning/20 rounded-full flex items-center justify-center">
                <Chest size={40} className="text-oneshot-warning" />
              </div>
              
              <PremiumTypography variant="h4" className="mb-2">
                {chest.name}
              </PremiumTypography>
              
              <PremiumTypography variant="body" color="muted" className="mb-4">
                {chest.description}
              </PremiumTypography>

              <div className="space-y-2 mb-4">
                {chest.rewards.slice(0, 3).map((reward, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span>{reward.name}</span>
                    <span className="font-medium">{reward.value}</span>
                  </div>
                ))}
                {chest.rewards.length > 3 && (
                  <PremiumTypography variant="caption" color="muted">
                    +{chest.rewards.length - 3} more rewards
                  </PremiumTypography>
                )}
              </div>

              <AnimatedButton
                onClick={() => handleOpenEpicChest(chest.id)}
                disabled={!chest.isUnlocked || chest.isOpened}
                className="w-full"
              >
                {chest.isOpened ? (
                  <>
                    <CheckCircle size={20} className="mr-2" />
                    Opened
                  </>
                ) : chest.isUnlocked ? (
                  <>
                    <Chest size={20} className="mr-2" />
                    Open Chest
                  </>
                ) : (
                  <>
                    <Lock size={20} className="mr-2" />
                    Locked
                  </>
                )}
              </AnimatedButton>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderStatsTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">Spin Statistics</PremiumTypography>

      {stats && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <GlassCard className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <PremiumTypography variant="caption" color="muted">Total Spins</PremiumTypography>
                  <PremiumTypography variant="h3" className="text-oneshot-primary">
                    {stats.totalSpins}
                  </PremiumTypography>
                </div>
                <CircleWavyCheck size={32} className="text-oneshot-primary" />
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <PremiumTypography variant="caption" color="muted">Current Streak</PremiumTypography>
                  <PremiumTypography variant="h3" className="text-oneshot-success">
                    {stats.currentStreak}
                  </PremiumTypography>
                </div>
                <Fire size={32} className="text-oneshot-success" />
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <PremiumTypography variant="caption" color="muted">Epic Chests</PremiumTypography>
                  <PremiumTypography variant="h3" className="text-oneshot-warning">
                    {stats.epicChestsOpened}
                  </PremiumTypography>
                </div>
                <Chest size={32} className="text-oneshot-warning" />
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <PremiumTypography variant="caption" color="muted">Double Spins</PremiumTypography>
                  <PremiumTypography variant="h3" className="text-oneshot-info">
                    {stats.doubleSpinsUsed}
                  </PremiumTypography>
                </div>
                <Diamond size={32} className="text-oneshot-info" />
              </div>
            </GlassCard>
          </div>

          <GlassCard className="p-6">
            <PremiumTypography variant="h4" className="mb-4">Favorite Reward</PremiumTypography>
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                <Trophy size={32} className="text-oneshot-primary" />
              </div>
              <div>
                <PremiumTypography variant="h4">{stats.favoriteReward}</PremiumTypography>
                <PremiumTypography variant="body" color="muted">
                  Most frequently won reward
                </PremiumTypography>
              </div>
            </div>
          </GlassCard>
        </>
      )}
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <PremiumLoadingSpinner size="lg" />
        <span className="ml-3 text-oneshot-text-muted">Loading spin wheel...</span>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Tab Navigation */}
      <div className="flex justify-center">
        <div className="flex bg-oneshot-card rounded-lg p-1">
          {[
            { id: 'wheel', label: 'Spin Wheel', icon: <CircleWavyCheck size={20} /> },
            { id: 'history', label: 'History', icon: <Receipt size={20} /> },
            { id: 'chests', label: 'Epic Chests', icon: <Chest size={20} /> },
            { id: 'stats', label: 'Statistics', icon: <ChartLine size={20} /> }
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
          {activeTab === 'wheel' && renderWheelTab()}
          {activeTab === 'history' && renderHistoryTab()}
          {activeTab === 'chests' && renderChestsTab()}
          {activeTab === 'stats' && renderStatsTab()}
        </motion.div>
      </AnimatePresence>

      {/* Spin Result Modal */}
      <PremiumModal
        isOpen={showResultModal}
        onClose={() => setShowResultModal(false)}
        title="Spin Result"
      >
        {spinResult && (
          <div className="space-y-6 text-center">
            <div className="w-24 h-24 mx-auto bg-oneshot-primary/20 rounded-full flex items-center justify-center">
              {spinResult.reward.type === 'coins' && <Coins size={48} className="text-oneshot-primary" />}
              {spinResult.reward.type === 'boost_credits' && <Rocket size={48} className="text-oneshot-primary" />}
              {spinResult.reward.type === 'voice_effects' && <Microphone size={48} className="text-oneshot-primary" />}
              {spinResult.reward.type === 'themes' && <Palette size={48} className="text-oneshot-primary" />}
              {spinResult.reward.type === 'badges' && <Trophy size={48} className="text-oneshot-primary" />}
              {spinResult.reward.type === 'epic_chest' && <Chest size={48} className="text-oneshot-primary" />}
            </div>

            <div>
              <PremiumTypography variant="h3" className="mb-2">
                {spinResult.reward.name}
              </PremiumTypography>
              <PremiumTypography variant="body" color="muted" className="mb-4">
                {spinResult.reward.description}
              </PremiumTypography>
              <PremiumBadge 
                variant={spinWheelService.getRarityBadgeVariant(spinResult.reward.rarity)}
              >
                {spinResult.reward.rarity.toUpperCase()}
              </PremiumBadge>
            </div>

            {spinResult.isDoubleSpin && (
              <div className="p-4 bg-oneshot-warning/10 border border-oneshot-warning/20 rounded-lg">
                <PremiumTypography variant="body" className="text-oneshot-warning">
                  🎉 Double Spin Bonus! You won this reward twice!
                </PremiumTypography>
              </div>
            )}

            {spinResult.streakBonus && spinResult.streakBonus > 1 && (
              <div className="p-4 bg-oneshot-success/10 border border-oneshot-success/20 rounded-lg">
                <PremiumTypography variant="body" className="text-oneshot-success">
                  🔥 {spinResult.streakBonus}x Streak Bonus Applied!
                </PremiumTypography>
              </div>
            )}

            <AnimatedButton
              onClick={() => setShowResultModal(false)}
              className="w-full"
            >
              <CheckCircle size={20} className="mr-2" />
              Awesome!
            </AnimatedButton>
          </div>
        )}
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

export default DailySpinWheel;
