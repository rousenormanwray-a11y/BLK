// Test Account Service for Development
// This provides easy login for testing without OTP verification

export interface TestUser {
  id: string;
  phone: string;
  email: string;
  nickname: string;
  avatar: string;
  cue: string;
  skillLevel: string;
  role: 'user' | 'admin' | 'attendant' | 'agent';
  isTestAccount: boolean;
}

export const TEST_USERS: TestUser[] = [
  {
    id: 'test-user-1',
    phone: '08012345678',
    email: 'test@oneshot.com',
    nickname: 'Test Champion',
    avatar: '🎯',
    cue: 'Pro',
    skillLevel: 'Advanced',
    role: 'user',
    isTestAccount: true
  },
  {
    id: 'test-user-2',
    phone: '08087654321',
    email: 'demo@oneshot.com',
    nickname: 'Demo Shooter',
    avatar: '👑',
    cue: 'Elite',
    skillLevel: 'Expert',
    role: 'user',
    isTestAccount: true
  },
  {
    id: 'test-user-3',
    phone: '08011111111',
    email: 'newbie@oneshot.com',
    nickname: 'Rookie',
    avatar: '🎱',
    cue: 'Beginner',
    skillLevel: 'Beginner',
    role: 'user',
    isTestAccount: true
  },
  {
    id: 'test-admin-1',
    phone: '08099999999',
    email: 'admin@oneshot.com',
    nickname: 'System Admin',
    avatar: '👑',
    cue: 'Admin',
    skillLevel: 'Master',
    role: 'admin',
    isTestAccount: true
  },
  {
    id: 'test-attendant-1',
    phone: '08088888888',
    email: 'attendant@oneshot.com',
    nickname: 'Venue Attendant',
    avatar: '🏢',
    cue: 'Staff',
    skillLevel: 'Professional',
    role: 'attendant',
    isTestAccount: true
  },
  {
    id: 'test-agent-1',
    phone: '08077777777',
    email: 'agent@oneshot.com',
    nickname: 'Venue Agent',
    avatar: '🏪',
    cue: 'Agent',
    skillLevel: 'Professional',
    role: 'agent',
    isTestAccount: true
  }
];

export const TEST_OTP = '123456'; // Universal test OTP

export const isDevelopmentMode = () => {
  const isDev = process.env.NODE_ENV === 'development' || 
         (typeof window !== 'undefined' && (
           window.location.hostname === 'localhost' ||
           window.location.hostname === '127.0.0.1'
         ));
  console.log('🧪 Development mode check:', {
    NODE_ENV: process.env.NODE_ENV,
    hostname: typeof window !== 'undefined' ? window.location.hostname : 'server',
    isDev
  });
  return isDev;
};

export const getTestUserByPhone = (phone: string): TestUser | undefined => {
  return TEST_USERS.find(user => user.phone === phone);
};

export const getTestUserByEmail = (email: string): TestUser | undefined => {
  return TEST_USERS.find(user => user.email === email);
};

export const getTestUsersByRole = (role: 'user' | 'admin' | 'attendant' | 'agent'): TestUser[] => {
  return TEST_USERS.filter(user => user.role === role);
};

export const getTestAdminUsers = (): TestUser[] => {
  return getTestUsersByRole('admin');
};

export const getTestAttendantUsers = (): TestUser[] => {
  return getTestUsersByRole('attendant');
};

export const getTestAgentUsers = (): TestUser[] => {
  return getTestUsersByRole('agent');
};

export const validateTestOTP = (otp: string): boolean => {
  return otp === TEST_OTP;
};

export const createTestSession = (user: TestUser) => {
  const sessionData = {
    user,
    loginTime: new Date().toISOString(),
    isTestSession: true
  };
  
  localStorage.setItem('oneshot_test_session', JSON.stringify(sessionData));
  console.log('🧪 Test session created for:', user.nickname);
  return sessionData;
};

export const getTestSession = () => {
  const sessionData = localStorage.getItem('oneshot_test_session');
  if (sessionData) {
    try {
      return JSON.parse(sessionData);
    } catch (error) {
      console.error('Failed to parse test session:', error);
      return null;
    }
  }
  return null;
};

export const clearTestSession = () => {
  localStorage.removeItem('oneshot_test_session');
  console.log('🧪 Test session cleared');
};
