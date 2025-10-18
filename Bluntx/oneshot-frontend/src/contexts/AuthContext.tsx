import React, { createContext, useContext, useState, useEffect } from 'react';
import { getTestSession, isDevelopmentMode } from '../services/testAccount';

interface User {
  id: string;
  role: string;
  nickname?: string;
  email?: string;
  phone?: string;
  avatar?: string;
  cue?: string;
  skillLevel?: string;
  isTestAccount?: boolean;
  wallet?: {
    cash_balance: number;
    points_balance: number;
  };
}

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: User | null;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  isLoading: false,
  user: null,
  logout: () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    console.log('🔍 AuthContext: Checking authentication status');
    
    // Check for test session in development mode
    if (isDevelopmentMode()) {
      const testSession = getTestSession();
      if (testSession && testSession.user) {
        console.log('🧪 AuthContext: Found test session for user:', testSession.user.nickname);
        setUser({
          id: testSession.user.id,
          role: testSession.user.role || 'user',
          nickname: testSession.user.nickname,
          email: testSession.user.email,
          phone: testSession.user.phone,
          avatar: testSession.user.avatar,
          cue: testSession.user.cue,
          skillLevel: testSession.user.skillLevel,
          isTestAccount: true
        });
        setIsAuthenticated(true);
        setIsLoading(false);
        return;
      }
    }

    // Check for regular session (placeholder for future implementation)
    // For now, just set loading to false
    console.log('🔍 AuthContext: No active session found');
    setIsAuthenticated(false);
    setIsLoading(false);
  }, []);

  const logout = () => {
    console.log('🚪 AuthContext: Logging out user');
    setIsAuthenticated(false);
    setUser(null);
    // Clear any stored session data
    localStorage.removeItem('test_session');
    localStorage.removeItem('user_session');
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, isLoading, user, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);