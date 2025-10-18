import React, { useState } from 'react';
import { useTranslation } from '../../contexts/TranslationContext';
import LanguageSwitcher from '../ui/LanguageSwitcher';
import { 
  GlassCard, 
  AnimatedButton, 
  PageTransition 
} from '../ui';
import { motion } from 'framer-motion';
import { 
  House, Target, Trophy, Users, User, Wallet, MapPin, 
  ChatCircle, Bell, Gear, Star, Heart, Share 
} from 'phosphor-react';

const FullTranslationDemo: React.FC = () => {
  const { t } = useTranslation();
  const [activeSection, setActiveSection] = useState('overview');

  const sections = [
    { id: 'overview', label: 'Overview', icon: House },
    { id: 'auth', label: 'Authentication', icon: User },
    { id: 'navigation', label: 'Navigation', icon: Target },
    { id: 'wallet', label: 'Wallet', icon: Wallet },
    { id: 'dashboard', label: 'Dashboard', icon: Star }
  ];

  const renderOverview = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-oneshot-primary mb-2">
          {t('global.app_name')}
        </h1>
        <p className="text-xl text-oneshot-text-muted mb-6">
          {t('global.brand_slogan')}
        </p>
        <p className="text-lg text-oneshot-text">
          {t('global.welcome')}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <GlassCard className="p-6 text-center">
          <House className="w-12 h-12 text-oneshot-primary mx-auto mb-4" />
          <h3 className="font-bold text-lg mb-2">{t('navigation.home')}</h3>
          <p className="text-oneshot-text-muted">{t('home.dashboard_greet', { nickname: 'King' })}</p>
        </GlassCard>

        <GlassCard className="p-6 text-center">
          <Target className="w-12 h-12 text-oneshot-primary mx-auto mb-4" />
          <h3 className="font-bold text-lg mb-2">{t('navigation.challenges')}</h3>
          <p className="text-oneshot-text-muted">{t('challenge.challenge_title')}</p>
        </GlassCard>

        <GlassCard className="p-6 text-center">
          <Trophy className="w-12 h-12 text-oneshot-primary mx-auto mb-4" />
          <h3 className="font-bold text-lg mb-2">{t('navigation.tournaments')}</h3>
          <p className="text-oneshot-text-muted">{t('tournament.tournament_list')}</p>
        </GlassCard>
      </div>

      <div className="flex justify-center space-x-4">
        <AnimatedButton variant="primary" size="lg">
          {t('global.lets_go')}
        </AnimatedButton>
        <AnimatedButton variant="secondary" size="lg">
          {t('global.cancel')}
        </AnimatedButton>
      </div>
    </div>
  );

  const renderAuth = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-oneshot-primary mb-6">Authentication Flow</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <GlassCard className="p-6">
          <h3 className="font-bold text-lg mb-4">Login Process</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1">Phone Number</label>
              <input 
                type="tel" 
                placeholder="Enter your phone number"
                className="w-full p-3 bg-oneshot-bg border border-oneshot-border-light rounded-lg"
              />
              <p className="text-xs text-oneshot-text-muted mt-1">
                {t('auth.phone_required')}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">OTP Code</label>
              <input 
                type="text" 
                placeholder="Enter 6-digit code"
                className="w-full p-3 bg-oneshot-bg border border-oneshot-border-light rounded-lg"
              />
              <p className="text-xs text-oneshot-text-muted mt-1">
                {t('auth.otp_prompt')}
              </p>
            </div>
            <AnimatedButton variant="primary" className="w-full">
              {t('auth.send_code')}
            </AnimatedButton>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <h3 className="font-bold text-lg mb-4">Error Messages</h3>
          <div className="space-y-3">
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
              <p className="text-red-400 text-sm">{t('auth.otp_error')}</p>
            </div>
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
              <p className="text-red-400 text-sm">{t('auth.verification_failed')}</p>
            </div>
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
              <p className="text-red-400 text-sm">{t('auth.phone_invalid')}</p>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );

  const renderNavigation = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-oneshot-primary mb-6">Navigation Elements</h2>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {[
          { icon: House, key: 'home' },
          { icon: Target, key: 'challenges' },
          { icon: Trophy, key: 'tournaments' },
          { icon: Users, key: 'crews' },
          { icon: User, key: 'profile' },
          { icon: Wallet, key: 'wallet' },
          { icon: MapPin, key: 'venues' },
          { icon: ChatCircle, key: 'chat' },
          { icon: Bell, key: 'notifications' },
          { icon: Gear, key: 'settings' }
        ].map(({ icon: Icon, key }) => (
          <motion.div
            key={key}
            className="flex flex-col items-center p-4 bg-oneshot-card rounded-lg hover:bg-oneshot-primary/10 transition-colors cursor-pointer"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Icon className="w-8 h-8 text-oneshot-primary mb-2" />
            <span className="text-sm font-medium text-center">
              {t(`navigation.${key}`)}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );

  const renderWallet = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-oneshot-primary mb-6">Wallet Features</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <GlassCard className="p-6">
          <h3 className="font-bold text-lg mb-4">{t('wallet.fund_wallet')}</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1">{t('wallet.choose_amount')}</label>
              <input 
                type="number" 
                placeholder="Enter amount"
                className="w-full p-3 bg-oneshot-bg border border-oneshot-border-light rounded-lg"
              />
            </div>
            <AnimatedButton variant="primary" className="w-full">
              {t('wallet.fund_wallet')}
            </AnimatedButton>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <h3 className="font-bold text-lg mb-4">{t('wallet.withdraw_cash')}</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1">Amount</label>
              <input 
                type="number" 
                placeholder="Enter amount"
                className="w-full p-3 bg-oneshot-bg border border-oneshot-border-light rounded-lg"
              />
            </div>
            <AnimatedButton variant="secondary" className="w-full">
              {t('wallet.withdraw_cash')}
            </AnimatedButton>
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
          <p className="text-green-400 text-sm">{t('wallet.payment_success')}</p>
        </div>
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
          <p className="text-red-400 text-sm">{t('wallet.payment_failed')}</p>
        </div>
        <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
          <p className="text-yellow-400 text-sm">{t('wallet.escrow_notice')}</p>
        </div>
      </div>
    </div>
  );

  const renderDashboard = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-oneshot-primary mb-6">Dashboard Elements</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <GlassCard className="p-6">
          <h3 className="font-bold text-lg mb-4">Celebration Messages</h3>
          <div className="space-y-3">
            <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
              <p className="text-green-400 text-sm">{t('dashboard.celebration_win')}</p>
            </div>
            <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
              <p className="text-blue-400 text-sm">{t('dashboard.celebration_achievement')}</p>
            </div>
            <div className="p-3 bg-purple-500/10 border border-purple-500/20 rounded-lg">
              <p className="text-purple-400 text-sm">{t('dashboard.celebration_levelup')}</p>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <h3 className="font-bold text-lg mb-4">Role-Based Access</h3>
          <div className="space-y-3">
            <div className="p-3 bg-oneshot-primary/10 border border-oneshot-primary/20 rounded-lg">
              <p className="text-oneshot-primary text-sm">{t('dashboard.admin_panel')}</p>
            </div>
            <div className="p-3 bg-oneshot-accent/10 border border-oneshot-accent/20 rounded-lg">
              <p className="text-oneshot-accent text-sm">{t('dashboard.attendant_console')}</p>
            </div>
            <div className="p-3 bg-oneshot-secondary/10 border border-oneshot-secondary/20 rounded-lg">
              <p className="text-oneshot-secondary text-sm">{t('dashboard.agent_dashboard')}</p>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeSection) {
      case 'auth': return renderAuth();
      case 'navigation': return renderNavigation();
      case 'wallet': return renderWallet();
      case 'dashboard': return renderDashboard();
      default: return renderOverview();
    }
  };

  return (
    <PageTransition>
      <div className="min-h-screen bg-oneshot-bg p-6">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-oneshot-primary">
                Translation System Demo
              </h1>
              <p className="text-oneshot-text-muted mt-2">
                See all translations in action across the app
              </p>
              <p className="text-oneshot-text-muted text-sm mt-2">
                Switch between English, Igbo, Hausa, and Yoruba to see authentic Nigerian language translations with cultural context
              </p>
            </div>
            <LanguageSwitcher variant="dropdown" />
          </div>

          {/* Section Tabs */}
          <div className="flex flex-wrap gap-2 mb-8">
            {sections.map(({ id, label, icon: Icon }) => (
              <motion.button
                key={id}
                onClick={() => setActiveSection(id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                  activeSection === id
                    ? 'bg-oneshot-primary text-white'
                    : 'bg-oneshot-card text-oneshot-text hover:bg-oneshot-primary/10'
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </motion.button>
            ))}
          </div>

          {/* Content */}
          <GlassCard className="p-8">
            {renderContent()}
          </GlassCard>
        </div>
      </div>
    </PageTransition>
  );
};

export default FullTranslationDemo;
