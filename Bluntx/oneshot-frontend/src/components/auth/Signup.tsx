import React, { useState } from 'react';
import { 
  TEST_USERS, 
  TEST_OTP, 
  isDevelopmentMode, 
  getTestUserByPhone, 
  validateTestOTP, 
  createTestSession 
} from '../../services/testAccount';
import { apiService } from '../../services/api';

const Signup: React.FC = () => {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [isLoading, setIsLoading] = useState(false);

  const handleSendOTP = async () => {
    console.log('🔐 Signup: Sending OTP to phone:', phone);
    
    if (!phone.trim()) {
      console.log('❌ Signup: Phone number is empty');
      return;
    }
    
    setIsLoading(true);
    console.log('📱 Signup: Sending OTP request for phone:', phone);
    
    try {
      const response = await apiService.sendOTP(phone);
      console.log('✅ Signup: OTP sent successfully to:', phone, response);
      setIsLoading(false);
      setStep('otp');
    } catch (error) {
      console.error('❌ Signup: Failed to send OTP:', error);
      setIsLoading(false);
      alert('Failed to send OTP. Please try again.');
    }
  };

  const handleVerifyOTP = async () => {
    console.log('🔑 Signup: Verifying OTP:', otp, 'for phone:', phone);
    
    if (!otp.trim()) {
      console.log('❌ Signup: OTP is empty');
      return;
    }
    
    if (otp.length !== 6) {
      console.log('❌ Signup: Invalid OTP length:', otp.length);
      return;
    }
    
    setIsLoading(true);
    console.log('🔍 Signup: Verifying OTP code:', otp);
    
    // Check if it's a test OTP in development mode
    if (isDevelopmentMode() && validateTestOTP(otp)) {
      const testUser = getTestUserByPhone(phone);
      if (testUser) {
        console.log('🧪 Signup: Test OTP verified for test user:', testUser.nickname);
        createTestSession(testUser);
        setTimeout(() => {
          console.log('✅ Signup: Test signup successful');
          console.log('🚀 Signup: Redirecting to onboarding');
          setIsLoading(false);
          window.location.href = '/onboarding';
        }, 500);
        return;
      }
    }
    
    try {
      const response = await apiService.verifyOTP(phone, otp);
      console.log('✅ Signup: OTP verification successful for phone:', phone, response);
      
      // Store the token if provided
      if (response.data?.token) {
        localStorage.setItem('auth_token', response.data.token);
        console.log('🔐 Signup: Auth token stored');
      }
      
      console.log('🚀 Signup: Redirecting to onboarding');
      setIsLoading(false);
      window.location.href = '/onboarding';
    } catch (error) {
      console.error('❌ Signup: Failed to verify OTP:', error);
      setIsLoading(false);
      alert('Invalid or expired OTP. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-oneshot-bg text-oneshot-text flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md sm:max-w-lg lg:max-w-md xl:max-w-lg">
        <div className="text-center mb-6 sm:mb-8 lg:mb-10">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-headline font-bold mb-2 sm:mb-3 text-oneshot-primary">🎯 ONESHOT</h1>
          <p className="text-base sm:text-lg lg:text-xl text-oneshot-text-muted px-2 sm:px-0">Join the crew. Make your mark.</p>
        </div>
        
        <div className="bg-oneshot-card p-4 sm:p-6 lg:p-8 rounded-lg sm:rounded-xl shadow-lg">
          {step === 'phone' ? (
            <>
              <h2 className="text-lg sm:text-xl lg:text-2xl font-bold mb-3 sm:mb-4">Enter Your Number</h2>
              <p className="text-oneshot-text-muted mb-4 sm:mb-6 text-sm sm:text-base">
                We go send you one code to verify your number. No spam, just pure snooker vibes.
              </p>
              <div className="mb-4 sm:mb-6">
                <label htmlFor="phone" className="block text-sm sm:text-base font-medium mb-2 sm:mb-3">
                  Phone Number
                </label>
                <input
                  id="phone"
                  type="tel"
                  placeholder="08012345678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full p-3 sm:p-4 bg-oneshot-bg border border-oneshot-text-muted rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none transition-colors text-base sm:text-lg"
                  aria-describedby="phone-help"
                />
                <p id="phone-help" className="text-xs sm:text-sm text-oneshot-text-muted mt-1 sm:mt-2">
                  Enter your Nigerian phone number
                </p>
              </div>
              <button
                onClick={handleSendOTP}
                disabled={!phone.trim() || isLoading}
                className="w-full bg-oneshot-primary text-oneshot-bg py-3 sm:py-4 rounded-lg font-bold hover:bg-green-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-base sm:text-lg"
              >
                {isLoading ? 'Sending...' : 'Send Code'}
              </button>
              
              {/* Test Account Buttons - Only in Development */}
              {isDevelopmentMode() && (
                <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-oneshot-text-muted/20">
                  <p className="text-xs sm:text-sm text-oneshot-text-muted mb-3 sm:mb-4 text-center">
                    🧪 Development Mode - Test Accounts
                  </p>
                  <div className="space-y-2 sm:space-y-3">
                    {TEST_USERS.map((user) => (
                      <button
                        key={user.id}
                        onClick={() => {
                          setPhone(user.phone);
                          setOtp(TEST_OTP);
                          setStep('otp');
                          console.log('🧪 Test account selected for signup:', user.nickname);
                        }}
                        className="w-full bg-oneshot-accent/20 text-oneshot-accent py-3 sm:py-4 px-3 sm:px-4 rounded-lg text-sm sm:text-base hover:bg-oneshot-accent/30 transition-colors"
                      >
                        {user.avatar} {user.nickname} ({user.phone})
                      </button>
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-oneshot-text-muted mt-3 sm:mt-4 text-center">
                    Test OTP: <code className="bg-oneshot-bg px-2 py-1 rounded text-xs sm:text-sm">{TEST_OTP}</code>
                  </p>
                </div>
              )}
            </>
          ) : (
            <>
              <h2 className="text-lg sm:text-xl lg:text-2xl font-bold mb-3 sm:mb-4">Enter your one-time code</h2>
              <p className="text-oneshot-text-muted mb-4 sm:mb-6 text-sm sm:text-base">
                Check your SMS for the code we sent to {phone}
              </p>
              <div className="mb-4 sm:mb-6">
                <label htmlFor="otp" className="block text-sm sm:text-base font-medium mb-2 sm:mb-3">
                  Verification Code
                </label>
                <input
                  id="otp"
                  type="text"
                  placeholder="123456"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="w-full p-3 sm:p-4 bg-oneshot-bg border border-oneshot-text-muted rounded-lg text-oneshot-text text-center text-xl sm:text-2xl lg:text-3xl font-mono focus:border-oneshot-primary focus:outline-none transition-colors"
                  maxLength={6}
                  aria-describedby="otp-help"
                />
                <p id="otp-help" className="text-xs sm:text-sm text-oneshot-text-muted mt-1 sm:mt-2">
                  Enter the 6-digit code
                </p>
              </div>
              <button
                onClick={handleVerifyOTP}
                disabled={!otp.trim() || otp.length !== 6 || isLoading}
                className="w-full bg-oneshot-primary text-oneshot-bg py-3 sm:py-4 rounded-lg font-bold hover:bg-green-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed mb-2 sm:mb-3 text-base sm:text-lg"
              >
                {isLoading ? 'Verifying...' : 'Verify & Continue'}
              </button>
              <button
                onClick={() => setStep('phone')}
                className="w-full text-oneshot-text-muted hover:text-oneshot-text transition-colors text-sm sm:text-base"
              >
                Back to phone number
              </button>
            </>
          )}
        </div>
        
        <div className="text-center mt-6 sm:mt-8">
          <p className="text-oneshot-text-muted text-sm sm:text-base">
            Already have an account?{' '}
            <a href="/auth/login" className="text-oneshot-primary hover:text-green-400 transition-colors font-medium">
              Login Here
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
