import React, { useState, useEffect, useMemo } from 'react';
import { getTestSession, isDevelopmentMode } from '../../services/testAccount';
import { PoolIcons } from '../icons/PoolIcons';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumTypography,
  PremiumLoadingSpinner,
  SuccessAnimation,
  PageTransition
} from '../ui';
import { motion, AnimatePresence } from 'framer-motion';

const Onboarding: React.FC = () => {
  const [step, setStep] = useState<'contact' | 'nickname' | 'avatar' | 'cue' | 'calibration' | 'complete'>('contact');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [nickname, setNickname] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(0);
  const [selectedCue, setSelectedCue] = useState(0);
  const [ballsPotted, setBallsPotted] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const avatars = useMemo(() => ['🎱', '👑', '⚡', '🔥', '💎', '🏆', '🌟', '💪', '🎯'], []);
  const cues = useMemo(() => [
    { name: 'Classic', emoji: '🎱', description: 'Reliable and steady' },
    { name: 'Pro', emoji: '👑', description: 'For the champions' },
    { name: 'Lightning', emoji: '⚡', description: 'Fast and precise' },
    { name: 'Fire', emoji: '🔥', description: 'Hot shots only' },
    { name: 'Diamond', emoji: '💎', description: 'Premium quality' },
    { name: 'Trophy', emoji: '🏆', description: 'Winner\'s choice' }
  ], []);

  // Pre-fill data for test accounts
  useEffect(() => {
    if (isDevelopmentMode()) {
      const testSession = getTestSession();
      if (testSession && testSession.user) {
        console.log('🧪 Onboarding: Pre-filling data for test user:', testSession.user.nickname);
        setEmail(testSession.user.email);
        setPhone(testSession.user.phone);
        setNickname(testSession.user.nickname);
        
        // Find matching avatar
        const avatarIndex = avatars.findIndex(avatar => avatar === testSession.user.avatar);
        if (avatarIndex !== -1) {
          setSelectedAvatar(avatarIndex);
        }
        
        // Find matching cue
        const cueIndex = cues.findIndex(cue => cue.name === testSession.user.cue);
        if (cueIndex !== -1) {
          setSelectedCue(cueIndex);
        }
      }
    }
  }, [avatars, cues]);

  const validateEmail = (email: string) => {
    if (!email.trim()) return 'Enter your email address';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return 'Enter a valid email address';
    return '';
  };

  const validatePhone = (phone: string) => {
    if (!phone.trim()) return 'Enter your phone number';
    const phoneRegex = /^0[789][01]\d{8}$/;
    if (!phoneRegex.test(phone)) return 'Enter a valid Nigerian phone number';
    return '';
  };

  const validateNickname = (name: string) => {
    if (!name.trim()) return 'Enter your nickname';
    if (name.length < 2) return 'Nickname too short';
    if (name.length > 20) return 'Nickname too long';
    if (!/^[a-zA-Z0-9\s]+$/.test(name)) return 'Only letters, numbers, and spaces allowed';
    return '';
  };

  const nextStep = async () => {
    if (step === 'contact') {
      console.log('📧 Onboarding: Validating contact info - Email:', email, 'Phone:', phone);
      
      const emailError = validateEmail(email);
      const phoneError = validatePhone(phone);
      if (emailError || phoneError) {
        setError(emailError || phoneError);
        console.log('❌ Onboarding: Contact validation failed:', emailError || phoneError);
        return;
      }
      
      console.log('✅ Onboarding: Contact info validated successfully');
      setError('');
      setStep('nickname');
    } else if (step === 'nickname') {
      const validationError = validateNickname(nickname);
      if (validationError) {
        setError(validationError);
        return;
      }
      setError('');
      setStep('avatar');
    } else if (step === 'avatar') {
      setStep('cue');
    } else if (step === 'cue') {
      setStep('calibration');
    } else if (step === 'calibration') {
      setStep('complete');
    } else {
      console.log('🎯 Onboarding: Completing setup with data:', {
        email,
        phone,
        nickname,
        avatar: avatars[selectedAvatar],
        cue: cues[selectedCue].name,
        skillLevel: getSkillLevel(ballsPotted).level
      });
      
      setIsLoading(true);
      // Simulate API call to save onboarding data
      setTimeout(() => {
        console.log('✅ Onboarding: Setup completed successfully');
        console.log('🚀 Onboarding: Redirecting to dashboard');
        setIsLoading(false);
        window.location.href = '/dashboard';
      }, 1500);
    }
  };

  const prevStep = () => {
    if (step === 'nickname') setStep('contact');
    else if (step === 'avatar') setStep('nickname');
    else if (step === 'cue') setStep('avatar');
    else if (step === 'calibration') setStep('cue');
    else if (step === 'complete') setStep('calibration');
  };

  const getSkillLevel = (balls: number) => {
    if (balls >= 8) return { level: 'Pro', color: 'text-oneshot-gold', emoji: '👑' };
    if (balls >= 6) return { level: 'Advanced', color: 'text-oneshot-primary', emoji: '🔥' };
    if (balls >= 4) return { level: 'Intermediate', color: 'text-oneshot-accent', emoji: '⚡' };
    return { level: 'Beginner', color: 'text-oneshot-text-muted', emoji: '🎯' };
  };

  const skillLevel = getSkillLevel(ballsPotted);

  return (
    <div className="min-h-screen bg-gradient-to-br from-oneshot-bg via-oneshot-card to-oneshot-bg text-oneshot-text flex items-center justify-center px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-20 left-10 w-32 h-32 bg-oneshot-primary rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-20 right-10 w-40 h-40 bg-oneshot-accent rounded-full blur-3xl animate-float" style={{animationDelay: '1s'}}></div>
      </div>
      
      <div className="w-full max-w-md sm:max-w-lg lg:max-w-md xl:max-w-lg relative z-10">
        <div className="text-center mb-6 sm:mb-8 lg:mb-10 animate-slide-up">
          <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 gradient-primary rounded-full mb-4 sm:mb-6 shadow-glow">
            <PoolIcons.Target className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 text-oneshot-bg" />
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-headline font-bold mb-2 sm:mb-3 text-gradient">ONESHOT</h1>
          <p className="text-base sm:text-lg lg:text-xl text-oneshot-text-muted font-body px-2 sm:px-0">No dulling, make you show your moves.</p>
        </div>
        
        {/* Enhanced Progress Bar */}
        <div className="mb-6 sm:mb-8 animate-fade-in">
          <div className="flex justify-between text-xs sm:text-sm text-oneshot-text-muted mb-3 sm:mb-4 font-body">
            <span>Step {step === 'contact' ? 1 : step === 'nickname' ? 2 : step === 'avatar' ? 3 : step === 'cue' ? 4 : step === 'calibration' ? 5 : 6} of 6</span>
            <span className="font-mono">{Math.round(((step === 'contact' ? 1 : step === 'nickname' ? 2 : step === 'avatar' ? 3 : step === 'cue' ? 4 : step === 'calibration' ? 5 : 6) / 6) * 100)}%</span>
          </div>
          <div className="w-full bg-oneshot-bg rounded-full h-3 shadow-inner">
            <div 
              className="gradient-primary h-3 rounded-full transition-all duration-500 shadow-glow"
              style={{ width: `${((step === 'contact' ? 1 : step === 'nickname' ? 2 : step === 'avatar' ? 3 : step === 'cue' ? 4 : step === 'calibration' ? 5 : 6) / 6) * 100}%` }}
            ></div>
          </div>
        </div>
        
        <div className="glass p-4 sm:p-6 lg:p-8 rounded-2xl shadow-glow animate-scale-in">
          {step === 'contact' && (
            <>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-headline mb-3 sm:mb-4 text-gradient">Let's get your contact info, champion.</h2>
              <p className="text-oneshot-text-muted mb-4 sm:mb-6 text-sm sm:text-base font-body">
                We need your email and phone number to keep you updated on your snooker journey. No spam, just pure gist!
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-6">
                <div>
                  <label htmlFor="email" className="block text-sm sm:text-base font-medium mb-2 sm:mb-3">
                    Email Address
                  </label>
                  <input
                    id="email"
                    type="email"
                    placeholder="champion@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError('');
                    }}
                    className={`w-full p-3 sm:p-4 bg-oneshot-bg border-2 rounded-xl text-oneshot-text focus:outline-none transition-all duration-300 font-body focus-ring text-sm sm:text-base ${
                      error ? 'border-oneshot-danger' : 'border-oneshot-text-muted/20 focus:border-oneshot-primary hover:border-oneshot-primary/50'
                    }`}
                    aria-describedby="email-help"
                    aria-invalid={!!error}
                  />
                  <p id="email-help" className="text-xs sm:text-sm text-oneshot-text-muted mt-1 sm:mt-2">
                    We'll send you updates and notifications
                  </p>
                </div>
                <div>
                  <label htmlFor="phone" className="block text-sm sm:text-base font-medium mb-2 sm:mb-3">
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    placeholder="08012345678"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setError('');
                    }}
                    className={`w-full p-3 sm:p-4 bg-oneshot-bg border-2 rounded-xl text-oneshot-text focus:outline-none transition-all duration-300 font-body focus-ring text-sm sm:text-base ${
                      error ? 'border-oneshot-danger' : 'border-oneshot-text-muted/20 focus:border-oneshot-primary hover:border-oneshot-primary/50'
                    }`}
                    aria-describedby="phone-help"
                    aria-invalid={!!error}
                  />
                  <p id="phone-help" className="text-xs sm:text-sm text-oneshot-text-muted mt-1 sm:mt-2">
                    Nigerian phone number for SMS updates
                  </p>
                </div>
              </div>
              {error && (
                <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-oneshot-danger/10 border border-oneshot-danger rounded-lg text-oneshot-danger text-sm sm:text-base">
                  {error}
                </div>
              )}
            </>
          )}
          
          {step === 'nickname' && (
            <>
              <h2 className="text-xl font-bold mb-4">Pick your street name, superstar.</h2>
              <p className="text-oneshot-text-muted mb-4 text-sm">
                This is how other players will know you. Choose wisely!
              </p>
              <div className="mb-4">
                <label htmlFor="nickname" className="block text-sm font-medium mb-2">
                  Nickname
                </label>
                <input
                  id="nickname"
                  type="text"
                  placeholder="King Shooter"
                  value={nickname}
                  onChange={(e) => {
                    setNickname(e.target.value);
                    setError('');
                  }}
                  className={`w-full p-3 bg-oneshot-bg border rounded text-oneshot-text focus:outline-none transition-colors ${
                    error ? 'border-oneshot-danger' : 'border-oneshot-text-muted focus:border-oneshot-primary'
                  }`}
                  aria-describedby="nickname-help"
                  aria-invalid={!!error}
                />
                <p id="nickname-help" className="text-xs text-oneshot-text-muted mt-1">
                  2-20 characters, letters and numbers only
                </p>
              </div>
              {error && (
                <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-oneshot-danger/10 border border-oneshot-danger rounded-lg text-oneshot-danger text-sm sm:text-base">
                  {error}
                </div>
              )}
            </>
          )}
          
          {step === 'avatar' && (
            <>
              <h2 className="text-xl font-bold mb-4">Choose your avatar – Make dem sabi you.</h2>
              <p className="text-oneshot-text-muted mb-4 text-sm">
                Pick the emoji that represents your snooker style.
              </p>
              <div className="grid grid-cols-3 gap-4 mb-4">
                {avatars.map((avatar, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedAvatar(index)}
                    className={`text-4xl p-4 rounded border-2 transition-all duration-200 hover:scale-105 ${
                      selectedAvatar === index 
                        ? 'border-oneshot-primary bg-oneshot-primary/20 scale-105' 
                        : 'border-oneshot-text-muted hover:border-oneshot-primary/50'
                    }`}
                    aria-label={`Select avatar ${avatar}`}
                  >
                    {avatar}
                  </button>
                ))}
              </div>
            </>
          )}
          
          {step === 'cue' && (
            <>
              <h2 className="text-xl font-bold mb-4">Pick your weapon of choice.</h2>
              <p className="text-oneshot-text-muted mb-4 text-sm">
                Every champion needs the right cue. Choose yours.
              </p>
              <div className="space-y-3 mb-4">
                {cues.map((cue, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedCue(index)}
                    className={`w-full p-4 rounded border-2 transition-all duration-200 hover:scale-[1.02] ${
                      selectedCue === index 
                        ? 'border-oneshot-primary bg-oneshot-primary/20' 
                        : 'border-oneshot-text-muted hover:border-oneshot-primary/50'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{cue.emoji}</span>
                      <div className="text-left">
                        <div className="font-bold">{cue.name}</div>
                        <div className="text-sm text-oneshot-text-muted">{cue.description}</div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}
          
          {step === 'calibration' && (
            <>
              <h2 className="text-xl font-bold mb-4">Warm up! Pot 10 balls, let's see your level.</h2>
              <p className="text-oneshot-text-muted mb-4 text-sm">
                This helps us match you with players of similar skill. No pressure!
              </p>
              <div className="text-center mb-6">
                <div className="text-6xl font-mono text-oneshot-primary mb-2">{ballsPotted}/10</div>
                <div className="w-full bg-oneshot-bg rounded-full h-4 mb-4">
                  <div 
                    className="bg-oneshot-primary h-4 rounded-full transition-all duration-300"
                    style={{ width: `${(ballsPotted / 10) * 100}%` }}
                  ></div>
                </div>
                <div className="flex justify-center space-x-4">
                  <button
                    onClick={() => setBallsPotted(Math.min(10, ballsPotted + 1))}
                    className="bg-oneshot-accent text-oneshot-bg px-6 py-2 rounded font-bold hover:bg-orange-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={ballsPotted >= 10}
                  >
                    Pot Ball
                  </button>
                  <button
                    onClick={() => setBallsPotted(Math.max(0, ballsPotted - 1))}
                    className="bg-oneshot-danger text-white px-6 py-2 rounded font-bold hover:bg-red-400 transition-colors"
                  >
                    Miss
                  </button>
                </div>
                {ballsPotted > 0 && (
                  <div className="mt-4 p-3 bg-oneshot-card rounded">
                    <div className="flex items-center justify-center space-x-2">
                      <span className="text-2xl">{skillLevel.emoji}</span>
                      <span className={`font-bold ${skillLevel.color}`}>
                        {skillLevel.level} Level
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
          
          {step === 'complete' && (
            <>
              <div className="text-center">
                <div className="text-6xl mb-4">🏆</div>
                <h2 className="text-2xl font-bold mb-2 text-oneshot-primary">E choke! You don ready.</h2>
                <p className="text-oneshot-text-muted mb-4">
                  Welcome, <span className="text-oneshot-primary font-bold">{nickname}</span>! 
                  Ready to run your web table?
                </p>
                <div className="bg-oneshot-card p-4 rounded mb-4">
                  <div className="flex items-center justify-center space-x-4">
                    <span className="text-2xl">{avatars[selectedAvatar]}</span>
                    <span className="text-lg">{cues[selectedCue].name} Cue</span>
                    <span className="text-2xl">{cues[selectedCue].emoji}</span>
                  </div>
                  <div className="mt-2 text-sm text-oneshot-text-muted">
                    {skillLevel.level} Player
                  </div>
                  <div className="mt-3 pt-3 border-t border-oneshot-text-muted/20">
                    <div className="text-xs text-oneshot-text-muted">
                      <div>📧 {email}</div>
                      <div>📱 {phone}</div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
          
          <div className="flex space-x-3">
            {step !== 'contact' && (
              <button
                onClick={prevStep}
                className="flex-1 glass border-2 border-oneshot-text-muted/20 text-oneshot-text py-4 rounded-xl font-display hover:bg-oneshot-text-muted/10 hover:border-oneshot-primary/50 transition-all duration-300 hover-lift"
              >
                Back
              </button>
            )}
            <button
              onClick={nextStep}
              disabled={
                (step === 'contact' && (!email.trim() || !phone.trim())) ||
                (step === 'nickname' && !nickname.trim()) || 
                (step === 'calibration' && ballsPotted === 0) ||
                isLoading
              }
              className="flex-1 gradient-primary text-oneshot-bg py-4 rounded-xl font-display shadow-glow hover-lift hover-glow transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Setting up...' : step === 'complete' ? "Let's Go!" : 'Oya, Continue'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
