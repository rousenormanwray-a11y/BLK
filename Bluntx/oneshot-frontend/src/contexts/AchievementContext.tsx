import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiService } from '../services/api';

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'tournament' | 'crew' | 'match' | 'social' | 'milestone' | 'special';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  points: number;
  requirements: {
    type: string;
    value: number;
    description: string;
  }[];
  unlocked_at?: string;
  progress?: number;
  is_unlocked: boolean;
  created_at: string;
}

export interface UserAchievement {
  id: string;
  user_id: string;
  achievement_id: string;
  unlocked_at: string;
  progress: number;
  achievement: Achievement;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  category: 'skill' | 'participation' | 'leadership' | 'social' | 'special';
  requirements: {
    type: string;
    value: number;
    description: string;
  }[];
  earned_at?: string;
  is_earned: boolean;
  created_at: string;
}

interface AchievementContextType {
  // Achievements
  achievements: Achievement[];
  userAchievements: UserAchievement[];
  unlockedAchievements: UserAchievement[];
  lockedAchievements: Achievement[];
  
  // Badges
  badges: Badge[];
  userBadges: Badge[];
  
  // Actions
  unlockAchievement: (achievementId: string) => void;
  earnBadge: (badgeId: string) => void;
  checkProgress: (achievementId: string) => Promise<number>;
  
  // Statistics
  totalPoints: number;
  achievementCount: number;
  badgeCount: number;
  
  // Loading states
  isLoading: boolean;
  error: string | null;
}

const AchievementContext = createContext<AchievementContextType | undefined>(undefined);

interface AchievementProviderProps {
  children: ReactNode;
}

export const AchievementProvider: React.FC<AchievementProviderProps> = ({ children }) => {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [userAchievements, setUserAchievements] = useState<UserAchievement[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Calculate derived data
  const unlockedAchievements = userAchievements.filter(ua => ua.achievement.is_unlocked);
  const lockedAchievements = achievements.filter(a => !userAchievements.some(ua => ua.achievement_id === a.id && ua.achievement.is_unlocked));
  const userBadges = badges.filter(b => b.is_earned);
  
  const totalPoints = unlockedAchievements.reduce((sum, ua) => sum + ua.achievement.points, 0);
  const achievementCount = unlockedAchievements.length;
  const badgeCount = userBadges.length;

  // Load achievements and badges
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const [achievementsResponse, userAchievementsResponse, badgesResponse] = await Promise.all([
          apiService.getAchievements(),
          apiService.getUserAchievements(),
          apiService.getBadges()
        ]);

        if (achievementsResponse.success && achievementsResponse.data) {
          setAchievements(achievementsResponse.data);
        }

        if (userAchievementsResponse.success && userAchievementsResponse.data) {
          setUserAchievements(userAchievementsResponse.data);
        }

        if (badgesResponse.success && badgesResponse.data) {
          setBadges(badgesResponse.data);
        }
      } catch (err) {
        console.error('Failed to load achievements and badges:', err);
        setError('Failed to load achievements and badges');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  // Simulate achievement unlocking
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() < 0.05) { // 5% chance every 10 seconds
        const randomAchievement = achievements.find(a => !userAchievements.some(ua => ua.achievement_id === a.id && ua.achievement.is_unlocked));
        if (randomAchievement) {
          unlockAchievement(randomAchievement.id);
        }
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [achievements, userAchievements]);

  const unlockAchievement = async (achievementId: string) => {
    const achievement = achievements.find(a => a.id === achievementId);
    if (!achievement) return;

    const newUserAchievement: UserAchievement = {
      id: `user_achievement_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      user_id: 'current_user',
      achievement_id: achievementId,
      unlocked_at: new Date().toISOString(),
      progress: 100,
      achievement: { ...achievement, is_unlocked: true, unlocked_at: new Date().toISOString() }
    };

    setUserAchievements(prev => [...prev, newUserAchievement]);

    try {
      await apiService.unlockAchievement(achievementId);
    } catch (error) {
      console.error('Failed to unlock achievement:', error);
    }
  };

  const earnBadge = async (badgeId: string) => {
    setBadges(prev =>
      prev.map(badge =>
        badge.id === badgeId
          ? { ...badge, is_earned: true, earned_at: new Date().toISOString() }
          : badge
      )
    );

    try {
      await apiService.earnBadge(badgeId);
    } catch (error) {
      console.error('Failed to earn badge:', error);
    }
  };

  const checkProgress = async (achievementId: string): Promise<number> => {
    try {
      const response = await apiService.getAchievementProgress(achievementId);
      return response.success ? response.data?.progress || 0 : 0;
    } catch (error) {
      console.error('Failed to check achievement progress:', error);
      return 0;
    }
  };

  const value: AchievementContextType = {
    achievements,
    userAchievements,
    unlockedAchievements,
    lockedAchievements,
    badges,
    userBadges,
    unlockAchievement,
    earnBadge,
    checkProgress,
    totalPoints,
    achievementCount,
    badgeCount,
    isLoading,
    error,
  };

  return (
    <AchievementContext.Provider value={value}>
      {children}
    </AchievementContext.Provider>
  );
};

export const useAchievements = () => {
  const context = useContext(AchievementContext);
  if (context === undefined) {
    throw new Error('useAchievements must be used within an AchievementProvider');
  }
  return context;
};
