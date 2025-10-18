import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Trophy, 
  Target, 
  Users, 
  MapPin, 
  Star, 
  Check, 
  ArrowRight, 
  ArrowLeft,
  Sparkle,
  Flag,
  Crown
} from 'phosphor-react';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumTypography,
  PremiumLoadingSpinner,
  SuccessAnimation
} from './index';

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  content: React.ReactNode;
  isCompleted?: boolean;
}

interface SkillLevel {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  questions: number;
}

interface OnboardingProps {
  onComplete?: (data: OnboardingData) => void;
  onSkip?: () => void;
  className?: string;
}

interface OnboardingData {
  skillLevel: string;
  interests: string[];
  location: {
    lat: number;
    lng: number;
  };
  preferences: {
    gameTypes: string[];
    stakeRange: { min: number; max: number };
    notifications: boolean;
  };
}

const skillLevels: SkillLevel[] = [
  {
    id: 'beginner',
    name: 'Beginner',
    description: 'New to pool, learning the basics',
    icon: <Target className="w-8 h-8" />,
    questions: 3
  },
  {
    id: 'intermediate',
    name: 'Intermediate',
    description: 'Know the rules, improving technique',
    icon: <Trophy className="w-8 h-8" />,
    questions: 5
  },
  {
    id: 'advanced',
    name: 'Advanced',
    description: 'Experienced player, competitive',
    icon: <Crown className="w-8 h-8" />,
    questions: 7
  },
  {
    id: 'expert',
    name: 'Expert',
    description: 'Professional level, tournament ready',
    icon: <Star className="w-8 h-8" />,
    questions: 10
  }
];

const gameTypes = [
  '8-Ball', '9-Ball', '10-Ball', 'Snooker', 'Carom', 'One Pocket', 'Straight Pool'
];

const stakeRanges = [
  { min: 0, max: 1000, label: 'Casual (₦0 - ₦1,000)' },
  { min: 1000, max: 5000, label: 'Moderate (₦1,000 - ₦5,000)' },
  { min: 5000, max: 20000, label: 'Serious (₦5,000 - ₦20,000)' },
  { min: 20000, max: 100000, label: 'High Stakes (₦20,000+)' }
];

export const PremiumOnboarding: React.FC<OnboardingProps> = ({
  onComplete,
  onSkip,
  className = ''
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [onboardingData, setOnboardingData] = useState<OnboardingData>({
    skillLevel: '',
    interests: [],
    location: { lat: 0, lng: 0 },
    preferences: {
      gameTypes: [],
      stakeRange: { min: 0, max: 1000 },
      notifications: true
    }
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const steps: OnboardingStep[] = [
    {
      id: 'welcome',
      title: 'Welcome to OneShot!',
      description: 'Let\'s set up your pool experience',
      icon: <Sparkle className="w-8 h-8 text-oneshot-primary" />,
      content: <WelcomeStep />
    },
    {
      id: 'skill',
      title: 'What\'s your skill level?',
      description: 'Help us personalize your experience',
      icon: <Trophy className="w-8 h-8 text-oneshot-accent" />,
      content: <SkillAssessmentStep 
        selectedLevel={onboardingData.skillLevel}
        onSelect={(level) => setOnboardingData(prev => ({ ...prev, skillLevel: level }))}
      />
    },
    {
      id: 'interests',
      title: 'What interests you?',
      description: 'Select your favorite game types',
      icon: <Target className="w-8 h-8 text-oneshot-success" />,
      content: <InterestsStep 
        selectedInterests={onboardingData.preferences.gameTypes}
        onSelect={(interests) => setOnboardingData(prev => ({ 
          ...prev, 
          preferences: { ...prev.preferences, gameTypes: interests }
        }))}
      />
    },
    {
      id: 'location',
      title: 'Where do you play?',
      description: 'Help us find nearby players and venues',
      icon: <MapPin className="w-8 h-8 text-oneshot-info" />,
      content: <LocationStep 
        onLocationSet={(location) => setOnboardingData(prev => ({ ...prev, location }))}
      />
    },
    {
      id: 'preferences',
      title: 'Set your preferences',
      description: 'Customize your gaming experience',
      icon: <Star className="w-8 h-8 text-oneshot-warning" />,
      content: <PreferencesStep 
        preferences={onboardingData.preferences}
        onUpdate={(preferences) => setOnboardingData(prev => ({ 
          ...prev, 
          preferences: { ...prev.preferences, ...preferences }
        }))}
      />
    },
    {
      id: 'complete',
      title: 'You\'re all set!',
      description: 'Welcome to the OneShot community',
      icon: <Check className="w-8 h-8 text-oneshot-success" />,
      content: <CompletionStep />
    }
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleComplete = async () => {
    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setIsLoading(false);
    setShowSuccess(true);
    
    setTimeout(() => {
      onComplete?.(onboardingData);
    }, 1500);
  };

  const currentStepData = steps[currentStep];
  const isLastStep = currentStep === steps.length - 1;
  const canProceed = currentStep === 0 || 
    (currentStep === 1 && onboardingData.skillLevel) ||
    (currentStep === 2 && onboardingData.preferences.gameTypes.length > 0) ||
    (currentStep === 3 && onboardingData.location.lat !== 0) ||
    currentStep > 3;

  if (showSuccess) {
    return (
      <SuccessAnimation className="flex items-center justify-center min-h-screen">
        <GlassCard className="p-8 text-center max-w-md">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          >
            <Check className="w-16 h-16 text-oneshot-success mx-auto mb-4" />
            <PremiumTypography variant="h2" className="mb-2">
              Welcome to OneShot!
            </PremiumTypography>
            <PremiumTypography variant="body" color="muted">
              Your profile has been set up successfully. Let's start playing!
            </PremiumTypography>
          </motion.div>
        </GlassCard>
      </SuccessAnimation>
    );
  }

  return (
    <div className={`min-h-screen bg-oneshot-bg flex items-center justify-center p-4 ${className}`}>
      <motion.div
        className="w-full max-w-2xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <PremiumTypography variant="caption" color="muted">
              Step {currentStep + 1} of {steps.length}
            </PremiumTypography>
            <PremiumTypography variant="caption" color="muted">
              {Math.round(((currentStep + 1) / steps.length) * 100)}%
            </PremiumTypography>
          </div>
          <div className="w-full bg-oneshot-card-light rounded-full h-2">
            <motion.div
              className="h-full bg-gradient-to-r from-oneshot-primary to-oneshot-accent rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          </div>
        </div>

        {/* Step Content */}
        <GlassCard className="p-8 mb-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="text-center mb-6">
                <motion.div
                  className="inline-flex items-center justify-center w-16 h-16 bg-oneshot-primary/10 rounded-full mb-4"
                  whileHover={{ scale: 1.1 }}
                  transition={{ duration: 0.2 }}
                >
                  {currentStepData.icon}
                </motion.div>
                <PremiumTypography variant="h2" className="mb-2">
                  {currentStepData.title}
                </PremiumTypography>
                <PremiumTypography variant="body" color="muted">
                  {currentStepData.description}
                </PremiumTypography>
              </div>

              {currentStepData.content}
            </motion.div>
          </AnimatePresence>
        </GlassCard>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <AnimatedButton
            variant="secondary"
            onClick={currentStep === 0 ? onSkip : handlePrevious}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            {currentStep === 0 ? 'Skip' : 'Back'}
          </AnimatedButton>

          <AnimatedButton
            onClick={handleNext}
            disabled={!canProceed || isLoading}
            className="flex items-center gap-2"
          >
            {isLoading ? (
              <PremiumLoadingSpinner size="sm" />
            ) : (
              <>
                {isLastStep ? 'Complete' : 'Next'}
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </AnimatedButton>
        </div>
      </motion.div>
    </div>
  );
};

// Step Components
const WelcomeStep: React.FC = () => (
  <div className="text-center">
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ delay: 0.2, duration: 0.5 }}
      className="mb-6"
    >
      <Flag className="w-24 h-24 text-oneshot-primary mx-auto mb-4" />
    </motion.div>
    <PremiumTypography variant="lead" className="mb-4">
      Join Nigeria's premier pool community! Connect with players, discover venues, 
      and compete in tournaments across the country.
    </PremiumTypography>
    <div className="grid grid-cols-3 gap-4 mt-6">
      {[
        { icon: <Users className="w-6 h-6" />, text: 'Connect' },
        { icon: <Trophy className="w-6 h-6" />, text: 'Compete' },
        { icon: <MapPin className="w-6 h-6" />, text: 'Discover' }
      ].map((item, index) => (
        <motion.div
          key={index}
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 + index * 0.1 }}
        >
          <div className="w-12 h-12 bg-oneshot-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
            {item.icon}
          </div>
          <PremiumTypography variant="caption">{item.text}</PremiumTypography>
        </motion.div>
      ))}
    </div>
  </div>
);

const SkillAssessmentStep: React.FC<{
  selectedLevel: string;
  onSelect: (level: string) => void;
}> = ({ selectedLevel, onSelect }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    {skillLevels.map((level, index) => (
      <motion.div
        key={level.id}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1 }}
      >
        <GlassCard
          className={`p-4 cursor-pointer transition-all ${
            selectedLevel === level.id 
              ? 'ring-2 ring-oneshot-primary bg-oneshot-primary/5' 
              : 'hover:bg-oneshot-hover'
          }`}
          onClick={() => onSelect(level.id)}
          hoverable
        >
          <div className="flex items-center gap-3 mb-2">
            <div className={`p-2 rounded-lg ${
              selectedLevel === level.id ? 'bg-oneshot-primary' : 'bg-oneshot-card'
            }`}>
              {level.icon}
            </div>
            <div>
              <PremiumTypography variant="h6">{level.name}</PremiumTypography>
              <PremiumTypography variant="caption" color="muted">
                {level.questions} questions
              </PremiumTypography>
            </div>
          </div>
          <PremiumTypography variant="body-sm" color="muted">
            {level.description}
          </PremiumTypography>
        </GlassCard>
      </motion.div>
    ))}
  </div>
);

const InterestsStep: React.FC<{
  selectedInterests: string[];
  onSelect: (interests: string[]) => void;
}> = ({ selectedInterests, onSelect }) => {
  const handleToggle = (gameType: string) => {
    const newInterests = selectedInterests.includes(gameType)
      ? selectedInterests.filter(i => i !== gameType)
      : [...selectedInterests, gameType];
    onSelect(newInterests);
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
      {gameTypes.map((gameType, index) => (
        <motion.div
          key={gameType}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: index * 0.05 }}
        >
          <GlassCard
            className={`p-3 cursor-pointer text-center transition-all ${
              selectedInterests.includes(gameType)
                ? 'ring-2 ring-oneshot-primary bg-oneshot-primary/5'
                : 'hover:bg-oneshot-hover'
            }`}
            onClick={() => handleToggle(gameType)}
            hoverable
          >
            <PremiumTypography variant="button">
              {gameType}
            </PremiumTypography>
          </GlassCard>
        </motion.div>
      ))}
    </div>
  );
};

const LocationStep: React.FC<{
  onLocationSet: (location: { lat: number; lng: number }) => void;
}> = ({ onLocationSet }) => {
  const [isLoading, setIsLoading] = useState(false);

  const getCurrentLocation = () => {
    setIsLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          onLocationSet({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setIsLoading(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          setIsLoading(false);
        }
      );
    }
  };

  return (
    <div className="text-center">
      <MapPin className="w-16 h-16 text-oneshot-info mx-auto mb-4" />
      <PremiumTypography variant="lead" className="mb-4">
        Allow location access to find nearby players and venues
      </PremiumTypography>
      <AnimatedButton
        onClick={getCurrentLocation}
        disabled={isLoading}
        className="flex items-center gap-2 mx-auto"
      >
        {isLoading ? (
          <PremiumLoadingSpinner size="sm" />
        ) : (
          <>
            <MapPin className="w-4 h-4" />
            Get My Location
          </>
        )}
      </AnimatedButton>
    </div>
  );
};

const PreferencesStep: React.FC<{
  preferences: OnboardingData['preferences'];
  onUpdate: (preferences: Partial<OnboardingData['preferences']>) => void;
}> = ({ preferences, onUpdate }) => (
  <div className="space-y-6">
    <div>
      <PremiumTypography variant="h6" className="mb-3">
        Preferred Stake Range
      </PremiumTypography>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {stakeRanges.map((range, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <GlassCard
              className={`p-3 cursor-pointer text-center transition-all ${
                preferences.stakeRange.min === range.min
                  ? 'ring-2 ring-oneshot-primary bg-oneshot-primary/5'
                  : 'hover:bg-oneshot-hover'
              }`}
              onClick={() => onUpdate({ stakeRange: range })}
              hoverable
            >
              <PremiumTypography variant="button">
                {range.label}
              </PremiumTypography>
            </GlassCard>
          </motion.div>
        ))}
      </div>
    </div>

    <div className="flex items-center justify-between">
      <div>
        <PremiumTypography variant="h6">
          Enable Notifications
        </PremiumTypography>
        <PremiumTypography variant="body-sm" color="muted">
          Get notified about challenges and tournaments
        </PremiumTypography>
      </div>
      <label className="relative inline-flex items-center cursor-pointer">
        <input
          type="checkbox"
          checked={preferences.notifications}
          onChange={(e) => onUpdate({ notifications: e.target.checked })}
          className="sr-only peer"
        />
        <div className="w-11 h-6 bg-oneshot-card-light peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-oneshot-primary"></div>
      </label>
    </div>
  </div>
);

const CompletionStep: React.FC = () => (
  <div className="text-center">
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="mb-6"
    >
      <div className="w-24 h-24 bg-gradient-to-r from-oneshot-primary to-oneshot-accent rounded-full flex items-center justify-center mx-auto mb-4">
        <Check className="w-12 h-12 text-white" />
      </div>
    </motion.div>
    <PremiumTypography variant="lead" className="mb-4">
      Perfect! You're all set to start your pool journey. 
      Let's find some great games and players near you.
    </PremiumTypography>
    <div className="flex justify-center gap-4 mt-6">
      {[
        { icon: <Users className="w-5 h-5" />, text: 'Find Players' },
        { icon: <MapPin className="w-5 h-5" />, text: 'Discover Venues' },
        { icon: <Trophy className="w-5 h-5" />, text: 'Join Tournaments' }
      ].map((item, index) => (
        <motion.div
          key={index}
          className="flex items-center gap-2 px-4 py-2 bg-oneshot-primary/10 rounded-full"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 + index * 0.1 }}
        >
          {item.icon}
          <PremiumTypography variant="caption">{item.text}</PremiumTypography>
        </motion.div>
      ))}
    </div>
  </div>
);

export default PremiumOnboarding;
