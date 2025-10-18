import React, { createContext, useContext, ReactNode, useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { 
  House, Target, Calendar, Users, Flask, Wallet, 
  Question, List, Crown, Star, MapPin, Shield,
  UserPlus, Gift, ChatCircle, Flag, ChartLine, ChartPie,
  Palette, Monitor, Code, Wrench, Bell, Trophy, User,
  Sparkle, ShoppingCart, Eye
} from 'phosphor-react';
import { PremiumTrophyIcon } from '../components/ui';

export interface NavigationItem {
  id: string;
  label: string;
  path: string;
  icon: React.ComponentType<any>;
  badge?: number | string;
  category?: 'main' | 'console' | 'advanced' | 'demo';
  priority?: number;
  roles?: string[];
  isVisible?: boolean;
}

export interface NavigationState {
  items: NavigationItem[];
  consoleItems: NavigationItem[];
  expandedItems: string[];
  favoriteItems: string[];
  recentItems: string[];
  searchHistory: string[];
  isSearchOpen: boolean;
  searchQuery: string;
}

interface NavigationContextType extends NavigationState {
  // Actions
  toggleExpanded: (itemId: string) => void;
  addToFavorites: (itemId: string) => void;
  removeFromFavorites: (itemId: string) => void;
  addToRecent: (itemId: string) => void;
  addToSearchHistory: (query: string) => void;
  setSearchOpen: (isOpen: boolean) => void;
  setSearchQuery: (query: string) => void;
  setMagnifyingGlassQuery: (query: string) => void;
  addToMagnifyingGlassHistory: (query: string) => void;
  navigateToItem: (item: NavigationItem) => void;
  
  // Getters
  getMainItems: () => NavigationItem[];
  getConsoleItems: () => NavigationItem[];
  getAdvancedItems: () => NavigationItem[];
  getDemoItems: () => NavigationItem[];
  getFilteredItems: (query: string) => NavigationItem[];
  getVisibleItems: () => NavigationItem[];
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

interface NavigationProviderProps {
  children: ReactNode;
}

export const NavigationProvider: React.FC<NavigationProviderProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // Define all navigation items
  const allNavigationItems: NavigationItem[] = [
    // Main navigation items
    {
      id: 'dashboard',
      label: 'Dashboard',
      path: '/dashboard',
      icon: House,
      category: 'main',
      priority: 1,
      isVisible: true
    },
    {
      id: 'challenges',
      label: 'Challenges',
      path: '/challenges',
      icon: Target,
      category: 'main',
      priority: 2,
      badge: 3,
      isVisible: true
    },
    {
      id: 'bookings',
      label: 'Bookings',
      path: '/bookings',
      icon: Calendar,
      category: 'main',
      priority: 3,
      isVisible: true
    },
    {
      id: 'tournaments',
      label: 'Tournaments',
      path: '/tournaments',
      icon: () => <PremiumTrophyIcon size={20} variant="premium" />,
      category: 'main',
      priority: 4,
      isVisible: true
    },
    {
      id: 'crews',
      label: 'Crews',
      path: '/crews',
      icon: Users,
      category: 'main',
      priority: 5,
      isVisible: true
    },
    {
      id: 'shotlab',
      label: 'ShotLab',
      path: '/shotlab',
      icon: Flask,
      category: 'main',
      priority: 6,
      isVisible: true
    },
    {
      id: 'wallet',
      label: 'Wallet',
      path: '/wallet',
      icon: Wallet,
      category: 'main',
      priority: 7,
      isVisible: true
    },
    {
      id: 'leaderboard',
      label: 'Leaderboard',
      path: '/leaderboard',
      icon: () => <PremiumTrophyIcon size={20} variant="nigerian" />,
      category: 'main',
      priority: 8,
      isVisible: true
    },
    {
      id: 'profile',
      label: 'Profile',
      path: '/profile',
      icon: User,
      category: 'main',
      priority: 9,
      isVisible: true
    },
    {
      id: 'support',
      label: 'Support',
      path: '/support',
      icon: Question,
      category: 'main',
      priority: 10,
      isVisible: true
    },
    {
      id: 'feed',
      label: 'Feed',
      path: '/feed',
      icon: List,
      category: 'main',
      priority: 11,
      isVisible: true
    },
    
    // Advanced features
    {
      id: 'enhanced-dashboard',
      label: 'Enhanced Dashboard',
      path: '/enhanced-dashboard',
      icon: ChartLine,
      category: 'advanced',
      priority: 1,
      isVisible: true
    },
    {
      id: 'friends',
      label: 'Friends',
      path: '/friends',
      icon: UserPlus,
      category: 'advanced',
      priority: 2,
      isVisible: true
    },
    {
      id: 'nearby',
      label: 'Nearby Players',
      path: '/nearby',
      icon: MapPin,
      category: 'advanced',
      priority: 3,
      isVisible: true
    },
    {
      id: 'location-privacy',
      label: 'Location Privacy',
      path: '/location-privacy',
      icon: Shield,
      category: 'advanced',
      priority: 4,
      isVisible: true
    },
    {
      id: 'location-history',
      label: 'Location History',
      path: '/location-history',
      icon: Calendar,
      category: 'advanced',
      priority: 5,
      isVisible: true
    },
    {
      id: 'player-matching',
      label: 'Player Matching',
      path: '/player-matching',
      icon: Users,
      category: 'advanced',
      priority: 6,
      isVisible: true
    },
    {
      id: 'location-notifications',
      label: 'Location Alerts',
      path: '/location-notifications',
      icon: Bell,
      category: 'advanced',
      priority: 7,
      isVisible: true
    },
    {
      id: 'enhanced-feed',
      label: 'Enhanced Feed',
      path: '/enhanced-feed',
      icon: ChatCircle,
      category: 'advanced',
      priority: 8,
      isVisible: true
    },
    {
      id: 'feed-reports',
      label: 'Report Posts',
      path: '/feed/reports',
      icon: Flag,
      category: 'advanced',
      priority: 9,
      isVisible: true
    },
    {
      id: 'analytics',
      label: 'Analytics',
      path: '/analytics',
      icon: ChartLine,
      category: 'advanced',
      priority: 10,
      isVisible: true
    },
    {
      id: 'user-behavior',
      label: 'User Behavior',
      path: '/analytics/user-behavior',
      icon: ChartPie,
      category: 'advanced',
      priority: 11,
      isVisible: true
    },
    
    // Demo items
    {
      id: 'icon-showcase',
      label: 'Icon Showcase',
      path: '/demo/icons',
      icon: Palette,
      category: 'demo',
      priority: 1,
      isVisible: true
    },
    {
      id: 'premium-ui',
      label: 'Premium UI',
      path: '/demo/premium-ui',
      icon: Monitor,
      category: 'demo',
      priority: 2,
      isVisible: true
    },
    {
      id: 'ui-examples',
      label: 'UI Examples',
      path: '/demo/examples',
      icon: Code,
      category: 'demo',
      priority: 3,
      isVisible: true
    },
    {
      id: 'ui-demo',
      label: 'UI Enhancements',
      path: '/ui-demo',
      icon: Sparkle,
      category: 'demo',
      priority: 4,
      isVisible: true
    },
    {
      id: 'premium-shop',
      label: 'Premium Shop',
      path: '/premium-shop',
      icon: ShoppingCart,
      category: 'demo',
      priority: 5,
      isVisible: true
    },
    {
      id: 'premium-onboarding',
      label: 'Onboarding Demo',
      path: '/premium-onboarding',
      icon: Eye,
      category: 'demo',
      priority: 6,
      isVisible: true
    },
    {
      id: 'console',
      label: 'Console',
      path: '/console',
      icon: Wrench,
      category: 'demo',
      priority: 7,
      isVisible: true
    }
  ];

  // Console items based on user role
  const getConsoleItemsForUser = (): NavigationItem[] => {
    const consoleItems: NavigationItem[] = [];
    
    if (user?.role === 'admin') {
      consoleItems.push(
        {
          id: 'admin',
          label: 'Admin Console',
          path: '/admin',
          icon: Crown,
          category: 'console',
          priority: 1,
          badge: '👑',
          roles: ['admin'],
          isVisible: true
        },
        {
          id: 'agent',
          label: 'Agent Dashboard',
          path: '/agent',
          icon: Target,
          category: 'console',
          priority: 2,
          badge: '🎯',
          roles: ['admin', 'agent'],
          isVisible: true
        },
        {
          id: 'attendant',
          label: 'Attendant Console',
          path: '/attendant',
          icon: Wrench,
          category: 'console',
          priority: 3,
          badge: '🎱',
          roles: ['admin', 'attendant'],
          isVisible: true
        }
      );
    } else if (user?.role === 'agent') {
      consoleItems.push({
        id: 'agent',
        label: 'Agent Dashboard',
        path: '/agent',
        icon: Target,
        category: 'console',
        priority: 1,
        badge: '🎯',
        roles: ['agent'],
        isVisible: true
      });
    } else if (user?.role === 'attendant') {
      consoleItems.push({
        id: 'attendant',
        label: 'Attendant Console',
        path: '/attendant',
        icon: Wrench,
        category: 'console',
        priority: 1,
        badge: '🎱',
        roles: ['attendant'],
        isVisible: true
      });
    }
    
    return consoleItems;
  };

  // State
  const [state, setState] = useState<NavigationState>({
    items: allNavigationItems,
    consoleItems: getConsoleItemsForUser(),
    expandedItems: [],
    favoriteItems: [],
    recentItems: [],
    searchHistory: [],
    isSearchOpen: false,
    searchQuery: ''
  });

  // Update console items when user role changes
  useEffect(() => {
    setState(prev => ({
      ...prev,
      consoleItems: getConsoleItemsForUser()
    }));
  }, [user?.role]);

  // Load state from localStorage on mount
  useEffect(() => {
    const savedState = localStorage.getItem('navigation-state');
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        setState(prev => ({
          ...prev,
          expandedItems: parsed.expandedItems || [],
          favoriteItems: parsed.favoriteItems || [],
          recentItems: parsed.recentItems || [],
          searchHistory: parsed.searchHistory || []
        }));
      } catch (error) {
        console.error('Failed to load navigation state:', error);
      }
    }
  }, []);

  // Save state to localStorage when it changes
  useEffect(() => {
    const stateToSave = {
      expandedItems: state.expandedItems,
      favoriteItems: state.favoriteItems,
      recentItems: state.recentItems,
      searchHistory: state.searchHistory
    };
    localStorage.setItem('navigation-state', JSON.stringify(stateToSave));
  }, [state.expandedItems, state.favoriteItems, state.recentItems, state.searchHistory]);

  // Actions
  const toggleExpanded = (itemId: string) => {
    setState(prev => ({
      ...prev,
      expandedItems: prev.expandedItems.includes(itemId)
        ? prev.expandedItems.filter(id => id !== itemId)
        : [...prev.expandedItems, itemId]
    }));
  };

  const addToFavorites = (itemId: string) => {
    setState(prev => ({
      ...prev,
      favoriteItems: prev.favoriteItems.includes(itemId)
        ? prev.favoriteItems
        : [...prev.favoriteItems, itemId]
    }));
  };

  const removeFromFavorites = (itemId: string) => {
    setState(prev => ({
      ...prev,
      favoriteItems: prev.favoriteItems.filter(id => id !== itemId)
    }));
  };

  const addToRecent = (itemId: string) => {
    setState(prev => ({
      ...prev,
      recentItems: [itemId, ...prev.recentItems.filter(id => id !== itemId)].slice(0, 10)
    }));
  };

  const addToSearchHistory = (query: string) => {
    if (query.trim()) {
      setState(prev => ({
        ...prev,
        searchHistory: [query, ...prev.searchHistory.filter(q => q !== query)].slice(0, 10)
      }));
    }
  };

  const setSearchOpen = (isOpen: boolean) => {
    setState(prev => ({ ...prev, isSearchOpen: isOpen }));
  };

  const setSearchQuery = (query: string) => {
    setState(prev => ({ ...prev, searchQuery: query }));
  };

  const setMagnifyingGlassQuery = (query: string) => {
    setState(prev => ({ ...prev, searchQuery: query }));
  };

  const addToMagnifyingGlassHistory = (query: string) => {
    setState(prev => ({ 
      ...prev, 
      searchHistory: [query, ...prev.searchHistory.filter(h => h !== query)].slice(0, 10)
    }));
  };

  const navigateToItem = (item: NavigationItem) => {
    navigate(item.path);
    addToRecent(item.id);
    setSearchOpen(false);
    setSearchQuery('');
  };

  // Getters
  const getMainItems = (): NavigationItem[] => {
    return state.items
      .filter(item => item.category === 'main' && item.isVisible)
      .sort((a, b) => (a.priority || 0) - (b.priority || 0));
  };

  const getConsoleItems = (): NavigationItem[] => {
    return state.consoleItems
      .filter(item => item.isVisible)
      .sort((a, b) => (a.priority || 0) - (b.priority || 0));
  };

  const getAdvancedItems = (): NavigationItem[] => {
    return state.items
      .filter(item => item.category === 'advanced' && item.isVisible)
      .sort((a, b) => (a.priority || 0) - (b.priority || 0));
  };

  const getDemoItems = (): NavigationItem[] => {
    return state.items
      .filter(item => item.category === 'demo' && item.isVisible)
      .sort((a, b) => (a.priority || 0) - (b.priority || 0));
  };

  const getFilteredItems = (query: string): NavigationItem[] => {
    if (!query.trim()) return [];
    
    const allItems = [...state.items, ...state.consoleItems];
    return allItems
      .filter(item => 
        item.label.toLowerCase().includes(query.toLowerCase()) ||
        item.path.toLowerCase().includes(query.toLowerCase())
      )
      .sort((a, b) => {
        // Prioritize main items, then console, then others
        if (a.category === 'main' && b.category !== 'main') return -1;
        if (b.category === 'main' && a.category !== 'main') return 1;
        if (a.category === 'console' && b.category !== 'console') return -1;
        if (b.category === 'console' && a.category !== 'console') return 1;
        return (a.priority || 0) - (b.priority || 0);
      });
  };

  const getVisibleItems = (): NavigationItem[] => {
    return state.items.filter(item => item.isVisible);
  };

  const contextValue: NavigationContextType = {
    ...state,
    toggleExpanded,
    addToFavorites,
    removeFromFavorites,
    addToRecent,
    addToSearchHistory,
    setSearchOpen,
    setSearchQuery,
    setMagnifyingGlassQuery,
    addToMagnifyingGlassHistory,
    navigateToItem,
    getMainItems,
    getConsoleItems,
    getAdvancedItems,
    getDemoItems,
    getFilteredItems,
    getVisibleItems
  };

  return (
    <NavigationContext.Provider value={contextValue}>
      {children}
    </NavigationContext.Provider>
  );
};

export const useNavigation = (): NavigationContextType => {
  const context = useContext(NavigationContext);
  if (context === undefined) {
    throw new Error('useNavigation must be used within a NavigationProvider');
  }
  return context;
};

export default NavigationContext;
