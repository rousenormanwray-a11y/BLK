import React, { useState } from 'react';
import { useAchievements } from '../../contexts/AchievementContext';
import { PoolIcons } from '../icons/PoolIcons';

const AchievementDashboard: React.FC = () => {
  const {
    achievements,
    userAchievements,
    unlockedAchievements,
    lockedAchievements,
    badges,
    userBadges,
    totalPoints,
    achievementCount,
    badgeCount,
    isLoading,
    error
  } = useAchievements();

  const [activeTab, setActiveTab] = useState<'achievements' | 'badges' | 'progress'>('achievements');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'bg-gray-100 text-gray-800 border-gray-300';
      case 'rare': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'epic': return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'legendary': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'tournament': return '🏆';
      case 'crew': return '👥';
      case 'match': return '🎯';
      case 'social': return '💬';
      case 'milestone': return '📈';
      case 'special': return '⭐';
      default: return '🏅';
    }
  };

  const getBadgeColor = (color: string) => {
    switch (color) {
      case 'gold': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'silver': return 'bg-gray-100 text-gray-800 border-gray-300';
      case 'bronze': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'blue': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'green': return 'bg-green-100 text-green-800 border-green-300';
      case 'purple': return 'bg-purple-100 text-purple-800 border-purple-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const categories = ['all', 'tournament', 'crew', 'match', 'social', 'milestone', 'special'];
  const filteredAchievements = selectedCategory === 'all' 
    ? achievements 
    : achievements.filter(a => a.category === selectedCategory);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <PoolIcons.Exclamation className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">Error loading achievements</h3>
        <p className="mt-1 text-sm text-gray-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">🏆 Achievements & Badges</h2>
            <p className="text-gray-600">Track your progress and unlock rewards</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{totalPoints}</div>
              <div className="text-sm text-gray-600">Total Points</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{achievementCount}</div>
              <div className="text-sm text-gray-600">Achievements</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{badgeCount}</div>
              <div className="text-sm text-gray-600">Badges</div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(achievementCount / achievements.length) * 100}%` }}
          ></div>
        </div>
        <p className="text-sm text-gray-600 mt-2">
          {achievementCount} of {achievements.length} achievements unlocked
        </p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { key: 'achievements', label: 'Achievements', icon: '🏆' },
            { key: 'badges', label: 'Badges', icon: '🏅' },
            { key: 'progress', label: 'Progress', icon: '📈' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.key
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Achievements Tab */}
      {activeTab === 'achievements' && (
        <div className="space-y-6">
          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  selectedCategory === category
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {category === 'all' ? 'All' : getCategoryIcon(category)} {category.charAt(0).toUpperCase() + category.slice(1)}
              </button>
            ))}
          </div>

          {/* Achievements Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAchievements.map((achievement) => {
              const userAchievement = userAchievements.find(ua => ua.achievement_id === achievement.id);
              const isUnlocked = userAchievement?.achievement.is_unlocked || false;
              
              return (
                <div
                  key={achievement.id}
                  className={`bg-white rounded-lg shadow p-6 border-2 ${
                    isUnlocked ? 'border-green-300 bg-green-50' : 'border-gray-200'
                  }`}
                >
                  <div className="flex items-start space-x-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl ${
                      isUnlocked ? 'bg-green-100' : 'bg-gray-100'
                    }`}>
                      {isUnlocked ? '✅' : achievement.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-2">
                        <h3 className="font-semibold text-gray-900 truncate">
                          {achievement.name}
                        </h3>
                        <span className={`px-2 py-1 text-xs rounded-full border ${getRarityColor(achievement.rarity)}`}>
                          {achievement.rarity}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">
                        {achievement.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-gray-500">
                            {getCategoryIcon(achievement.category)} {achievement.category}
                          </span>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-semibold text-blue-600">
                            {achievement.points} pts
                          </div>
                          {isUnlocked && userAchievement && (
                            <div className="text-xs text-gray-500">
                              {formatDate(userAchievement.unlocked_at)}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Badges Tab */}
      {activeTab === 'badges' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {badges.map((badge) => (
              <div
                key={badge.id}
                className={`bg-white rounded-lg shadow p-6 border-2 ${
                  badge.is_earned ? 'border-yellow-300 bg-yellow-50' : 'border-gray-200'
                }`}
              >
                <div className="text-center">
                  <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center text-3xl mb-4 ${
                    badge.is_earned ? 'bg-yellow-100' : 'bg-gray-100'
                  }`}>
                    {badge.is_earned ? '🏅' : badge.icon}
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">
                    {badge.name}
                  </h3>
                  <p className="text-sm text-gray-600 mb-3">
                    {badge.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-1 text-xs rounded-full border ${getBadgeColor(badge.color)}`}>
                      {badge.category}
                    </span>
                    {badge.is_earned && badge.earned_at && (
                      <span className="text-xs text-gray-500">
                        {formatDate(badge.earned_at)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Progress Tab */}
      {activeTab === 'progress' && (
        <div className="space-y-6">
          {/* Recent Achievements */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Recent Achievements</h3>
            <div className="space-y-4">
              {unlockedAchievements.slice(0, 5).map((userAchievement) => (
                <div key={userAchievement.id} className="flex items-center space-x-4 p-4 bg-green-50 rounded-lg">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="text-xl">✅</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">
                      {userAchievement.achievement.name}
                    </h4>
                    <p className="text-sm text-gray-600">
                      {userAchievement.achievement.description}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-green-600">
                      +{userAchievement.achievement.points} pts
                    </div>
                    <div className="text-xs text-gray-500">
                      {formatDate(userAchievement.unlocked_at)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Achievement Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">By Category</h3>
              <div className="space-y-3">
                {categories.slice(1).map((category) => {
                  const categoryAchievements = achievements.filter(a => a.category === category);
                  const unlockedCategory = unlockedAchievements.filter(ua => ua.achievement.category === category);
                  const percentage = categoryAchievements.length > 0 
                    ? (unlockedCategory.length / categoryAchievements.length) * 100 
                    : 0;
                  
                  return (
                    <div key={category} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span>{getCategoryIcon(category)}</span>
                        <span className="text-sm font-medium capitalize">{category}</span>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-semibold">
                          {unlockedCategory.length}/{categoryAchievements.length}
                        </div>
                        <div className="w-20 bg-gray-200 rounded-full h-1">
                          <div 
                            className="bg-blue-600 h-1 rounded-full"
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">By Rarity</h3>
              <div className="space-y-3">
                {['common', 'rare', 'epic', 'legendary'].map((rarity) => {
                  const rarityAchievements = achievements.filter(a => a.rarity === rarity);
                  const unlockedRarity = unlockedAchievements.filter(ua => ua.achievement.rarity === rarity);
                  const percentage = rarityAchievements.length > 0 
                    ? (unlockedRarity.length / rarityAchievements.length) * 100 
                    : 0;
                  
                  return (
                    <div key={rarity} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 text-xs rounded-full border ${getRarityColor(rarity)}`}>
                          {rarity}
                        </span>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-semibold">
                          {unlockedRarity.length}/{rarityAchievements.length}
                        </div>
                        <div className="w-20 bg-gray-200 rounded-full h-1">
                          <div 
                            className="bg-blue-600 h-1 rounded-full"
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Quick Stats</h3>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Points</span>
                  <span className="font-semibold">{totalPoints}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Achievements</span>
                  <span className="font-semibold">{achievementCount}/{achievements.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Badges</span>
                  <span className="font-semibold">{badgeCount}/{badges.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Completion</span>
                  <span className="font-semibold">
                    {achievements.length > 0 ? Math.round((achievementCount / achievements.length) * 100) : 0}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AchievementDashboard;
