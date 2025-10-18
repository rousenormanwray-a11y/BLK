import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PoolIcons } from '../icons/PoolIcons';
import { useResponsive } from '../../contexts/ResponsiveContext';
import { ResponsiveLayout, ResponsiveGrid, ResponsiveText } from '../common/ResponsiveLayout';
import { useAuth } from '../../contexts/AuthContext';
import { useTranslation } from '../../contexts/TranslationContext';
import { isDevelopmentMode } from '../../services/testAccount';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumTrophyIcon, 
  PageTransition,
  PremiumPoolBallIcon,
  PremiumCueStickIcon,
  PremiumVenueIcon,
  PremiumAvatarIcon
} from '../ui';
import { motion } from 'framer-motion';
import { ChartLine, Gear, Star } from 'phosphor-react';
import { NigerianFireworks, NigerianSuccessMessage } from '../ui/NigerianCelebrationAnimations';

const Dashboard: React.FC = () => {
  const [showQuickStats, setShowQuickStats] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationType, setCelebrationType] = useState<'win' | 'achievement' | 'levelup'>('win');
  // const [activeTab, setActiveTab] = useState<'overview' | 'stats' | 'achievements'>('overview');
  const { isMobile, isTablet, isDesktop } = useResponsive();
  const { user } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const triggerCelebration = (type: 'win' | 'achievement' | 'levelup') => {
    setCelebrationType(type);
    setShowCelebration(true);
    setTimeout(() => setShowCelebration(false), 3000);
  };
  
  return (
    <PageTransition>
      {/* Nigerian Celebration Animations */}
      <NigerianFireworks trigger={showCelebration} variant={celebrationType} />
      <NigerianSuccessMessage 
        isVisible={showCelebration} 
        variant={celebrationType}
        message={celebrationType === 'win' ? t('dashboard.celebration_win') : 
                celebrationType === 'achievement' ? t('dashboard.celebration_achievement') : 
                t('dashboard.celebration_levelup')}
      />
      
      <div className="min-h-screen bg-oneshot-bg text-oneshot-text">
        <ResponsiveLayout 
          maxWidth={isMobile ? 'full' : isTablet ? 'lg' : 'xl'}
          padding={isMobile ? 'sm' : 'md'}
          spacing={isMobile ? 'sm' : 'md'}
        >
          {/* Enhanced Header */}
          <motion.div 
            className="mb-8"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-12 h-12 gradient-primary rounded-full flex items-center justify-center shadow-glow">
                <PremiumTrophyIcon size={24} variant="obelisk" />
              </div>
              <div>
                <ResponsiveText 
                  size={{ mobile: 'lg', tablet: 'xl', desktop: '2xl' }}
                  weight="bold"
                  className="font-headline text-gradient"
                >
                  How far, King?
                </ResponsiveText>
                <ResponsiveText 
                  size={{ mobile: 'xs', tablet: 'sm', desktop: 'base' }}
                  className="text-oneshot-text-muted font-body"
                >
                  E be like say today na your day!
                </ResponsiveText>
              </div>
            </div>
            <ResponsiveText 
              size={{ mobile: 'xs', tablet: 'sm', desktop: 'base' }}
              className="text-oneshot-text-muted font-body"
            >
              Ready to show your moves?
            </ResponsiveText>
          </motion.div>

        {/* Quick Access for Admin/Staff Users */}
        {isDevelopmentMode() && user && (user.role === 'admin' || user.role === 'attendant' || user.role === 'agent') && (
          <GlassCard className="mb-6 bg-gradient-to-r from-oneshot-primary/10 to-oneshot-accent/10 border-oneshot-primary/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                  <span className="text-lg">
                    {user.role === 'admin' ? '👑' : user.role === 'attendant' ? '🏢' : '🏪'}
                  </span>
                </div>
                <div>
                  <h3 className="font-bold text-sm">Quick Access</h3>
                  <p className="text-xs text-oneshot-text-muted">
                    {user.role === 'admin' ? t('dashboard.admin_panel') : user.role === 'attendant' ? t('dashboard.attendant_console') : t('dashboard.agent_dashboard')}
                  </p>
                </div>
              </div>
              <AnimatedButton
                onClick={() => {
                  const path = user.role === 'admin' ? '/admin' : user.role === 'attendant' ? '/attendant' : '/agent';
                  navigate(path);
                }}
                variant="primary"
                size="sm"
              >
                Open
              </AnimatedButton>
            </div>
          </GlassCard>
        )}
        
        {/* Enhanced Wallet Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <GlassCard className="p-8 mb-8 shadow-glow hover-lift">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-base font-display flex items-center space-x-3">
                <PremiumPoolBallIcon size={20} variant="8-ball" />
                <span>Rack Balance</span>
              </h2>
              <div className="flex items-center space-x-2">
                <button 
                  onClick={() => setShowQuickStats(!showQuickStats)}
                  className="w-8 h-8 bg-oneshot-primary/20 rounded-full flex items-center justify-center hover:bg-oneshot-primary/30 transition-colors hover-glow"
                >
                  <ChartLine className="w-4 h-4 text-oneshot-primary" />
                </button>
                <div className="w-8 h-8 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                  <Gear className="w-4 h-4 text-oneshot-primary" />
                </div>
              </div>
            </div>
          
          <div className="text-3xl font-mono text-oneshot-primary mb-6 text-glow">₦{(25000).toLocaleString()}</div>
          
          {/* Enhanced Quick Stats Toggle */}
          {showQuickStats && (
            <div className="mb-6 p-6 bg-oneshot-bg rounded-xl animate-fade-in">
              <div className="grid grid-cols-2 gap-6 text-xs">
                <div className="text-center">
                  <div className="text-oneshot-text-muted font-body">This Month</div>
                  <div className="font-bold text-green-400 font-mono">+₦8,500</div>
                </div>
                <div className="text-center">
                  <div className="text-oneshot-text-muted font-body">Escrow</div>
                  <div className="font-bold text-orange-400 font-mono">₦5,000</div>
                </div>
              </div>
            </div>
          )}
          
          <div className="flex gap-3">
            <AnimatedButton
              variant="primary"
              size="lg"
              className="flex-1"
              icon="plus"
            >
              Top Up
            </AnimatedButton>
            <AnimatedButton
              variant="secondary"
              size="lg"
              className="flex-1"
              icon="none"
            >
              Cash Out
            </AnimatedButton>
          </div>
          </GlassCard>
        </motion.div>
        
        {/* Enhanced Quick Actions - Hidden on Desktop */}
        <motion.div 
          className="mb-6 lg:hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <ResponsiveGrid 
            cols={{ mobile: 2, tablet: 2, desktop: 4 }}
            gap={isMobile ? 'sm' : 'md'}
          >
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: 0.5 }}
          >
            <GlassCard 
              className="group p-4 text-center hover-lift cursor-pointer" 
              onClick={() => {
                triggerCelebration('win');
                navigate('/challenges');
              }}
            >
              <div className="w-14 h-14 gradient-primary rounded-xl flex items-center justify-center mx-auto mb-3 shadow-glow group-hover:shadow-glow-accent transition-all duration-300">
                <PremiumTrophyIcon size={28} variant="nigerian" />
              </div>
              <div className="font-display text-sm">Quick Match</div>
              <div className="text-xs text-oneshot-text-muted mt-1 font-body">Find opponents</div>
            </GlassCard>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: 0.6 }}
          >
            <GlassCard 
              className="group p-4 text-center hover-lift cursor-pointer" 
              onClick={() => navigate('/leaderboard')}
            >
              <div className="w-14 h-14 gradient-gold rounded-xl flex items-center justify-center mx-auto mb-3 shadow-glow-gold group-hover:shadow-glow transition-all duration-300">
                <PremiumTrophyIcon size={28} variant="premium" />
              </div>
              <div className="font-display text-sm">Show Me Kings</div>
            </GlassCard>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: 0.7 }}
          >
            <GlassCard 
              className="group p-4 text-center hover-lift cursor-pointer" 
              onClick={() => navigate('/bookings')}
            >
              <div className="w-14 h-14 gradient-cyan rounded-xl flex items-center justify-center mx-auto mb-3 shadow-glow group-hover:shadow-glow-accent transition-all duration-300">
                <PremiumVenueIcon size={28} variant="pool-hall" />
              </div>
              <div className="font-display text-sm">Book Table</div>
              <div className="text-xs text-oneshot-text-muted mt-1 font-body">Reserve now</div>
            </GlassCard>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: 0.8 }}
          >
            <GlassCard 
              className="group p-4 text-center hover-lift cursor-pointer" 
              onClick={() => navigate('/crews')}
            >
              <div className="w-14 h-14 gradient-purple rounded-xl flex items-center justify-center mx-auto mb-3 shadow-glow group-hover:shadow-glow transition-all duration-300">
                <PremiumAvatarIcon size={28} variant="ankara" />
              </div>
              <div className="font-display text-sm">Join Crew</div>
              <div className="text-xs text-oneshot-text-muted mt-1 font-body">Team up</div>
            </GlassCard>
          </motion.div>
          </ResponsiveGrid>
        </motion.div>
        
        {/* Enhanced Hype Feed - Bigger on Desktop */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <GlassCard className={`p-8 ${isDesktop ? 'lg:p-10' : ''} shadow-glow`}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-base font-display flex items-center space-x-3">
                <Star className="w-5 h-5 text-oneshot-accent" />
                <span>Hype Feed</span>
              </h2>
              <button className="text-oneshot-primary text-sm font-body hover:text-green-400 transition-colors hover-glow">
                View All
              </button>
            </div>
            <div className="text-center text-oneshot-text-muted py-8">
              <div className="w-20 h-20 gradient-primary/20 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse-glow">
                <Star className="w-10 h-10 text-oneshot-primary" />
              </div>
              <p className="text-sm font-body mb-2">No gist yet. Be the first to make noise!</p>
              <button className="mt-3 text-oneshot-primary text-sm font-display hover:text-green-400 transition-colors hover-glow">
                Share your win
              </button>
            </div>
          </GlassCard>
        </motion.div>
      </ResponsiveLayout>
    </div>
    </PageTransition>
  );
};

export default Dashboard;
