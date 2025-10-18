import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Palette, Sparkle, GitBranch, ChartLine, Users, ChatCircle, CheckCircle, Circle, XCircle, Warning, Gear, ArrowClockwise, Trophy, Flag, Star } from 'phosphor-react';
import { GlassCard, AnimatedButton } from './index';

// Import all premium UI systems
import { ThemeProvider, useTheme } from './PremiumIconThemeSupport';
import { ConfettiProvider, useConfetti } from './PremiumConfettiIntegration';
import { VersionProvider, useVersioning } from './PremiumIconVersioning';
import { PerformanceProvider, usePerformanceMonitoring } from './PremiumIconMonitoring';
import { AnalyticsProvider, useAnalytics } from './PremiumIconAnalytics';
import { FeedbackProvider, useFeedback } from './PremiumIconFeedbackSystem';

interface PremiumUISystem {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  status: 'active' | 'inactive' | 'error';
  version: string;
  lastUpdated: string;
  dependencies: string[];
  features: string[];
}

interface PremiumUIContextType {
  systems: PremiumUISystem[];
  activeSystems: string[];
  toggleSystem: (systemId: string) => void;
  getSystemStatus: (systemId: string) => PremiumUISystem['status'];
  getSystemInfo: (systemId: string) => PremiumUISystem | null;
  initializeAllSystems: () => Promise<void>;
  isInitialized: boolean;
  initializationProgress: number;
}

const systemDefinitions: PremiumUISystem[] = [
  {
    id: 'theme-system',
    name: 'Theme System',
    description: 'Comprehensive theme switching with Nigerian cultural elements',
    icon: <Palette size={24} className="text-oneshot-primary" />,
    status: 'active',
    version: '2.4.0',
    lastUpdated: '2025-02-15',
    dependencies: [],
    features: ['Light/Dark themes', 'Nigerian Pride theme', 'Ankara Vibes theme', 'Auto theme detection', 'Custom theme import/export']
  },
  {
    id: 'confetti-system',
    name: 'Confetti System',
    description: 'Advanced celebration animations with Nigerian cultural themes',
    icon: <Sparkle size={24} className="text-oneshot-accent" />,
    status: 'active',
    version: '2.4.0',
    lastUpdated: '2025-02-15',
    dependencies: ['theme-system'],
    features: ['8 celebration types', 'Nigerian-themed confetti', 'Fireworks effects', 'Accessibility support', 'Sound & vibration']
  },
  {
    id: 'versioning-system',
    name: 'Versioning System',
    description: 'Semantic versioning with compatibility checking and migration guides',
    icon: <GitBranch size={24} className="text-blue-400" />,
    status: 'active',
    version: '2.4.0',
    lastUpdated: '2025-02-15',
    dependencies: [],
    features: ['Semantic versioning', 'Changelog management', 'Compatibility checking', 'Migration guides', 'Rollback support']
  },
  {
    id: 'performance-monitoring',
    name: 'Performance Monitoring',
    description: 'Real-time performance tracking and optimization recommendations',
    icon: <ChartLine size={24} className="text-green-400" />,
    status: 'active',
    version: '2.4.0',
    lastUpdated: '2025-02-15',
    dependencies: [],
    features: ['Real-time metrics', 'Performance alerts', 'Optimization recommendations', 'Bundle analysis', 'Load time tracking']
  },
  {
    id: 'analytics-system',
    name: 'Analytics System',
    description: 'Comprehensive user engagement and usage analytics',
    icon: <Users size={24} className="text-purple-400" />,
    status: 'active',
    version: '2.4.0',
    lastUpdated: '2025-02-15',
    dependencies: ['performance-monitoring'],
    features: ['User engagement tracking', 'Icon usage analytics', 'Geographic data', 'Device statistics', 'Event tracking']
  },
  {
    id: 'feedback-system',
    name: 'Feedback System',
    description: 'User feedback collection and improvement suggestions',
    icon: <ChatCircle size={24} className="text-orange-400" />,
    status: 'active',
    version: '2.4.0',
    lastUpdated: '2025-02-15',
    dependencies: [],
    features: ['Multi-type feedback', 'Voting system', 'Comment threads', 'Status tracking', 'Analytics integration']
  }
];

const PremiumUIContext = createContext<PremiumUIContextType | undefined>(undefined);

export const PremiumUIProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [systems, setSystems] = useState<PremiumUISystem[]>(systemDefinitions);
  const [activeSystems, setActiveSystems] = useState<string[]>(systemDefinitions.map(s => s.id));
  const [isInitialized, setIsInitialized] = useState(false);
  const [initializationProgress, setInitializationProgress] = useState(0);

  const toggleSystem = useCallback((systemId: string) => {
    setActiveSystems(prev => {
      if (prev.includes(systemId)) {
        return prev.filter(id => id !== systemId);
      } else {
        return [...prev, systemId];
      }
    });
  }, []);

  const getSystemStatus = useCallback((systemId: string): PremiumUISystem['status'] => {
    const system = systems.find(s => s.id === systemId);
    if (!system) return 'error';
    
    if (!activeSystems.includes(systemId)) return 'inactive';
    
    // Check dependencies
    const hasAllDependencies = system.dependencies.every(dep => activeSystems.includes(dep));
    if (!hasAllDependencies) return 'error';
    
    return 'active';
  }, [systems, activeSystems]);

  const getSystemInfo = useCallback((systemId: string): PremiumUISystem | null => {
    return systems.find(s => s.id === systemId) || null;
  }, [systems]);

  const initializeAllSystems = useCallback(async (): Promise<void> => {
    setIsInitialized(false);
    setInitializationProgress(0);

    const totalSystems = systems.length;
    let completed = 0;

    for (const system of systems) {
      try {
        // Simulate system initialization
        await new Promise(resolve => setTimeout(resolve, 500));
        completed++;
        setInitializationProgress((completed / totalSystems) * 100);
      } catch (error) {
        console.error(`Failed to initialize ${system.name}:`, error);
      }
    }

    setIsInitialized(true);
  }, [systems]);

  return (
    <PremiumUIContext.Provider value={{
      systems,
      activeSystems,
      toggleSystem,
      getSystemStatus,
      getSystemInfo,
      initializeAllSystems,
      isInitialized,
      initializationProgress
    }}>
      <ThemeProvider>
        <ConfettiProvider>
          <VersionProvider>
            <PerformanceProvider>
              <AnalyticsProvider>
                <FeedbackProvider>
                  {children}
                </FeedbackProvider>
              </AnalyticsProvider>
            </PerformanceProvider>
          </VersionProvider>
        </ConfettiProvider>
      </ThemeProvider>
    </PremiumUIContext.Provider>
  );
};

export const usePremiumUI = () => {
  const context = useContext(PremiumUIContext);
  if (!context) {
    throw new Error('usePremiumUI must be used within a PremiumUIProvider');
  }
  return context;
};

// System Status Component
export const SystemStatus: React.FC = () => {
  const { systems, activeSystems, getSystemStatus } = usePremiumUI();

  const getStatusIcon = (status: PremiumUISystem['status']) => {
    switch (status) {
      case 'active': return <CheckCircle size={16} className="text-green-400" />;
      case 'inactive': return <Circle size={16} className="text-gray-400" />;
      case 'error': return <XCircle size={16} className="text-red-400" />;
      default: return <Warning size={16} className="text-yellow-400" />;
    }
  };

  const getStatusColor = (status: PremiumUISystem['status']) => {
    switch (status) {
      case 'active': return 'border-green-400/30 bg-green-400/10';
      case 'inactive': return 'border-gray-400/30 bg-gray-400/10';
      case 'error': return 'border-red-400/30 bg-red-400/10';
      default: return 'border-yellow-400/30 bg-yellow-400/10';
    }
  };

  return (
    <GlassCard className="p-6">
      <h3 className="text-lg font-bold mb-4 font-display flex items-center gap-2">
        <Gear size={24} className="text-oneshot-primary" />
        System Status
      </h3>
      <div className="space-y-3">
        {systems.map((system) => {
          const status = getSystemStatus(system.id);
          return (
            <div
              key={system.id}
              className={`flex items-center justify-between p-3 rounded-lg border ${getStatusColor(status)}`}
            >
              <div className="flex items-center gap-3">
                {system.icon}
                <div>
                  <h4 className="font-medium text-oneshot-text">{system.name}</h4>
                  <p className="text-sm text-oneshot-text-muted">{system.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-oneshot-text-muted">v{system.version}</span>
                {getStatusIcon(status)}
              </div>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
};

// System Controls Component
export const SystemControls: React.FC = () => {
  const { systems, activeSystems, toggleSystem, getSystemStatus, initializeAllSystems, isInitialized, initializationProgress } = usePremiumUI();

  return (
    <GlassCard className="p-6">
      <h3 className="text-lg font-bold mb-4 font-display flex items-center gap-2">
        <Gear size={24} className="text-oneshot-accent" />
        System Controls
      </h3>
      
      <div className="space-y-4">
        {/* System Toggles */}
        <div className="space-y-3">
          {systems.map((system) => {
            const status = getSystemStatus(system.id);
            const isActive = activeSystems.includes(system.id);
            
            return (
              <div key={system.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {system.icon}
                  <div>
                    <h4 className="font-medium text-oneshot-text">{system.name}</h4>
                    <p className="text-sm text-oneshot-text-muted">v{system.version}</p>
                  </div>
                </div>
                <button
                  onClick={() => toggleSystem(system.id)}
                  disabled={status === 'error'}
                  className={`w-12 h-6 rounded-full transition-colors ${
                    isActive ? 'bg-oneshot-primary' : 'bg-gray-400'
                  } ${status === 'error' ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  <motion.div
                    animate={{ x: isActive ? 24 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="w-6 h-6 bg-white rounded-full shadow-md"
                  />
                </button>
              </div>
            );
          })}
        </div>

        {/* Initialization */}
        <div className="pt-4 border-t border-oneshot-border-light">
          <div className="flex items-center justify-between mb-2">
            <span className="text-oneshot-text">System Initialization</span>
            <span className="text-sm text-oneshot-text-muted">
              {isInitialized ? 'Complete' : `${Math.round(initializationProgress)}%`}
            </span>
          </div>
          
          {!isInitialized && (
            <div className="w-full bg-oneshot-bg rounded-full h-2 mb-3">
              <motion.div
                className="bg-oneshot-primary h-2 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${initializationProgress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          )}
          
          <AnimatedButton
            variant="primary"
            onClick={initializeAllSystems}
            disabled={isInitialized}
            className="w-full flex items-center justify-center gap-2"
          >
            <ArrowClockwise size={16} />
            {isInitialized ? 'Systems Initialized' : 'Initialize All Systems'}
          </AnimatedButton>
        </div>
      </div>
    </GlassCard>
  );
};

// Quick Actions Component
export const QuickActions: React.FC = () => {
  const { triggerCelebration } = useConfetti();
  const { setTheme } = useTheme();
  const { checkForUpdates } = useVersioning();

  const actions = [
    {
      id: 'celebrate-win',
      label: 'Celebrate Win',
      icon: <Trophy size={20} className="text-oneshot-primary" />,
      action: () => triggerCelebration('win')
    },
    {
      id: 'switch-theme',
      label: 'Switch Theme',
      icon: <Palette size={20} className="text-oneshot-accent" />,
      action: () => setTheme('Light Premium')
    },
    {
      id: 'check-updates',
      label: 'Check Updates',
      icon: <ArrowClockwise size={20} className="text-blue-400" />,
      action: () => checkForUpdates()
    },
    {
      id: 'nigerian-celebration',
      label: 'Nigerian Celebration',
      icon: <Flag size={20} className="text-green-400" />,
      action: () => triggerCelebration('tournament')
    }
  ];

  return (
    <GlassCard className="p-6">
      <h3 className="text-lg font-bold mb-4 font-display flex items-center gap-2">
        <Star size={24} className="text-oneshot-primary" />
        Quick Actions
      </h3>
      <div className="grid grid-cols-2 gap-3">
        {actions.map((action) => (
          <AnimatedButton
            key={action.id}
            variant="secondary"
            onClick={action.action}
            className="flex items-center gap-2 p-3"
          >
            {action.icon}
            <span className="text-sm">{action.label}</span>
          </AnimatedButton>
        ))}
      </div>
    </GlassCard>
  );
};

// Premium UI Dashboard
export const PremiumUIDashboard: React.FC = () => {
  const { isInitialized, initializationProgress } = usePremiumUI();

  if (!isInitialized) {
    return (
      <div className="min-h-screen bg-oneshot-bg flex items-center justify-center">
        <GlassCard className="p-8 text-center max-w-md">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Sparkle size={64} className="text-oneshot-primary mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-oneshot-text mb-2 font-display">
              Initializing Premium UI
            </h2>
            <p className="text-oneshot-text-muted mb-6 font-body">
              Setting up all premium UI systems...
            </p>
            <div className="w-full bg-oneshot-bg rounded-full h-3 mb-4">
              <motion.div
                className="bg-oneshot-primary h-3 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${initializationProgress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
            <p className="text-sm text-oneshot-text-muted">
              {Math.round(initializationProgress)}% Complete
            </p>
          </motion.div>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-oneshot-bg p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-4xl font-bold text-oneshot-text mb-4 font-display"
          >
            Premium UI System
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="text-oneshot-text-muted text-lg font-body"
          >
            Comprehensive premium UI system with Nigerian cultural integration
          </motion.p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* System Status */}
          <div className="lg:col-span-2">
            <SystemStatus />
          </div>

          {/* Quick Actions */}
          <div>
            <QuickActions />
          </div>
        </div>

        {/* System Controls */}
        <SystemControls />

        {/* Features Overview */}
        <GlassCard className="p-6">
          <h3 className="text-lg font-bold mb-4 font-display flex items-center gap-2">
            <Star size={24} className="text-oneshot-primary" />
            Features Overview
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { icon: <Palette size={24} />, title: 'Theme System', description: '5 built-in themes with Nigerian cultural elements' },
              { icon: <Sparkle size={24} />, title: 'Celebrations', description: '8 celebration types with confetti animations' },
              { icon: <GitBranch size={24} />, title: 'Versioning', description: 'Semantic versioning with migration guides' },
              { icon: <ChartLine size={24} />, title: 'Performance', description: 'Real-time monitoring and optimization' },
              { icon: <Users size={24} />, title: 'Analytics', description: 'User engagement and usage tracking' },
              { icon: <ChatCircle size={24} />, title: 'Feedback', description: 'User feedback collection and management' }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.3 }}
                className="p-4 bg-oneshot-card/30 rounded-lg border border-oneshot-border-light"
              >
                <div className="flex items-center gap-3 mb-2">
                  {feature.icon}
                  <h4 className="font-medium text-oneshot-text">{feature.title}</h4>
                </div>
                <p className="text-sm text-oneshot-text-muted">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default PremiumUIDashboard;
