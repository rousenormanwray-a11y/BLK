import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { 
  TEST_USERS, 
  TEST_OTP, 
  isDevelopmentMode, 
  getTestUserByPhone, 
  validateTestOTP, 
  createTestSession 
} from '../../services/testAccount';
import { apiService } from '../../services/api';
import { 
  GlassCard, 
  AnimatedButton, 
  PageTransition,
  PremiumPoolBallIcon,
  PremiumCueStickIcon
} from '../ui';
import { motion } from 'framer-motion';
import { ArrowLeft, TestTube, UserPlus } from 'phosphor-react';
import { useTranslation } from '../../contexts/TranslationContext';

const Login: React.FC = () => {
  const location = useLocation();
  const { t } = useTranslation();
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Handle quick login from test accounts page
  useEffect(() => {
    if (location.state?.phone && location.state?.showQuickLogin) {
      setPhone(location.state.phone);
      setStep('otp');
    }
  }, [location.state]);


  const validatePhone = (phone: string) => {
    const phoneRegex = /^0[789][01]\d{8}$/;
    return phoneRegex.test(phone);
  };

  const handleSendOTP = async () => {
    console.log('🔐 Login: Sending OTP to phone:', phone);
    
    if (!phone.trim()) {
      setError(t('auth.phone_required') || 'Enter your phone number');
      console.log('❌ Login: Phone number is empty');
      return;
    }

    if (!validatePhone(phone)) {
      setError(t('auth.phone_invalid') || 'Enter a valid Nigerian phone number');
      console.log('❌ Login: Invalid phone number format:', phone);
      return;
    }
    
    setError('');
    setIsLoading(true);
    console.log('📱 Login: Sending OTP request for phone:', phone);
    
    try {
      // Use real API call
      const response = await apiService.sendOTP(phone);
      
      if (response.success) {
        console.log('✅ Login: OTP sent successfully to:', phone);
        setIsLoading(false);
        setStep('otp');
      } else {
        setError(response.message || t('auth.otp_send_failed') || 'Failed to send OTP');
        setIsLoading(false);
        console.log('❌ Login: OTP send failed:', response.message);
      }
    } catch (error) {
      console.error('❌ Login: OTP send error:', error);
      setError(t('auth.otp_send_error') || 'Failed to send OTP. Please try again.');
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    console.log('🔑 Login: Verifying OTP:', otp, 'for phone:', phone);
    
    if (!otp.trim()) {
      setError(t('auth.otp_required') || 'Enter the verification code');
      console.log('❌ Login: OTP is empty');
      return;
    }
    
    if (otp.length !== 6) {
      setError(t('auth.otp_invalid') || 'Enter a valid 6-digit code');
      console.log('❌ Login: Invalid OTP length:', otp.length);
      return;
    }
    
    setError('');
    setIsLoading(true);
    console.log('🔍 Login: Verifying OTP code:', otp);
    
    // Check if it's a test OTP in development mode
    if (isDevelopmentMode() && validateTestOTP(otp)) {
      const testUser = getTestUserByPhone(phone);
      if (testUser) {
        console.log('🧪 Login: Test OTP verified for test user:', testUser.nickname, 'Role:', testUser.role);
        createTestSession(testUser);
        setTimeout(() => {
          console.log('✅ Login: Test login successful');
          
          // Redirect based on user role
          let redirectPath = '/dashboard';
          switch (testUser.role) {
            case 'admin':
              redirectPath = '/admin';
              break;
            case 'attendant':
              redirectPath = '/attendant';
              break;
            case 'agent':
              redirectPath = '/agent';
              break;
            default:
              redirectPath = '/dashboard';
          }
          
          console.log('🚀 Login: Redirecting to:', redirectPath);
          setIsLoading(false);
          window.location.href = redirectPath;
        }, 500);
        return;
      }
    }
    
    try {
      // Use real API call
      const response = await apiService.verifyOTP(phone, otp);
      
      if (response.success) {
        console.log('✅ Login: OTP verification successful for phone:', phone);
        
        // Store auth token
        if (response.data?.token) {
          localStorage.setItem('auth_token', response.data.token);
          localStorage.setItem('user', JSON.stringify(response.data.user));
        }
        
        // Redirect based on user role
        let redirectPath = '/dashboard';
        if (response.data?.user?.role) {
          switch (response.data.user.role) {
            case 'admin':
              redirectPath = '/admin';
              break;
            case 'attendant':
              redirectPath = '/attendant';
              break;
            case 'agent':
              redirectPath = '/agent';
              break;
            default:
              redirectPath = '/dashboard';
          }
        }
        
        console.log('🚀 Login: Redirecting to:', redirectPath);
        setIsLoading(false);
        window.location.href = redirectPath;
      } else {
        setError(response.message || t('auth.otp_error') || 'Invalid verification code');
        setIsLoading(false);
        console.log('❌ Login: OTP verification failed:', response.message);
      }
    } catch (error) {
      console.error('❌ Login: OTP verification error:', error);
      setError(t('auth.verification_failed') || 'Verification failed. Please try again.');
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent, action: () => void) => {
    if (e.key === 'Enter') {
      action();
    }
  };

  return (
    <PageTransition>
      <div className="min-h-screen bg-oneshot-bg text-oneshot-text flex items-center justify-center px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md sm:max-w-lg lg:max-w-md xl:max-w-lg">
          {/* Enhanced Header */}
          <motion.div 
            className="text-center mb-6 sm:mb-8 lg:mb-10"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center justify-center mb-4">
              <div className="w-16 h-16 gradient-primary rounded-full flex items-center justify-center shadow-glow">
                <span className="text-2xl">🎯</span>
              </div>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-headline font-bold mb-2 sm:mb-3 text-gradient">ONESHOT</h1>
            <p className="text-base sm:text-lg lg:text-xl text-oneshot-text-muted px-2 sm:px-0 font-body">Step into the lounge. Streets dey watch.</p>
          </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <GlassCard className="p-4 sm:p-6 lg:p-8 shadow-lg">
            {step === 'phone' ? (
              <>
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                >
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-10 h-10 gradient-primary rounded-full flex items-center justify-center">
                      <PremiumPoolBallIcon size={20} variant="8-ball" />
                    </div>
                    <h2 className="text-lg sm:text-xl lg:text-2xl font-bold font-display">Enter Your Number</h2>
                  </div>
                  <p className="text-oneshot-text-muted mb-4 sm:mb-6 text-sm sm:text-base font-body">
                    We go send you one code to verify your number. No spam, just pure snooker vibes.
                  </p>
                </motion.div>
              <div className="mb-4 sm:mb-6">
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
                  onKeyPress={(e) => handleKeyPress(e, handleSendOTP)}
                  className={`w-full p-3 sm:p-4 bg-oneshot-bg border rounded-lg text-oneshot-text focus:outline-none transition-colors text-base sm:text-lg ${
                    error ? 'border-oneshot-danger' : 'border-oneshot-text-muted focus:border-oneshot-primary'
                  }`}
                  aria-describedby="phone-help"
                  aria-invalid={!!error}
                />
                <p id="phone-help" className="text-xs text-oneshot-text-muted mt-1">
                  Enter your Nigerian phone number
                </p>
              </div>
              {error && (
                <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-oneshot-danger/10 border border-oneshot-danger rounded-lg text-oneshot-danger text-sm sm:text-base">
                  {error}
                </div>
              )}
              <AnimatedButton
                onClick={handleSendOTP}
                disabled={!phone.trim() || isLoading}
                variant="primary"
                size="lg"
                className="w-full"
                loading={isLoading}
              >
                {isLoading ? t('auth.sending') || 'Sending...' : t('auth.send_code') || 'Send Code'}
              </AnimatedButton>
              
              {/* Test Account Buttons - Only in Development */}
              {isDevelopmentMode() && (
                <motion.div 
                  className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-oneshot-text-muted/20"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                >
                  <div className="flex items-center justify-center space-x-2 mb-3 sm:mb-4">
                    <TestTube className="w-4 h-4 text-oneshot-accent" />
                    <p className="text-xs sm:text-sm text-oneshot-text-muted font-body">
                      Development Mode - Test Accounts
                    </p>
                  </div>
                  <div className="space-y-2 sm:space-y-3">
                    {TEST_USERS.map((user, index) => (
                      <motion.button
                        key={user.id}
                        onClick={() => {
                          setPhone(user.phone);
                          setOtp(TEST_OTP);
                          setStep('otp');
                          console.log('🧪 Test account selected:', user.nickname);
                        }}
                        className="w-full bg-oneshot-accent/20 text-oneshot-accent py-3 sm:py-4 px-3 sm:px-4 rounded-lg text-sm sm:text-base hover:bg-oneshot-accent/30 transition-colors font-body"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: 0.5 + index * 0.1 }}
                      >
                        {user.avatar} {user.nickname} ({user.phone})
                      </motion.button>
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-oneshot-text-muted mt-3 sm:mt-4 text-center font-body">
                    Test OTP: <code className="bg-oneshot-bg px-2 py-1 rounded text-xs sm:text-sm font-mono">{TEST_OTP}</code>
                  </p>
                </motion.div>
              )}
            </>
          ) : (
            <>
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-10 h-10 gradient-primary rounded-full flex items-center justify-center">
                    <PremiumCueStickIcon size={20} variant="premium" />
                  </div>
                  <h2 className="text-lg sm:text-xl lg:text-2xl font-bold font-display">Enter your one-time code, sharp sharp.</h2>
                </div>
                <p className="text-oneshot-text-muted mb-4 sm:mb-6 text-sm sm:text-base font-body">
                  Check your SMS for the code we sent to <span className="font-mono text-oneshot-primary">{phone}</span>
                </p>
              </motion.div>
              <div className="mb-4 sm:mb-6">
                <label htmlFor="otp" className="block text-sm sm:text-base font-medium mb-2 sm:mb-3">
                  Verification Code
                </label>
                <input
                  id="otp"
                  type="text"
                  placeholder="123456"
                  value={otp}
                  onChange={(e) => {
                    setOtp(e.target.value);
                    setError('');
                  }}
                  onKeyPress={(e) => handleKeyPress(e, handleVerifyOTP)}
                  className={`w-full p-3 sm:p-4 bg-oneshot-bg border rounded-lg text-oneshot-text text-center text-xl sm:text-2xl lg:text-3xl font-mono focus:outline-none transition-colors ${
                    error ? 'border-oneshot-danger' : 'border-oneshot-text-muted focus:border-oneshot-primary'
                  }`}
                  maxLength={6}
                  aria-describedby="otp-help"
                  aria-invalid={!!error}
                />
                <p id="otp-help" className="text-xs sm:text-sm text-oneshot-text-muted mt-1 sm:mt-2">
                  Enter the 6-digit code
                </p>
              </div>
              {error && (
                <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-oneshot-danger/10 border border-oneshot-danger rounded-lg text-oneshot-danger text-sm sm:text-base">
                  {error}
                </div>
              )}
              <AnimatedButton
                onClick={handleVerifyOTP}
                disabled={!otp.trim() || otp.length !== 6 || isLoading}
                variant="primary"
                size="lg"
                className="w-full mb-2 sm:mb-3"
                loading={isLoading}
              >
                {isLoading ? t('auth.verifying') || 'Verifying...' : t('global.continue')}
              </AnimatedButton>
              <motion.button
                onClick={() => {
                  setStep('phone');
                  setError('');
                }}
                className="w-full text-oneshot-text-muted hover:text-oneshot-text transition-colors text-sm sm:text-base font-body flex items-center justify-center space-x-2"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.4 }}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back, Abeg</span>
              </motion.button>
            </>
          )}
          
          <motion.div 
            className="text-center mt-6 sm:mt-8 space-y-2 sm:space-y-3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <p className="text-oneshot-text-muted text-sm sm:text-base font-body">
              New here?{' '}
              <a href="/auth/signup" className="text-oneshot-primary hover:text-green-400 transition-colors font-medium flex items-center justify-center space-x-1">
                <UserPlus className="w-4 h-4" />
                <span>Sign Up & Rack Up</span>
              </a>
            </p>
            
            {/* Test Accounts Link - Only show in development */}
            {isDevelopmentMode() && (
              <div className="pt-3 sm:pt-4 border-t border-oneshot-text-muted/20">
                <div className="flex items-center justify-center space-x-2 mb-2 sm:mb-3">
                  <TestTube className="w-4 h-4 text-oneshot-accent" />
                  <p className="text-oneshot-text-muted text-xs sm:text-sm font-body">
                    Development Mode
                  </p>
                </div>
                <a 
                  href="/test-accounts" 
                  className="text-oneshot-accent hover:text-orange-400 transition-colors text-sm sm:text-base font-medium font-body"
                >
                  Quick Login with Test Accounts
                </a>
              </div>
            )}
          </motion.div>
        </GlassCard>
        </motion.div>
      </div>
    </div>
    </PageTransition>
  );
};

export default Login;
