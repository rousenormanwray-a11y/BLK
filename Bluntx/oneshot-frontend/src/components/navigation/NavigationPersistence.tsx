import React, { createContext, useContext, ReactNode, useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export interface NavigationHistoryItem {
  id: string;
  path: string;
  label: string;
  timestamp: number;
  category?: string;
  metadata?: Record<string, any>;
}

export interface NavigationSession {
  sessionId: string;
  startTime: number;
  endTime?: number;
  totalPages: number;
  totalTime: number;
  pages: NavigationHistoryItem[];
  userAgent: string;
  deviceType: string;
}

export interface NavigationPreferences {
  expandedItems: string[];
  favoriteItems: string[];
  recentItems: string[];
  searchHistory: string[];
  theme: string;
  layout: 'sidebar' | 'top' | 'bottom';
  animations: boolean;
  soundEffects: boolean;
  hapticFeedback: boolean;
  autoSave: boolean;
  maxHistoryItems: number;
  maxSearchHistory: number;
}

interface NavigationPersistenceContextType {
  // History
  history: NavigationHistoryItem[];
  currentSession: NavigationSession | null;
  sessions: NavigationSession[];
  
  // Preferences
  preferences: NavigationPreferences;
  
  // Actions
  addToHistory: (item: Omit<NavigationHistoryItem, 'id' | 'timestamp'>) => void;
  clearHistory: () => void;
  removeFromHistory: (id: string) => void;
  
  // Session management
  startSession: () => void;
  endSession: () => void;
  getSessionStats: () => any;
  
  // Preferences management
  updatePreferences: (prefs: Partial<NavigationPreferences>) => void;
  resetPreferences: () => void;
  
  // Export/Import
  exportData: () => string;
  importData: (data: string) => boolean;
  
  // Analytics
  getNavigationAnalytics: () => any;
  getPopularPages: () => NavigationHistoryItem[];
  getTimeSpentOnPage: (path: string) => number;
}

const NavigationPersistenceContext = createContext<NavigationPersistenceContextType | undefined>(undefined);

// Default preferences
const defaultPreferences: NavigationPreferences = {
  expandedItems: [],
  favoriteItems: [],
  recentItems: [],
  searchHistory: [],
  theme: 'dark',
  layout: 'sidebar',
  animations: true,
  soundEffects: false,
  hapticFeedback: true,
  autoSave: true,
  maxHistoryItems: 100,
  maxSearchHistory: 50
};

interface NavigationPersistenceProviderProps {
  children: ReactNode;
}

export const NavigationPersistenceProvider: React.FC<NavigationPersistenceProviderProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [history, setHistory] = useState<NavigationHistoryItem[]>([]);
  const [currentSession, setCurrentSession] = useState<NavigationSession | null>(null);
  const [sessions, setSessions] = useState<NavigationSession[]>([]);
  const [preferences, setPreferences] = useState<NavigationPreferences>(defaultPreferences);

  // Load data from localStorage on mount
  useEffect(() => {
    const loadData = () => {
      try {
        // Load history
        const savedHistory = localStorage.getItem('navigation-history');
        if (savedHistory) {
          setHistory(JSON.parse(savedHistory));
        }

        // Load sessions
        const savedSessions = localStorage.getItem('navigation-sessions');
        if (savedSessions) {
          setSessions(JSON.parse(savedSessions));
        }

        // Load preferences
        const savedPreferences = localStorage.getItem('navigation-preferences');
        if (savedPreferences) {
          setPreferences({ ...defaultPreferences, ...JSON.parse(savedPreferences) });
        }
      } catch (error) {
        console.error('Failed to load navigation data:', error);
      }
    };

    loadData();
  }, []);

  // Save data to localStorage when it changes
  useEffect(() => {
    if (preferences.autoSave) {
      localStorage.setItem('navigation-history', JSON.stringify(history));
    }
  }, [history, preferences.autoSave]);

  useEffect(() => {
    if (preferences.autoSave) {
      localStorage.setItem('navigation-sessions', JSON.stringify(sessions));
    }
  }, [sessions, preferences.autoSave]);

  useEffect(() => {
    localStorage.setItem('navigation-preferences', JSON.stringify(preferences));
  }, [preferences]);

  // Auto-save current page to history
  useEffect(() => {
    if (location.pathname && user) {
      const pathSegments = location.pathname.split('/').filter(Boolean);
      const label = pathSegments.length > 0 
        ? pathSegments[pathSegments.length - 1].replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
        : 'Home';

      addToHistory({
        path: location.pathname,
        label,
        category: pathSegments[0] || 'main',
        metadata: {
          userAgent: navigator.userAgent,
          timestamp: Date.now(),
          userId: user.id
        }
      });
    }
  }, [location.pathname, user]);

  // Generate unique ID
  const generateId = () => {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  };

  // Add item to history
  const addToHistory = (item: Omit<NavigationHistoryItem, 'id' | 'timestamp'>) => {
    const historyItem: NavigationHistoryItem = {
      ...item,
      id: generateId(),
      timestamp: Date.now()
    };

    setHistory(prev => {
      const newHistory = [historyItem, ...prev.filter(h => h.path !== item.path)];
      return newHistory.slice(0, preferences.maxHistoryItems);
    });

    // Update current session
    if (currentSession) {
      setCurrentSession(prev => {
        if (!prev) return null;
        return {
          ...prev,
          totalPages: prev.totalPages + 1,
          pages: [historyItem, ...prev.pages.slice(0, 99)] // Keep last 100 pages
        };
      });
    }
  };

  // Clear history
  const clearHistory = () => {
    setHistory([]);
  };

  // Remove item from history
  const removeFromHistory = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  // Start new session
  const startSession = () => {
    const session: NavigationSession = {
      sessionId: generateId(),
      startTime: Date.now(),
      totalPages: 0,
      totalTime: 0,
      pages: [],
      userAgent: navigator.userAgent,
      deviceType: window.innerWidth < 768 ? 'mobile' : window.innerWidth < 1024 ? 'tablet' : 'desktop'
    };

    setCurrentSession(session);
  };

  // End current session
  const endSession = () => {
    if (currentSession) {
      const endedSession: NavigationSession = {
        ...currentSession,
        endTime: Date.now(),
        totalTime: Date.now() - currentSession.startTime
      };

      setSessions(prev => [endedSession, ...prev.slice(0, 49)]); // Keep last 50 sessions
      setCurrentSession(null);
    }
  };

  // Get session statistics
  const getSessionStats = () => {
    if (!currentSession) return null;

    const now = Date.now();
    const sessionTime = now - currentSession.startTime;
    const avgTimePerPage = currentSession.totalPages > 0 ? sessionTime / currentSession.totalPages : 0;

    return {
      sessionTime,
      totalPages: currentSession.totalPages,
      avgTimePerPage,
      deviceType: currentSession.deviceType,
      startTime: currentSession.startTime
    };
  };

  // Update preferences
  const updatePreferences = (newPrefs: Partial<NavigationPreferences>) => {
    setPreferences(prev => ({ ...prev, ...newPrefs }));
  };

  // Reset preferences
  const resetPreferences = () => {
    setPreferences(defaultPreferences);
  };

  // Export data
  const exportData = () => {
    const data = {
      history,
      sessions,
      preferences,
      exportDate: new Date().toISOString(),
      version: '1.0.0'
    };

    return JSON.stringify(data, null, 2);
  };

  // Import data
  const importData = (data: string): boolean => {
    try {
      const parsed = JSON.parse(data);
      
      if (parsed.history) setHistory(parsed.history);
      if (parsed.sessions) setSessions(parsed.sessions);
      if (parsed.preferences) setPreferences({ ...defaultPreferences, ...parsed.preferences });
      
      return true;
    } catch (error) {
      console.error('Failed to import navigation data:', error);
      return false;
    }
  };

  // Get navigation analytics
  const getNavigationAnalytics = () => {
    const totalSessions = sessions.length;
    const totalTime = sessions.reduce((sum, session) => sum + session.totalTime, 0);
    const avgSessionTime = totalSessions > 0 ? totalTime / totalSessions : 0;
    const totalPages = sessions.reduce((sum, session) => sum + session.totalPages, 0);
    const avgPagesPerSession = totalSessions > 0 ? totalPages / totalSessions : 0;

    // Device type distribution
    const deviceStats = sessions.reduce((stats, session) => {
      stats[session.deviceType] = (stats[session.deviceType] || 0) + 1;
      return stats;
    }, {} as Record<string, number>);

    // Most visited pages
    const pageStats = history.reduce((stats, item) => {
      stats[item.path] = (stats[item.path] || 0) + 1;
      return stats;
    }, {} as Record<string, number>);

    const mostVisited = Object.entries(pageStats)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([path, count]) => ({ path, count }));

    return {
      totalSessions,
      totalTime,
      avgSessionTime,
      totalPages,
      avgPagesPerSession,
      deviceStats,
      mostVisited,
      currentSession: getSessionStats()
    };
  };

  // Get popular pages
  const getPopularPages = () => {
    const pageStats = history.reduce((stats, item) => {
      const existing = stats.find(s => s.path === item.path);
      if (existing) {
        existing.timestamp = Math.max(existing.timestamp, item.timestamp);
        return stats;
      }
      return [...stats, item];
    }, [] as NavigationHistoryItem[]);

    return pageStats
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 10);
  };

  // Get time spent on page
  const getTimeSpentOnPage = (path: string): number => {
    const pageSessions = sessions.filter(session => 
      session.pages.some(page => page.path === path)
    );

    return pageSessions.reduce((total, session) => {
      const pageEntries = session.pages.filter(page => page.path === path);
      return total + pageEntries.length * 30000; // Estimate 30 seconds per page visit
    }, 0);
  };

  // Auto-start session on mount
  useEffect(() => {
    startSession();

    // Auto-end session on page unload
    const handleBeforeUnload = () => {
      endSession();
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      endSession();
    };
  }, []);

  const contextValue: NavigationPersistenceContextType = {
    history,
    currentSession,
    sessions,
    preferences,
    addToHistory,
    clearHistory,
    removeFromHistory,
    startSession,
    endSession,
    getSessionStats,
    updatePreferences,
    resetPreferences,
    exportData,
    importData,
    getNavigationAnalytics,
    getPopularPages,
    getTimeSpentOnPage
  };

  return (
    <NavigationPersistenceContext.Provider value={contextValue}>
      {children}
    </NavigationPersistenceContext.Provider>
  );
};

export const useNavigationPersistence = (): NavigationPersistenceContextType => {
  const context = useContext(NavigationPersistenceContext);
  if (context === undefined) {
    throw new Error('useNavigationPersistence must be used within a NavigationPersistenceProvider');
  }
  return context;
};

// Navigation History Component
interface NavigationHistoryProps {
  maxItems?: number;
  showTimestamps?: boolean;
  onItemClick?: (item: NavigationHistoryItem) => void;
  className?: string;
}

export const NavigationHistory: React.FC<NavigationHistoryProps> = ({
  maxItems = 10,
  showTimestamps = true,
  onItemClick,
  className = ''
}) => {
  const { history, removeFromHistory } = useNavigationPersistence();
  const navigate = useNavigate();

  const handleItemClick = (item: NavigationHistoryItem) => {
    navigate(item.path);
    onItemClick?.(item);
  };

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <h3 className="text-sm font-semibold text-oneshot-text-muted uppercase tracking-wider">
        Recent Pages
      </h3>
      {history.slice(0, maxItems).map((item) => (
        <div
          key={item.id}
          className="flex items-center justify-between p-3 rounded-lg hover:bg-oneshot-primary/5 transition-colors cursor-pointer group"
          onClick={() => handleItemClick(item)}
        >
          <div className="flex-1 min-w-0">
            <div className="font-medium text-sm text-oneshot-text truncate">
              {item.label}
            </div>
            <div className="text-xs text-oneshot-text-muted truncate">
              {item.path}
            </div>
            {showTimestamps && (
              <div className="text-xs text-oneshot-text-muted">
                {formatTimestamp(item.timestamp)}
              </div>
            )}
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              removeFromHistory(item.id);
            }}
            className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/10 rounded transition-all"
          >
            <svg className="w-4 h-4 text-red-400" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>
        </div>
      ))}
      {history.length === 0 && (
        <div className="text-center py-8 text-oneshot-text-muted">
          <div className="text-sm">No navigation history yet</div>
          <div className="text-xs mt-1">Start browsing to see your history here</div>
        </div>
      )}
    </div>
  );
};

export default NavigationPersistenceProvider;
