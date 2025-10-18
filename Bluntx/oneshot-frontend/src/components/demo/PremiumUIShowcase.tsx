import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Flag, Crown, Star, Sparkle, Play, Gear, Bell, Trophy, Users, Target, Heart, ChartLine, Palette } from 'phosphor-react';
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
  AchievementBadge
} from '../ui';
import { AnkaraPattern, NigerianFlagStripes } from '../ui/NigerianCulturalElements';
import { NigerianFireworks, NigerianSuccessMessage } from '../ui/NigerianCelebrationAnimations';

const PremiumUIShowcase: React.FC = () => {
  const [activeTab, setActiveTab] = useState('icons');
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationType, setCelebrationType] = useState<'win' | 'achievement' | 'levelup'>('win');
  const [rating, setRating] = useState(4);
  const [selectedOption, setSelectedOption] = useState('');

  const triggerCelebration = (type: 'win' | 'achievement' | 'levelup') => {
    setCelebrationType(type);
    setShowCelebration(true);
    setTimeout(() => setShowCelebration(false), 3000);
  };

  const sampleData = [
    { label: 'Wins', value: 85, color: '#00FF66' },
    { label: 'Losses', value: 15, color: '#FF6B6B' },
    { label: 'Draws', value: 10, color: '#FFB86B' }
  ];

  const leaderboardData = [
    { id: '1', name: 'Adebayo', score: 2500, rank: 1, avatarVariant: 'crown' as const, badgeVariant: 'legendary' as const },
    { id: '2', name: 'Chioma', score: 2300, rank: 2, avatarVariant: 'ankara' as const, badgeVariant: 'epic' as const },
    { id: '3', name: 'Emeka', score: 2100, rank: 3, avatarVariant: 'gradient' as const, badgeVariant: 'rare' as const }
  ];

  const breadcrumbItems = [
    { label: 'Home', path: '/' },
    { label: 'Showcase', path: '/showcase' },
    { label: 'Premium UI', path: '/showcase/premium' }
  ];

  const selectOptions = [
    { value: 'lagos', label: 'Lagos', icon: <Flag size={16} /> },
    { value: 'abuja', label: 'Abuja', icon: <Crown size={16} /> },
    { value: 'kano', label: 'Kano', icon: <Star size={16} /> }
  ];

  const tabs = [
    { id: 'icons', label: 'Premium Icons', icon: <Sparkle size={20} /> },
    { id: 'animations', label: 'Animations', icon: <Play size={20} /> },
    { id: 'components', label: 'Components', icon: <Gear size={20} /> },
    { id: 'cultural', label: 'Cultural', icon: <Flag size={20} /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell size={20} /> }
  ];

  const renderIconsSection = () => (
    <div className="space-y-6">
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display flex items-center gap-2">
          <Trophy size={24} className="text-oneshot-primary" />
          Premium Trophy Icons
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <PremiumTrophyIcon size={48} variant="classic" />
            <p className="text-sm mt-2 font-body">Classic</p>
          </div>
          <div className="text-center">
            <PremiumTrophyIcon size={48} variant="nigerian" />
            <p className="text-sm mt-2 font-body">Nigerian</p>
          </div>
          <div className="text-center">
            <PremiumTrophyIcon size={48} variant="obelisk" />
            <p className="text-sm mt-2 font-body">Obelisk</p>
          </div>
          <div className="text-center">
            <PremiumTrophyIcon size={48} variant="premium" />
            <p className="text-sm mt-2 font-body">Premium</p>
          </div>
        </div>
      </GlassCard>

      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display flex items-center gap-2">
          <Users size={24} className="text-oneshot-accent" />
          Premium Avatar Icons
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <PremiumAvatarIcon size={48} variant="gradient" />
            <p className="text-sm mt-2 font-body">Gradient</p>
          </div>
          <div className="text-center">
            <PremiumAvatarIcon size={48} variant="ankara" />
            <p className="text-sm mt-2 font-body">Ankara</p>
          </div>
          <div className="text-center">
            <PremiumAvatarIcon size={48} variant="crown" />
            <p className="text-sm mt-2 font-body">Crown</p>
          </div>
          <div className="text-center">
            <PremiumAvatarIcon size={48} variant="ankara" />
            <p className="text-sm mt-2 font-body">Ankara</p>
          </div>
        </div>
      </GlassCard>

      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display flex items-center gap-2">
          <Target size={24} className="text-oneshot-primary" />
          Premium Pool Icons
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div className="text-center">
            <PremiumPoolBallIcon size={48} variant="8-ball" />
            <p className="text-sm mt-2 font-body">8-Ball</p>
          </div>
          <div className="text-center">
            <PremiumPoolBallIcon size={48} variant="cue-ball" />
            <p className="text-sm mt-2 font-body">Cue Ball</p>
          </div>
          <div className="text-center">
            <PremiumPoolBallIcon size={48} variant="striped" />
            <p className="text-sm mt-2 font-body">Striped</p>
          </div>
        </div>
      </GlassCard>
    </div>
  );

  const renderAnimationsSection = () => (
    <div className="space-y-6">
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display flex items-center gap-2">
          <Play size={24} className="text-oneshot-primary" />
          Celebration Animations
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <AnimatedButton 
            variant="primary" 
            onClick={() => triggerCelebration('win')}
            className="flex items-center gap-2"
          >
            <Trophy size={20} />
            Trigger Win Celebration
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
            variant="secondary" 
            onClick={() => triggerCelebration('levelup')}
            className="flex items-center gap-2"
          >
            <Crown size={20} />
            Trigger Level Up
          </AnimatedButton>
        </div>
      </GlassCard>

      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display flex items-center gap-2">
          <Heart size={24} className="text-oneshot-accent" />
          Interactive Elements
        </h3>
        <div className="space-y-4">
          <div className="flex gap-2">
            <PremiumBadge variant="primary">Achievement</PremiumBadge>
            <PremiumBadge variant="success">Level</PremiumBadge>
            <PremiumBadge variant="neutral">Status</PremiumBadge>
          </div>
          <p className="text-sm text-oneshot-text-muted font-body">
            Premium badges and interactive elements
          </p>
        </div>
      </GlassCard>
    </div>
  );

  const renderComponentsSection = () => (
    <div className="space-y-6">
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display flex items-center gap-2">
          <ChartLine size={24} className="text-oneshot-primary" />
          Progress & Badges
        </h3>
        <div className="space-y-6">
          <div>
            <h4 className="font-medium mb-2 text-oneshot-text">Experience Progress</h4>
            <PremiumProgressBar
              progress={75}
              label="Experience"
            />
          </div>
          <div>
            <h4 className="font-medium mb-2 text-oneshot-text">Achievement Badges</h4>
            <div className="flex gap-2 flex-wrap">
              <PremiumBadge variant="primary">Primary</PremiumBadge>
              <PremiumBadge variant="success">Success</PremiumBadge>
              <PremiumBadge variant="neutral">Info</PremiumBadge>
              <PremiumBadge variant="warning">Warning</PremiumBadge>
              <PremiumBadge variant="danger">Danger</PremiumBadge>
            </div>
          </div>
        </div>
      </GlassCard>

      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display flex items-center gap-2">
          <Users size={24} className="text-oneshot-accent" />
          Avatar Showcase
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <PremiumAvatarIcon size={64} variant="gradient" />
            <p className="text-sm mt-2 font-body">Gradient</p>
          </div>
          <div className="text-center">
            <PremiumAvatarIcon size={64} variant="ankara" />
            <p className="text-sm mt-2 font-body">Ankara</p>
          </div>
          <div className="text-center">
            <PremiumAvatarIcon size={64} variant="crown" />
            <p className="text-sm mt-2 font-body">Crown</p>
          </div>
          <div className="text-center">
            <PremiumAvatarIcon size={64} variant="ankara" />
            <p className="text-sm mt-2 font-body">Ankara</p>
          </div>
        </div>
      </GlassCard>
    </div>
  );

  const renderCulturalSection = () => (
    <div className="space-y-6">
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display flex items-center gap-2">
          <Flag size={24} className="text-oneshot-primary" />
          Nigerian Cultural Elements
        </h3>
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
        <h3 className="text-xl font-bold mb-4 font-display flex items-center gap-2">
          <Palette size={24} className="text-oneshot-accent" />
          Theme Switcher
        </h3>
        <PremiumThemeSwitcher
          currentTheme="default"
          showPreview
        />
      </GlassCard>
    </div>
  );

  const renderNotificationsSection = () => (
    <div className="space-y-6">
      <NotificationDemo />
      
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display flex items-center gap-2">
          <Bell size={24} className="text-oneshot-primary" />
          Loading & Error States
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <h4 className="font-medium mb-2 text-oneshot-text">Loading Skeleton</h4>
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

  const renderTabContent = () => {
    switch (activeTab) {
      case 'icons': return renderIconsSection();
      case 'animations': return renderAnimationsSection();
      case 'components': return renderComponentsSection();
      case 'cultural': return renderCulturalSection();
      case 'notifications': return renderNotificationsSection();
      default: return renderIconsSection();
    }
  };

  return (
    <div className="min-h-screen bg-oneshot-bg text-oneshot-text p-4">
      {/* Celebration Animations */}
      <NigerianFireworks trigger={showCelebration} variant={celebrationType} />
      <NigerianSuccessMessage 
        isVisible={showCelebration} 
        variant={celebrationType}
        message={celebrationType === 'win' ? "You don win! Congrats, my guy!" : 
                celebrationType === 'achievement' ? "New achievement unlocked! You too much!" : 
                "Level up! You dey improve well well!"}
      />

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold mb-4 font-display flex items-center justify-center gap-3">
            <Sparkle size={40} className="text-oneshot-primary" />
            Premium UI Showcase
            <Sparkle size={40} className="text-oneshot-primary" />
          </h1>
          <p className="text-lg text-oneshot-text-muted font-body max-w-2xl mx-auto">
            Experience the full range of premium UI components with Nigerian cultural elements, 
            animations, and modern design patterns.
          </p>
        </motion.div>

        {/* Breadcrumb */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <GlassCard className="p-3">
            <nav className="flex items-center space-x-2 text-sm font-body">
              {breadcrumbItems.map((item, index) => (
                <React.Fragment key={index}>
                  <a
                    href={item.path}
                    className={`transition-colors ${
                      index === breadcrumbItems.length - 1
                        ? 'text-oneshot-primary font-bold'
                        : 'text-oneshot-text-muted hover:text-oneshot-primary'
                    }`}
                  >
                    {item.label}
                  </a>
                  {index < breadcrumbItems.length - 1 && (
                    <span className="text-oneshot-text-muted">/</span>
                  )}
                </React.Fragment>
              ))}
            </nav>
          </GlassCard>
        </motion.div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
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
  );
};

export default PremiumUIShowcase;