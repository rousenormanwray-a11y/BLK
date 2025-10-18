import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkle, Trophy, Gear, Play, Heart, ChartLine, TestTube, Download, CheckCircle, Info, Crown, Star, Eye, Warning, XCircle } from 'phosphor-react';
import {
  GlassCard,
  AnimatedButton,
  PremiumTrophyIcon,
  PremiumAvatarIcon,
  PremiumVenueIcon,
  PremiumPoolBallIcon,
  PremiumCueStickIcon,
  PremiumThemeSwitcher,
  NotificationDemo,
  NigerianChallengeSkeleton,
  NigerianEmptyCard,
  NigerianErrorCard,
  PremiumProgressBar,
  PremiumBadge,
  PremiumTabs,
  AchievementBadge,
  OptimizedPremiumIcon,
  OptimizedIconGrid,
  useIconPerformance,
  preloadCriticalIcons,
  analyzeIconBundle
} from '../ui';
import { NigerianFireworks, NigerianSuccessMessage } from '../ui/NigerianCelebrationAnimations';
import { AnkaraPattern, NigerianFlagStripes } from '../ui/NigerianCulturalElements';

const PremiumUIDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationType, setCelebrationType] = useState<'win' | 'achievement' | 'levelup'>('win');
  const [performanceStats, setPerformanceStats] = useState<any>(null);

  const { trackIconLoad, trackIconError, getPerformanceStats } = useIconPerformance();

  const triggerCelebration = (type: 'win' | 'achievement' | 'levelup') => {
    setCelebrationType(type);
    setShowCelebration(true);
    setTimeout(() => setShowCelebration(false), 3000);
  };

  const handlePerformanceAnalysis = () => {
    const stats = getPerformanceStats();
    const bundleAnalysis = analyzeIconBundle();
    setPerformanceStats({ ...stats, ...bundleAnalysis });
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <Sparkle size={20} /> },
    { id: 'icons', label: 'Icons', icon: <Trophy size={20} /> },
    { id: 'components', label: 'Components', icon: <Gear size={20} /> },
    { id: 'animations', label: 'Animations', icon: <Play size={20} /> },
    { id: 'cultural', label: 'Cultural', icon: <Heart size={20} /> },
    { id: 'performance', label: 'Performance', icon: <ChartLine size={20} /> },
    { id: 'testing', label: 'Testing', icon: <TestTube size={20} /> }
  ];

  const iconGridData = [
    { type: 'trophy' as const, variant: 'classic', label: 'Classic' },
    { type: 'trophy' as const, variant: 'nigerian', label: 'Nigerian' },
    { type: 'trophy' as const, variant: 'obelisk', label: 'Obelisk' },
    { type: 'trophy' as const, variant: 'premium', label: 'Premium' },
    { type: 'avatar' as const, variant: 'gradient', label: 'Gradient' },
    { type: 'avatar' as const, variant: 'ankara', label: 'Ankara' },
    { type: 'avatar' as const, variant: 'crown', label: 'Crown' },
    { type: 'poolBall' as const, variant: '8-ball', label: '8-Ball' }
  ];

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-4 text-center">
          <PremiumTrophyIcon size={32} variant="premium" className="mx-auto mb-2" />
          <h3 className="text-2xl font-bold text-oneshot-primary">24</h3>
          <p className="text-sm text-oneshot-text-muted">Premium Icons</p>
        </GlassCard>
        <GlassCard className="p-4 text-center">
          <PremiumAvatarIcon size={32} variant="ankara" className="mx-auto mb-2" />
          <h3 className="text-2xl font-bold text-oneshot-accent">12</h3>
          <p className="text-sm text-oneshot-text-muted">Components</p>
        </GlassCard>
        <GlassCard className="p-4 text-center">
          <PremiumPoolBallIcon size={32} variant="8-ball" className="mx-auto mb-2" />
          <h3 className="text-2xl font-bold text-oneshot-primary">8</h3>
          <p className="text-sm text-oneshot-text-muted">Animations</p>
        </GlassCard>
        <GlassCard className="p-4 text-center">
          <PremiumCueStickIcon size={32} variant="premium" className="mx-auto mb-2" />
          <h3 className="text-2xl font-bold text-oneshot-accent">5</h3>
          <p className="text-sm text-oneshot-text-muted">Cultural Themes</p>
        </GlassCard>
      </div>

      {/* Quick Actions */}
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <AnimatedButton
            variant="primary"
            onClick={() => triggerCelebration('win')}
            className="flex items-center gap-2"
          >
            <Trophy size={20} />
            Test Celebration
          </AnimatedButton>
          <AnimatedButton
            variant="secondary"
            onClick={() => preloadCriticalIcons()}
            className="flex items-center gap-2"
          >
            <Download size={20} />
            Preload Icons
          </AnimatedButton>
          <AnimatedButton
            variant="primary"
            onClick={handlePerformanceAnalysis}
            className="flex items-center gap-2"
          >
            <ChartLine size={20} />
            Analyze Performance
          </AnimatedButton>
          <AnimatedButton
            variant="ghost"
            onClick={() => setActiveTab('testing')}
            className="flex items-center gap-2"
          >
            <TestTube size={20} />
            Run Tests
          </AnimatedButton>
        </div>
      </GlassCard>

      {/* Recent Activity */}
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display">Recent Activity</h3>
        <div className="space-y-3">
          {[
            { icon: <CheckCircle size={20} className="text-green-400" />, text: 'Premium icons performance optimized', time: '2 minutes ago' },
            { icon: <CheckCircle size={20} className="text-green-400" />, text: 'Nigerian cultural elements integrated', time: '5 minutes ago' },
            { icon: <CheckCircle size={20} className="text-green-400" />, text: 'Accessibility tests passed', time: '10 minutes ago' },
            { icon: <Info size={20} className="text-blue-400" />, text: 'Documentation updated', time: '15 minutes ago' }
          ].map((activity, index) => (
            <div key={index} className="flex items-center gap-3 p-3 bg-oneshot-card/30 rounded-lg">
              {activity.icon}
              <div className="flex-1">
                <p className="text-sm text-oneshot-text">{activity.text}</p>
                <p className="text-xs text-oneshot-text-muted">{activity.time}</p>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );

  const renderIcons = () => (
    <div className="space-y-6">
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display">Premium Icons Showcase</h3>
        <OptimizedIconGrid
          icons={iconGridData}
          columns={4}
          animate={true}
          staggerDelay={0.1}
        />
      </GlassCard>

      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display">Icon Variants</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium mb-3 text-oneshot-text">Trophy Variants</h4>
            <div className="space-y-2">
              {['classic', 'nigerian', 'obelisk', 'premium'].map((variant) => (
                <div key={variant} className="flex items-center gap-3 p-2 bg-oneshot-card/30 rounded">
                  <OptimizedPremiumIcon iconType="trophy" variant={variant} size={24} />
                  <span className="text-sm text-oneshot-text-muted capitalize">{variant}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-medium mb-3 text-oneshot-text">Avatar Variants</h4>
            <div className="space-y-2">
              {['gradient', 'ankara', 'crown', 'nigerian'].map((variant) => (
                <div key={variant} className="flex items-center gap-3 p-2 bg-oneshot-card/30 rounded">
                  <OptimizedPremiumIcon iconType="avatar" variant={variant} size={24} />
                  <span className="text-sm text-oneshot-text-muted capitalize">{variant}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </GlassCard>
    </div>
  );

  const renderComponents = () => (
    <div className="space-y-6">
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display">UI Components</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium mb-3 text-oneshot-text">Progress & Badges</h4>
            <div className="space-y-4">
              <PremiumProgressBar progress={75} label="Experience" />
              <div className="flex gap-2 flex-wrap">
                <PremiumBadge variant="primary">Primary</PremiumBadge>
                <PremiumBadge variant="success">Success</PremiumBadge>
                <PremiumBadge variant="warning">Warning</PremiumBadge>
                <PremiumBadge variant="danger">Danger</PremiumBadge>
              </div>
            </div>
          </div>
          <div>
            <h4 className="font-medium mb-3 text-oneshot-text">Achievement Badges</h4>
            <div className="flex gap-2 flex-wrap">
              <AchievementBadge 
                achievement={{
                  id: 'first-win',
                  title: 'First Win',
                  description: 'Win your first match',
                  icon: 'trophy',
                  rarity: 'common',
                  category: 'wins',
                  nigerianTheme: true
                }}
                size="md"
              />
              <AchievementBadge 
                achievement={{
                  id: 'streak-master',
                  title: 'Streak Master',
                  description: 'Win 5 matches in a row',
                  icon: 'fire',
                  rarity: 'rare',
                  category: 'streaks',
                  nigerianTheme: true
                }}
                size="md"
              />
            </div>
          </div>
        </div>
      </GlassCard>

      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display">UI States</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <h4 className="font-medium mb-2 text-oneshot-text">Loading State</h4>
            <NigerianChallengeSkeleton count={1} />
          </div>
          <div>
            <h4 className="font-medium mb-2 text-oneshot-text">Empty State</h4>
            <NigerianEmptyCard type="challenges" />
          </div>
          <div>
            <h4 className="font-medium mb-2 text-oneshot-text">Error State</h4>
            <NigerianErrorCard type="network" />
          </div>
        </div>
      </GlassCard>
    </div>
  );

  const renderAnimations = () => (
    <div className="space-y-6">
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display">Celebration Animations</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <AnimatedButton
            variant="primary"
            onClick={() => triggerCelebration('win')}
            className="flex items-center gap-2"
          >
            <Trophy size={20} />
            Trigger Win
          </AnimatedButton>
          <AnimatedButton
            variant="secondary"
            onClick={() => triggerCelebration('achievement')}
            className="flex items-center gap-2"
          >
            <Star size={20} />
            Trigger Achievement
          </AnimatedButton>
          <AnimatedButton
            variant="primary"
            onClick={() => triggerCelebration('levelup')}
            className="flex items-center gap-2"
          >
            <Crown size={20} />
            Trigger Level Up
          </AnimatedButton>
        </div>
      </GlassCard>

      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display">Animated Icons</h3>
        <div className="flex items-center gap-4">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          >
            <OptimizedPremiumIcon iconType="trophy" variant="premium" size={32} />
          </motion.div>
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
          >
            <OptimizedPremiumIcon iconType="avatar" variant="ankara" size={32} />
          </motion.div>
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <OptimizedPremiumIcon iconType="poolBall" variant="8-ball" size={32} />
          </motion.div>
        </div>
      </GlassCard>
    </div>
  );

  const renderCultural = () => (
    <div className="space-y-6">
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display">Nigerian Cultural Elements</h3>
        <div className="space-y-4">
          <div className="relative h-32 bg-oneshot-card rounded-lg overflow-hidden">
            <AnkaraPattern opacity={0.1} />
            <div className="relative z-10 p-4">
              <h4 className="font-bold text-oneshot-text">Ankara Pattern Background</h4>
              <p className="text-sm text-oneshot-text-muted">Traditional Nigerian fabric design</p>
            </div>
          </div>
          <div className="relative h-32 bg-oneshot-card rounded-lg overflow-hidden">
            <NigerianFlagStripes opacity={0.1} />
            <div className="relative z-10 p-4">
              <h4 className="font-bold text-oneshot-text">Nigerian Flag Stripes</h4>
              <p className="text-sm text-oneshot-text-muted">Green, white, and green pride</p>
            </div>
          </div>
        </div>
      </GlassCard>

      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display">Theme Switcher</h3>
        <PremiumThemeSwitcher
          currentTheme="default"
          showPreview
        />
      </GlassCard>
    </div>
  );

  const renderPerformance = () => (
    <div className="space-y-6">
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display">Performance Analysis</h3>
        {performanceStats ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-oneshot-card/30 rounded-lg">
                <h4 className="text-2xl font-bold text-oneshot-primary">
                  {performanceStats.totalSize}
                </h4>
                <p className="text-sm text-oneshot-text-muted">Total Bundle Size</p>
              </div>
              <div className="text-center p-4 bg-oneshot-card/30 rounded-lg">
                <h4 className="text-2xl font-bold text-oneshot-accent">
                  {performanceStats.averageLoadTime?.toFixed(2) || '0'}ms
                </h4>
                <p className="text-sm text-oneshot-text-muted">Average Load Time</p>
              </div>
              <div className="text-center p-4 bg-oneshot-card/30 rounded-lg">
                <h4 className="text-2xl font-bold text-oneshot-primary">
                  {performanceStats.totalErrors || 0}
                </h4>
                <p className="text-sm text-oneshot-text-muted">Total Errors</p>
              </div>
            </div>
            <div>
              <h4 className="font-medium mb-2 text-oneshot-text">Recommendations</h4>
              <ul className="space-y-1">
                {performanceStats.recommendations?.map((rec: string, index: number) => (
                  <li key={index} className="text-sm text-oneshot-text-muted flex items-start gap-2">
                    <span className="text-oneshot-primary mt-1">•</span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <ChartLine size={48} className="text-oneshot-text-muted mx-auto mb-4" />
            <p className="text-oneshot-text-muted">Click "Analyze Performance" to see detailed metrics</p>
          </div>
        )}
      </GlassCard>

      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display">Performance Tools</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatedButton
            variant="primary"
            onClick={() => preloadCriticalIcons()}
            className="flex items-center gap-2"
          >
            <Download size={20} />
            Preload Critical Icons
          </AnimatedButton>
          <AnimatedButton
            variant="secondary"
            onClick={handlePerformanceAnalysis}
            className="flex items-center gap-2"
          >
            <ChartLine size={20} />
            Analyze Bundle
          </AnimatedButton>
        </div>
      </GlassCard>
    </div>
  );

  const renderTesting = () => (
    <div className="space-y-6">
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display">Testing Suite</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatedButton
            variant="primary"
            onClick={() => setActiveTab('testing')}
            className="flex items-center gap-2"
          >
            <TestTube size={20} />
            Run Accessibility Tests
          </AnimatedButton>
          <AnimatedButton
            variant="secondary"
            onClick={() => setActiveTab('testing')}
            className="flex items-center gap-2"
          >
            <Eye size={20} />
            Test Responsiveness
          </AnimatedButton>
        </div>
      </GlassCard>

      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display">Test Results</h3>
        <div className="space-y-3">
          {[
            { test: 'Color Contrast', status: 'pass', message: 'All icons meet WCAG contrast requirements' },
            { test: 'Screen Reader Support', status: 'pass', message: 'Icons have proper accessibility labels' },
            { test: 'Keyboard Navigation', status: 'pass', message: 'All interactive icons are keyboard accessible' },
            { test: 'Reduced Motion', status: 'warning', message: 'Some animations ignore reduced motion preferences' }
          ].map((result, index) => (
            <div key={index} className="flex items-center gap-3 p-3 bg-oneshot-card/30 rounded-lg">
              {result.status === 'pass' ? (
                <CheckCircle size={20} className="text-green-400" />
              ) : result.status === 'warning' ? (
                <Warning size={20} className="text-yellow-400" />
              ) : (
                <XCircle size={20} className="text-red-400" />
              )}
              <div className="flex-1">
                <h4 className="font-medium text-oneshot-text">{result.test}</h4>
                <p className="text-sm text-oneshot-text-muted">{result.message}</p>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview': return renderOverview();
      case 'icons': return renderIcons();
      case 'components': return renderComponents();
      case 'animations': return renderAnimations();
      case 'cultural': return renderCultural();
      case 'performance': return renderPerformance();
      case 'testing': return renderTesting();
      default: return renderOverview();
    }
  };

  return (
    <div className="min-h-screen bg-oneshot-bg text-oneshot-text">
      {/* Celebration Animations */}
      <NigerianFireworks trigger={showCelebration} variant={celebrationType} />
      <NigerianSuccessMessage 
        isVisible={showCelebration} 
        variant={celebrationType}
        message={celebrationType === 'win' ? "You don win! Congrats, my guy!" : 
                celebrationType === 'achievement' ? "New achievement unlocked! You too much!" : 
                "Level up! You dey improve well well!"}
      />

      <div className="p-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <h1 className="text-4xl font-bold mb-4 font-display flex items-center justify-center gap-3">
              <Sparkle size={40} className="text-oneshot-primary" />
              Premium UI Dashboard
              <Sparkle size={40} className="text-oneshot-accent" />
            </h1>
            <p className="text-lg text-oneshot-text-muted font-body max-w-3xl mx-auto">
              Comprehensive dashboard showcasing all premium UI components, 
              icons, animations, and cultural elements.
            </p>
          </motion.div>

          {/* Tabs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-8"
          >
            <PremiumTabs
              tabs={tabs}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              variant="default"
            />
          </motion.div>

          {/* Tab Content */}
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {renderTabContent()}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default PremiumUIDashboard;
