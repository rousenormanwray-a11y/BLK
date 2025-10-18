import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { useFeedback } from '../../contexts/FeedbackContext';
import { useResponsive } from '../../contexts/ResponsiveContext';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard,
  PremiumBadge,
  PremiumLoadingSpinner
} from '../ui';
import { PoolIcons } from '../icons/PoolIcons';
import { 
  TrophyIcon,
  FireIcon,
  SparklesIcon,
  CurrencyDollarIcon,
  MapPinIcon,
  ClockIcon,
  UserIcon,
  ShareIcon,
  CameraIcon,
  VideoCameraIcon,
  MicrophoneIcon,
  ArrowUpTrayIcon,
  StarIcon,
  BoltIcon,
  HeartIcon,
  ChatBubbleLeftIcon,
  EyeIcon,
  XMarkIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { 
  TrophyIcon as TrophySolidIcon,
  FireIcon as FireSolidIcon,
  SparklesIcon as SparklesSolidIcon,
  HeartIcon as HeartSolidIcon,
  ChatBubbleLeftIcon as ChatBubbleLeftSolidIcon
} from '@heroicons/react/24/solid';
import ShareYourWinFeature from './ShareYourWinFeature';

interface VictoryData {
  id: string;
  stakeAmount: number;
  opponent: string;
  opponentAvatar: string;
  venue: string;
  venueAddress: string;
  gameType: string;
  timestamp: string;
  rankChange?: number;
  newRank?: number;
  oldRank?: number;
  xpGained?: number;
  achievements?: string[];
  matchDuration?: number;
  finalScore?: string;
  isVerified: boolean;
  verificationProof?: {
    photoUrl?: string;
    videoUrl?: string;
    attendantId?: string;
  };
  celebrationLevel: 'epic' | 'legendary' | 'mythical' | 'divine';
  confettiType: 'coins' | 'trophies' | 'stars' | 'fireworks';
  soundEffect: string;
  animationDuration: number;
}

interface VictoryCelebrationProps {
  victoryData: VictoryData;
  isOpen: boolean;
  onClose: () => void;
  onShareClick?: () => void;
}

const VictoryCelebration: React.FC<VictoryCelebrationProps> = ({
  victoryData,
  isOpen,
  onClose,
  onShareClick
}) => {
  const { user } = useAuth();
  const { showSuccess, showError } = useFeedback();
  const { isMobile, isTablet } = useResponsive();
  
  // State management
  const [showShareModal, setShowShareModal] = useState(false);
  const [celebrationPhase, setCelebrationPhase] = useState<'intro' | 'celebration' | 'details' | 'actions'>('intro');
  const [confettiActive, setConfettiActive] = useState(false);
  const [soundPlaying, setSoundPlaying] = useState(false);

  // Auto-advance celebration phases
  useEffect(() => {
    if (!isOpen) return;

    const timers = [
      setTimeout(() => setCelebrationPhase('celebration'), 1000),
      setTimeout(() => setCelebrationPhase('details'), 3000),
      setTimeout(() => setCelebrationPhase('actions'), 5000),
      setTimeout(() => setConfettiActive(true), 500),
      setTimeout(() => setConfettiActive(false), 4000)
    ];

    return () => timers.forEach(clearTimeout);
  }, [isOpen]);

  // Play sound effect
  useEffect(() => {
    if (isOpen && victoryData.soundEffect) {
      const audio = new Audio(victoryData.soundEffect);
      audio.play().catch(() => {
        // Ignore audio play errors
      });
      setSoundPlaying(true);
      
      setTimeout(() => setSoundPlaying(false), 3000);
    }
  }, [isOpen, victoryData.soundEffect]);

  // Get celebration emoji based on level
  const getCelebrationEmoji = () => {
    switch (victoryData.celebrationLevel) {
      case 'epic': return '🏆';
      case 'legendary': return '👑';
      case 'mythical': return '🌟';
      case 'divine': return '✨';
      default: return '🎱';
    }
  };

  // Get celebration color
  const getCelebrationColor = () => {
    switch (victoryData.celebrationLevel) {
      case 'epic': return 'from-yellow-400 to-orange-500';
      case 'legendary': return 'from-purple-500 to-pink-500';
      case 'mythical': return 'from-blue-500 to-cyan-500';
      case 'divine': return 'from-white to-yellow-300';
      default: return 'from-oneshot-primary to-green-500';
    }
  };

  // Get celebration title
  const getCelebrationTitle = () => {
    switch (victoryData.celebrationLevel) {
      case 'epic': return 'EPIC VICTORY!';
      case 'legendary': return 'LEGENDARY WIN!';
      case 'mythical': return 'MYTHICAL TRIUMPH!';
      case 'divine': return 'DIVINE DOMINATION!';
      default: return 'VICTORY!';
    }
  };

  // Get celebration message
  const getCelebrationMessage = () => {
    const messages = {
      epic: [
        "You're on fire! 🔥",
        "That was absolutely epic!",
        "Incredible performance!",
        "You're unstoppable!"
      ],
      legendary: [
        "You're a legend! 👑",
        "That was legendary!",
        "You're in the hall of fame!",
        "Absolutely legendary!"
      ],
      mythical: [
        "You're mythical! 🌟",
        "That was otherworldly!",
        "You're from another dimension!",
        "Mythical performance!"
      ],
      divine: [
        "You're divine! ✨",
        "That was godlike!",
        "You're transcendent!",
        "Divine domination!"
      ]
    };
    
    const levelMessages = messages[victoryData.celebrationLevel] || messages.epic;
    return levelMessages[Math.floor(Math.random() * levelMessages.length)];
  };

  // Confetti particles
  const confettiParticles = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: -10,
    delay: Math.random() * 2,
    duration: 3 + Math.random() * 2,
    rotation: Math.random() * 360,
    size: 8 + Math.random() * 12
  }));

  if (!isOpen) return null;

  return (
    <>
      {/* Confetti Overlay */}
      <AnimatePresence>
        {confettiActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 pointer-events-none z-40"
          >
            {confettiParticles.map((particle) => (
              <motion.div
                key={particle.id}
                initial={{ 
                  x: `${particle.x}%`, 
                  y: `${particle.y}%`,
                  rotate: 0,
                  scale: 0
                }}
                animate={{ 
                  y: '110%',
                  rotate: particle.rotation,
                  scale: 1
                }}
                transition={{
                  duration: particle.duration,
                  delay: particle.delay,
                  ease: 'easeOut'
                }}
                className="absolute text-2xl"
                style={{
                  fontSize: `${particle.size}px`
                }}
              >
                {victoryData.confettiType === 'coins' && '💰'}
                {victoryData.confettiType === 'trophies' && '🏆'}
                {victoryData.confettiType === 'stars' && '⭐'}
                {victoryData.confettiType === 'fireworks' && '🎆'}
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Celebration Modal */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0, rotateY: -15 }}
          animate={{ scale: 1, opacity: 1, rotateY: 0 }}
          exit={{ scale: 0.8, opacity: 0, rotateY: 15 }}
          transition={{ type: 'spring', damping: 20, stiffness: 100 }}
          className="bg-oneshot-bg w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header with Celebration */}
          <div className={`relative p-8 bg-gradient-to-r ${getCelebrationColor()} text-white`}>
            <div className="text-center">
              <AnimatePresence mode="wait">
                {celebrationPhase === 'intro' && (
                  <motion.div
                    key="intro"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="space-y-4"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.2, type: 'spring', damping: 10 }}
                      className="text-6xl"
                    >
                      {getCelebrationEmoji()}
                    </motion.div>
                    <h1 className="text-3xl font-bold">
                      {getCelebrationTitle()}
                    </h1>
                  </motion.div>
                )}

                {celebrationPhase === 'celebration' && (
                  <motion.div
                    key="celebration"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.2 }}
                    className="space-y-4"
                  >
                    <motion.div
                      animate={{ 
                        rotate: [0, 10, -10, 0],
                        scale: [1, 1.1, 1]
                      }}
                      transition={{ 
                        duration: 0.6,
                        repeat: 2,
                        ease: 'easeInOut'
                      }}
                      className="text-8xl"
                    >
                      {getCelebrationEmoji()}
                    </motion.div>
                    <h1 className="text-4xl font-bold">
                      {getCelebrationTitle()}
                    </h1>
                    <p className="text-xl opacity-90">
                      {getCelebrationMessage()}
                    </p>
                  </motion.div>
                )}

                {celebrationPhase === 'details' && (
                  <motion.div
                    key="details"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="space-y-4"
                  >
                    <div className="text-6xl">
                      {getCelebrationEmoji()}
                    </div>
                    <h1 className="text-3xl font-bold">
                      {getCelebrationTitle()}
                    </h1>
                    <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4">
                      <div className="text-2xl font-bold">
                        ₦{victoryData.stakeAmount.toLocaleString()}
                      </div>
                      <div className="text-sm opacity-90">
                        Won against {victoryData.opponent}
                      </div>
                    </div>
                  </motion.div>
                )}

                {celebrationPhase === 'actions' && (
                  <motion.div
                    key="actions"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="space-y-4"
                  >
                    <div className="text-6xl">
                      {getCelebrationEmoji()}
                    </div>
                    <h1 className="text-3xl font-bold">
                      {getCelebrationTitle()}
                    </h1>
                    <p className="text-lg opacity-90">
                      Ready to share your victory?
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Sound indicator */}
            {soundPlaying && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute top-4 right-4 w-8 h-8 bg-white/20 rounded-full flex items-center justify-center"
              >
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                  className="w-4 h-4 bg-white rounded-full"
                />
              </motion.div>
            )}
          </div>

          {/* Victory Details */}
          <div className="p-6">
            <PremiumCard className="p-4 mb-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div className="text-center">
                  <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-2">
                    <CurrencyDollarIcon className="w-6 h-6 text-green-500" />
                  </div>
                  <div className="text-oneshot-text-muted">Stake</div>
                  <div className="text-oneshot-text font-bold">
                    ₦{victoryData.stakeAmount.toLocaleString()}
                  </div>
                </div>
                
                <div className="text-center">
                  <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-2">
                    <UserIcon className="w-6 h-6 text-blue-500" />
                  </div>
                  <div className="text-oneshot-text-muted">Opponent</div>
                  <div className="text-oneshot-text font-bold">
                    {victoryData.opponent}
                  </div>
                </div>
                
                <div className="text-center">
                  <div className="w-12 h-12 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-2">
                    <MapPinIcon className="w-6 h-6 text-purple-500" />
                  </div>
                  <div className="text-oneshot-text-muted">Venue</div>
                  <div className="text-oneshot-text font-bold">
                    {victoryData.venue}
                  </div>
                </div>
                
                <div className="text-center">
                  <div className="w-12 h-12 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-2">
                    <PoolIcons.Target className="w-6 h-6 text-orange-500" />
                  </div>
                  <div className="text-oneshot-text-muted">Game</div>
                  <div className="text-oneshot-text font-bold">
                    {victoryData.gameType}
                  </div>
                </div>
              </div>
            </PremiumCard>

            {/* Rank Change */}
            {victoryData.rankChange && (
              <PremiumCard className="p-4 mb-6 bg-gradient-to-r from-orange-500/10 to-red-500/10 border-orange-500/20">
                <div className="flex items-center justify-center space-x-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-500">
                      #{victoryData.oldRank}
                    </div>
                    <div className="text-xs text-oneshot-text-muted">Old Rank</div>
                  </div>
                  
                  <motion.div
                    animate={{ x: [0, 10, 0] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="text-2xl"
                  >
                    ➡️
                  </motion.div>
                  
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-500">
                      #{victoryData.newRank}
                    </div>
                    <div className="text-xs text-oneshot-text-muted">New Rank</div>
                  </div>
                  
                  <div className="text-center">
                    <div className="text-2xl font-bold text-oneshot-primary">
                      +{victoryData.rankChange}
                    </div>
                    <div className="text-xs text-oneshot-text-muted">Change</div>
                  </div>
                </div>
              </PremiumCard>
            )}

            {/* Achievements */}
            {victoryData.achievements && victoryData.achievements.length > 0 && (
              <PremiumCard className="p-4 mb-6">
                <h3 className="text-lg font-semibold text-oneshot-text mb-3 flex items-center">
                  <StarIcon className="w-5 h-5 mr-2 text-yellow-500" />
                  New Achievements
                </h3>
                <div className="flex flex-wrap gap-2">
                  {victoryData.achievements.map((achievement, index) => (
                    <PremiumBadge key={index} variant="success" size="sm">
                      {achievement}
                    </PremiumBadge>
                  ))}
                </div>
              </PremiumCard>
            )}

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-4">
              <AnimatedButton
                variant="outline"
                onClick={onClose}
                className="flex items-center justify-center space-x-2"
              >
                <CheckCircleIcon className="w-5 h-5" />
                <span>Continue</span>
              </AnimatedButton>
              
              <AnimatedButton
                variant="primary"
                onClick={() => setShowShareModal(true)}
                className="flex items-center justify-center space-x-2"
              >
                <ShareIcon className="w-5 h-5" />
                <span>Share Victory</span>
              </AnimatedButton>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Share Modal */}
      <ShareYourWinFeature
        winData={victoryData}
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        onShareComplete={() => {
          setShowShareModal(false);
          onClose();
        }}
      />
    </>
  );
};

export default VictoryCelebration;
