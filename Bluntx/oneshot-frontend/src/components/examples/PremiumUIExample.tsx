// @ts-nocheck
// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Trophy, Target, Sparkle, Flag, Info, Crown, Medal } from 'phosphor-react';
import {
  GlassCard,
  AnimatedButton,
  PremiumTrophyIcon,
  PremiumAvatarIcon,
  PremiumPoolBallIcon,
  PremiumCueStickIcon,
  PremiumVenueIcon,
  PremiumProgressBar,
  PremiumBadge,
  useConfetti,
  useAnalytics,
  useTheme,
  NigerianChallengeSkeleton,
  NigerianEmptyCard,
  NigerianErrorCard
} from '../ui';

const PremiumUIExample: React.FC = () => {
  const [activeDemo, setActiveDemo] = useState('overview');
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationType, setCelebrationType] = useState<'win' | 'achievement' | 'levelup' | 'tournament'>('win');
  const [progress, setProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [showError, setShowError] = useState(false);
  const [showEmpty, setShowEmpty] = useState(false);

  // Premium UI hooks
  const { triggerCelebration, triggerNigerianCelebration } = useConfetti();
  const { trackEvent } = useAnalytics();
  const { currentTheme, setTheme } = useTheme();

  // Demo data
  const [userStats] = useState({
    level: 15,
    experience: 75,
    wins: 42,
    losses: 18,
    earnings: 125000,
    winRate: 70
  });

  const [challenges] = useState([
    { id: 1, opponent: 'LagosKing', stake: 5000, status: 'pending', venue: 'Cue Masters' },
    { id: 2, opponent: 'IbadanAce', stake: 3000, status: 'accepted', venue: 'Pool Palace' },
    { id: 3, opponent: 'AbujaPro', stake: 8000, status: 'completed', venue: 'Elite Cues' }
  ]);

  // Simulate progress animation
  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(prev => (prev + 1) % 101);
    }, 100);
    return () => clearInterval(timer);
  }, []);

  const handleCelebration = (type: 'win' | 'achievement' | 'levelup' | 'tournament') => {
    setCelebrationType(type);
    setShowCelebration(true);
    triggerCelebration(type);
    setTimeout(() => setShowCelebration(false), 3000);
  };

  const handleNigerianCelebration = (type: 'win' | 'achievement' | 'levelup' | 'tournament') => {
    setCelebrationType(type);
    setShowCelebration(true);
    // Map levelup to achievement for Nigerian celebration
    const celebrationType = type === 'levelup' ? 'achievement' : type;
    triggerNigerianCelebration(celebrationType as 'win' | 'achievement' | 'tournament');
    setTimeout(() => setShowCelebration(false), 3000);
  };

  const demos = [
    { id: 'overview', label: 'Overview', icon: <Star size={20} /> },
    { id: 'icons', label: 'Icons', icon: <Trophy size={20} /> },
    { id: 'components', label: 'Components', icon: <Target size={20} /> },
    { id: 'celebrations', label: 'Celebrations', icon: <Sparkle size={20} /> },
    { id: 'themes', label: 'Themes', icon: <Flag size={20} /> },
    { id: 'states', label: 'States', icon: <Info size={20} /> }
  ];

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Header */}
      <GlassCard className="p-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <PremiumTrophyIcon size={64} variant="nigerian" className="mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-oneshot-text mb-2 font-display">
            Premium UI System
          </h1>
          <p className="text-oneshot-text-muted text-lg font-body">
            Comprehensive premium UI components with Nigerian cultural integration
          </p>
        </motion.div>
      </GlassCard>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-4 text-center">
          <div className="flex items-center justify-center mb-2">
            <Trophy size={24} className="text-oneshot-primary" />
          </div>
          <div className="text-2xl font-bold text-oneshot-text">{userStats.wins}</div>
          <div className="text-sm text-oneshot-text-muted">Wins</div>
        </GlassCard>

        <GlassCard className="p-4 text-center">
          <div className="flex items-center justify-center mb-2">
            <Target size={24} className="text-oneshot-accent" />
          </div>
          <div className="text-2xl font-bold text-oneshot-text">{userStats.winRate}%</div>
          <div className="text-sm text-oneshot-text-muted">Win Rate</div>
        </GlassCard>

        <GlassCard className="p-4 text-center">
          <div className="flex items-center justify-center mb-2">
            <Star size={24} className="text-oneshot-gold" />
          </div>
          <div className="text-2xl font-bold text-oneshot-text">₦{userStats.earnings.toLocaleString()}</div>
          <div className="text-sm text-oneshot-text-muted">Earnings</div>
        </GlassCard>

        <GlassCard className="p-4 text-center">
          <div className="flex items-center justify-center mb-2">
            <Crown size={24} className="text-oneshot-success" />
          </div>
          <div className="text-2xl font-bold text-oneshot-text">Level {userStats.level}</div>
          <div className="text-sm text-oneshot-text-muted">Current Level</div>
        </GlassCard>
      </div>

      {/* Progress Section */}
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold text-oneshot-text mb-4 font-display">
          Experience Progress
        </h3>
        <PremiumProgressBar 
          progress={progress} 
          size="lg" 
          showPercentage={true}
          className="mb-4"
        />
        <div className="flex justify-between text-sm text-oneshot-text-muted">
          <span>Level {userStats.level}</span>
          <span>Level {userStats.level + 1}</span>
        </div>
      </GlassCard>
    </div>
  );

  const renderIcons = () => (
    <div className="space-y-6">
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold text-oneshot-text mb-6 font-display">
          Premium Icons Showcase
        </h3>
        
        {/* Trophy Icons */}
        <div className="mb-8">
          <h4 className="text-lg font-semibold text-oneshot-text mb-4">Trophy Icons</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <PremiumTrophyIcon size={48} variant="nigerian" className="mx-auto mb-2" />
              <p className="text-sm text-oneshot-text-muted">Nigerian</p>
            </div>
            <div className="text-center">
              <PremiumTrophyIcon size={48} variant="obelisk" className="mx-auto mb-2" />
              <p className="text-sm text-oneshot-text-muted">Obelisk</p>
            </div>
            <div className="text-center">
              <PremiumTrophyIcon size={48} variant="premium" className="mx-auto mb-2" />
              <p className="text-sm text-oneshot-text-muted">Premium</p>
            </div>
            <div className="text-center">
              <PremiumTrophyIcon size={48} variant="classic" className="mx-auto mb-2" />
              <p className="text-sm text-oneshot-text-muted">Classic</p>
            </div>
          </div>
        </div>

        {/* Avatar Icons */}
        <div className="mb-8">
          <h4 className="text-lg font-semibold text-oneshot-text mb-4">Avatar Icons</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <PremiumAvatarIcon size={48} variant="ankara" className="mx-auto mb-2" />
              <p className="text-sm text-oneshot-text-muted">Ankara</p>
            </div>
            <div className="text-center">
              <PremiumAvatarIcon size={48} variant="gradient" className="mx-auto mb-2" />
              <p className="text-sm text-oneshot-text-muted">Gradient</p>
            </div>
            <div className="text-center">
              <PremiumAvatarIcon size={48} variant="crown" className="mx-auto mb-2" />
              <p className="text-sm text-oneshot-text-muted">Crown</p>
            </div>
            <div className="text-center">
              <PremiumAvatarIcon size={48} variant="ankara" className="mx-auto mb-2" />
              <p className="text-sm text-oneshot-text-muted">Nigerian</p>
            </div>
          </div>
        </div>

        {/* Game Icons */}
        <div>
          <h4 className="text-lg font-semibold text-oneshot-text mb-4">Game Icons</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <PremiumPoolBallIcon size={48} variant="8-ball" className="mx-auto mb-2" />
              <p className="text-sm text-oneshot-text-muted">8-Ball</p>
            </div>
            <div className="text-center">
              <PremiumCueStickIcon size={48} variant="premium" className="mx-auto mb-2" />
              <p className="text-sm text-oneshot-text-muted">Cue Stick</p>
            </div>
            <div className="text-center">
              <PremiumVenueIcon size={48} variant="pool-hall" className="mx-auto mb-2" />
              <p className="text-sm text-oneshot-text-muted">Pool Hall</p>
            </div>
            <div className="text-center">
              <PremiumVenueIcon size={48} variant="lounge" className="mx-auto mb-2" />
              <p className="text-sm text-oneshot-text-muted">Lounge</p>
            </div>
          </div>
        </div>
      </GlassCard>
    </div>
  );

  const renderComponents = () => (
    <div className="space-y-6">
      {/* Buttons */}
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold text-oneshot-text mb-6 font-display">
          Animated Buttons
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatedButton variant="primary" size="lg">
            Primary Button
          </AnimatedButton>
          <AnimatedButton variant="secondary" size="lg">
            Secondary Button
          </AnimatedButton>
          <AnimatedButton variant="danger" size="lg">
            Danger Button
          </AnimatedButton>
          <AnimatedButton variant="success" size="lg">
            Success Button
          </AnimatedButton>
          <AnimatedButton variant="danger" size="lg">
            Warning Button
          </AnimatedButton>
          <AnimatedButton variant="ghost" size="lg">
            Info Button
          </AnimatedButton>
        </div>
      </GlassCard>

      {/* Badges */}
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold text-oneshot-text mb-6 font-display">
          Premium Badges
        </h3>
        <div className="flex flex-wrap gap-4">
          <PremiumBadge variant="primary">Primary</PremiumBadge>
          <PremiumBadge variant="success">Success</PremiumBadge>
          <PremiumBadge variant="danger">Danger</PremiumBadge>
          <PremiumBadge variant="danger">Warning</PremiumBadge>
          <PremiumBadge variant="neutral">Info</PremiumBadge>
          <PremiumBadge variant="primary">Accent</PremiumBadge>
          <PremiumBadge variant="neutral">Neutral</PremiumBadge>
        </div>
      </GlassCard>

      {/* Progress Bars */}
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold text-oneshot-text mb-6 font-display">
          Progress Bars
        </h3>
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-medium text-oneshot-text mb-2">Small</h4>
            <PremiumProgressBar progress={75} size="sm" />
          </div>
          <div>
            <h4 className="text-sm font-medium text-oneshot-text mb-2">Medium</h4>
            <PremiumProgressBar progress={60} size="md" showPercentage={true} />
          </div>
          <div>
            <h4 className="text-sm font-medium text-oneshot-text mb-2">Large</h4>
            <PremiumProgressBar progress={90} size="lg" showPercentage={true} />
          </div>
        </div>
      </GlassCard>
    </div>
  );

  const renderCelebrations = () => (
    <div className="space-y-6">
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold text-oneshot-text mb-6 font-display">
          Celebration System
        </h3>
        <p className="text-oneshot-text-muted mb-6 font-body">
          Test different celebration types with Nigerian cultural themes.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <h4 className="text-lg font-semibold text-oneshot-text">Standard Celebrations</h4>
            <AnimatedButton 
              variant="primary" 
              onClick={() => handleCelebration('win')}
              className="w-full"
            >
              <Trophy size={20} className="mr-2" />
              Win Celebration
            </AnimatedButton>
            <AnimatedButton 
              variant="success" 
              onClick={() => handleCelebration('achievement')}
              className="w-full"
            >
              <Medal size={20} className="mr-2" />
              Achievement Celebration
            </AnimatedButton>
            <AnimatedButton 
              variant="danger" 
              onClick={() => handleCelebration('levelup')}
              className="w-full"
            >
              <Crown size={20} className="mr-2" />
              Level Up Celebration
            </AnimatedButton>
            <AnimatedButton 
              variant="ghost" 
              onClick={() => handleCelebration('tournament')}
              className="w-full"
            >
              <Flag size={20} className="mr-2" />
              Tournament Celebration
            </AnimatedButton>
          </div>

          <div className="space-y-3">
            <h4 className="text-lg font-semibold text-oneshot-text">Nigerian Celebrations</h4>
            <AnimatedButton 
              variant="primary" 
              onClick={() => handleNigerianCelebration('win')}
              className="w-full"
            >
              <Flag size={20} className="mr-2" />
              Nigerian Win
            </AnimatedButton>
            <AnimatedButton 
              variant="success" 
              onClick={() => handleNigerianCelebration('achievement')}
              className="w-full"
            >
              <Star size={20} className="mr-2" />
              Nigerian Achievement
            </AnimatedButton>
            <AnimatedButton 
              variant="danger" 
              onClick={() => handleNigerianCelebration('levelup')}
              className="w-full"
            >
              <Crown size={20} className="mr-2" />
              Nigerian Level Up
            </AnimatedButton>
            <AnimatedButton 
              variant="ghost" 
              onClick={() => handleNigerianCelebration('tournament')}
              className="w-full"
            >
              <Trophy size={20} className="mr-2" />
              Nigerian Tournament
            </AnimatedButton>
          </div>
        </div>
      </GlassCard>
    </div>
  );

  const renderThemes = () => (
    <div className="space-y-6">
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold text-oneshot-text mb-6 font-display">
          Theme System
        </h3>
        <p className="text-oneshot-text-muted mb-6 font-body">
          Current theme: <span className="text-oneshot-primary font-semibold">{currentTheme}</span>
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatedButton 
            variant="primary" 
            onClick={() => setTheme('Dark Premium')}
            className="w-full"
          >
            Dark Premium
          </AnimatedButton>
          <AnimatedButton 
            variant="ghost" 
            onClick={() => setTheme('Light Premium')}
            className="w-full"
          >
            Light Premium
          </AnimatedButton>
          <AnimatedButton 
            variant="success" 
            onClick={() => setTheme('Nigerian Pride')}
            className="w-full"
          >
            Nigerian Pride
          </AnimatedButton>
          <AnimatedButton 
            variant="danger" 
            onClick={() => setTheme('Ankara Vibes')}
            className="w-full"
          >
            Ankara Vibes
          </AnimatedButton>
          <AnimatedButton 
            variant="ghost" 
            onClick={() => setTheme('Royal Gold')}
            className="w-full"
          >
            Royal Gold
          </AnimatedButton>
        </div>
      </GlassCard>

      {/* Theme Preview */}
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold text-oneshot-text mb-4 font-display">
          Theme Preview
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div className="bg-oneshot-primary text-black p-3 rounded-lg text-center font-semibold">
              Primary Color
            </div>
            <div className="bg-oneshot-accent text-black p-3 rounded-lg text-center font-semibold">
              Accent Color
            </div>
            <div className="bg-oneshot-success text-white p-3 rounded-lg text-center font-semibold">
              Success Color
            </div>
          </div>
          <div className="space-y-3">
            <div className="bg-oneshot-danger text-white p-3 rounded-lg text-center font-semibold">
              Danger Color
            </div>
            <div className="bg-oneshot-warning text-black p-3 rounded-lg text-center font-semibold">
              Warning Color
            </div>
            <div className="bg-oneshot-info text-white p-3 rounded-lg text-center font-semibold">
              Info Color
            </div>
          </div>
        </div>
      </GlassCard>
    </div>
  );

  const renderStates = () => (
    <div className="space-y-6">
      {/* Loading States */}
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold text-oneshot-text mb-6 font-display">
          Loading States
        </h3>
        <div className="space-y-4">
          <AnimatedButton 
            variant="primary" 
            onClick={() => {
              setIsLoading(true);
              setTimeout(() => setIsLoading(false), 3000);
            }}
            className="w-full"
          >
            {isLoading ? 'Loading...' : 'Test Loading State'}
          </AnimatedButton>
          
          {isLoading && (
            <NigerianChallengeSkeleton count={3} />
          )}
        </div>
      </GlassCard>

      {/* Error States */}
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold text-oneshot-text mb-6 font-display">
          Error States
        </h3>
        <div className="space-y-4">
          <AnimatedButton 
            variant="danger" 
            onClick={() => setShowError(!showError)}
            className="w-full"
          >
            {showError ? 'Hide Error' : 'Show Error State'}
          </AnimatedButton>
          
          {showError && (
            <NigerianErrorCard 
              type="network" 
              onRetry={() => setShowError(false)} 
            />
          )}
        </div>
      </GlassCard>

      {/* Empty States */}
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold text-oneshot-text mb-6 font-display">
          Empty States
        </h3>
        <div className="space-y-4">
          <AnimatedButton 
            variant="ghost" 
            onClick={() => setShowEmpty(!showEmpty)}
            className="w-full"
          >
            {showEmpty ? 'Hide Empty' : 'Show Empty State'}
          </AnimatedButton>
          
          {showEmpty && (
            <NigerianEmptyCard 
              type="challenges"
              onAction={() => setShowEmpty(false)}
            />
          )}
        </div>
      </GlassCard>
    </div>
  );

  const renderContent = () => {
    switch (activeDemo) {
      case 'overview': return renderOverview();
      case 'icons': return renderIcons();
      case 'components': return renderComponents();
      case 'celebrations': return renderCelebrations();
      default: return renderOverview();
    }
  };

  return (
    <div className="min-h-screen bg-oneshot-bg text-oneshot-text">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <motion.div 
          className="mb-6"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-center space-x-4 mb-4">
            <div className="w-12 h-12 gradient-primary rounded-full flex items-center justify-center shadow-glow">
              <Sparkle size={24} className="text-oneshot-primary" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-headline text-gradient">
                Premium UI Examples
              </h1>
              <p className="text-oneshot-text-muted text-sm sm:text-base lg:text-lg font-body">
                Comprehensive showcase of all premium UI components
              </p>
            </div>
          </div>
        </motion.div>

        {/* Navigation */}
        <motion.div 
          className="flex bg-oneshot-card rounded-lg p-1 mb-6 overflow-x-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          {demos.map((demo) => (
            <button
              key={demo.id}
              onClick={() => setActiveDemo(demo.id)}
              className={`flex-shrink-0 py-2 px-3 sm:px-4 rounded-md font-bold text-sm sm:text-base transition-colors flex items-center space-x-1 ${
                activeDemo === demo.id
                  ? 'bg-oneshot-primary text-oneshot-bg'
                  : 'text-oneshot-text-muted hover:text-oneshot-text'
              }`}
            >
              {demo.icon}
              <span className="hidden sm:inline">{demo.label}</span>
            </button>
          ))}
        </motion.div>

        {/* Content */}
        <motion.div
          key={activeDemo}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {renderContent()}
        </motion.div>

        {/* Celebration Modal */}
        <AnimatePresence>
          {showCelebration && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center"
            >
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                className="bg-oneshot-card border border-oneshot-primary rounded-lg p-6 text-center shadow-glow"
              >
                <PremiumTrophyIcon size={48} variant="nigerian" className="mx-auto mb-4" />
                <h3 className="text-xl font-bold text-oneshot-text mb-2">
                  {celebrationType === 'win' ? "You don win! Congrats, my guy!" : 
                   celebrationType === 'achievement' ? "New achievement unlocked! You too much!" :
                   celebrationType === 'levelup' ? "Level up! You dey improve!" :
                   "Tournament victory! Naija no dey carry last!"}
                </h3>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default PremiumUIExample;
