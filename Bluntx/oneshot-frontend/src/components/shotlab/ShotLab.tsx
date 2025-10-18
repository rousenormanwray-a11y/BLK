import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useFeedback } from '../../contexts/FeedbackContext';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard,
  PremiumBadge,
  PremiumLoadingSpinner,
  PremiumModal,
  PremiumProgressBar
} from '../ui';
import { motion } from 'framer-motion';
import { CheckCircle, Clock, Crown, Info, MagnifyingGlass, Medal, Minus, Play, Plus, ShoppingCart, Star, Target, Trophy, ChartBar, ArrowUp } from 'phosphor-react';

interface Drill {
  id: string;
  name: string;
  description: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert' | 'master';
  duration: number; // in minutes
  price: number;
  is_premium: boolean;
  is_purchased: boolean;
  is_completed: boolean;
  max_score: number;
  user_best_score?: number;
  average_score: number;
  completion_rate: number;
  rating: number;
  total_attempts: number;
  image_url?: string;
  video_url?: string;
  instructions: string[];
  objectives: string[];
  tips: string[];
  created_at: string;
  updated_at: string;
}

interface DrillCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  drill_count: number;
  completed_count: number;
}

interface UserProgress {
  total_drills_completed: number;
  total_xp_earned: number;
  current_streak: number;
  longest_streak: number;
  average_score: number;
  improvement_rate: number;
  favorite_category: string;
  achievements_unlocked: number;
  time_spent: number; // in minutes
  rank: number;
  percentile: number;
}

interface DrillResult {
  id: string;
  drill_id: string;
  user_id: string;
  score: number;
  max_score: number;
  time_taken: number; // in seconds
  accuracy: number;
  completed_at: string;
  is_personal_best: boolean;
  rank: number;
  xp_earned: number;
}

const ShotLab: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'drills' | 'progress' | 'leaderboards' | 'categories'>('drills');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'difficulty' | 'rating' | 'price'>('name');
  const [selectedDrill, setSelectedDrill] = useState<Drill | null>(null);
  const [showDrillModal, setShowDrillModal] = useState(false);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [showExecutionModal, setShowExecutionModal] = useState(false);
  const [currentDrillExecution, setCurrentDrillExecution] = useState<Drill | null>(null);
  const [executionScore, setExecutionScore] = useState(0);
  const [executionTime, setExecutionTime] = useState(0);
  const [isExecuting, setIsExecuting] = useState(false);
  
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useFeedback();

  // Fetch drill categories
  const { data: categoriesData, isLoading: categoriesLoading } = useQuery({
    queryKey: ['shotlab-categories'],
    queryFn: () => apiService.getShotLabCategories(),
  });

  // Fetch drills
  const { data: drillsData, isLoading: drillsLoading } = useQuery({
    queryKey: ['shotlab-drills', selectedCategory, selectedDifficulty, searchQuery, sortBy],
    queryFn: () => apiService.getShotLabDrills({
      category: selectedCategory !== 'all' ? selectedCategory : undefined,
      limit: 50,
    }),
  });

  // Fetch user progress
  const { data: progressData, isLoading: progressLoading } = useQuery({
    queryKey: ['shotlab-progress'],
    queryFn: () => apiService.getShotLabProgress(),
  });

  // Purchase drill mutation
  const purchaseDrillMutation = useMutation({
    mutationFn: (drillId: string) => apiService.purchaseShotLabDrill(drillId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shotlab-drills'] });
      queryClient.invalidateQueries({ queryKey: ['shotlab-progress'] });
      showSuccess('Drill purchased successfully!');
      setShowPurchaseModal(false);
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to purchase drill');
    },
  });

  // Submit drill result mutation
  const submitResultMutation = useMutation({
    mutationFn: ({ drillId, score, timeTaken }: { drillId: string; score: number; timeTaken: number }) =>
      apiService.submitShotLabDrill(drillId, { score, time_taken: timeTaken }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shotlab-drills'] });
      queryClient.invalidateQueries({ queryKey: ['shotlab-progress'] });
      showSuccess('Drill completed successfully!');
      setShowExecutionModal(false);
      setCurrentDrillExecution(null);
      setIsExecuting(false);
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to submit drill result');
    },
  });

  const categories: DrillCategory[] = Array.isArray(categoriesData) 
    ? categoriesData 
    : (categoriesData as any)?.data || (categoriesData as any)?.categories || [];
  const drills: Drill[] = Array.isArray(drillsData) 
    ? drillsData 
    : (drillsData as any)?.data || (drillsData as any)?.drills || [];
  const userProgress: UserProgress = (progressData as any)?.data || {
    total_drills_completed: 0,
    total_xp_earned: 0,
    current_streak: 0,
    longest_streak: 0,
    average_score: 0,
    improvement_rate: 0,
    favorite_category: '',
    achievements_unlocked: 0,
    time_spent: 0,
    rank: 0,
    percentile: 0,
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'text-green-500 bg-green-500/10';
      case 'intermediate': return 'text-blue-500 bg-blue-500/10';
      case 'advanced': return 'text-yellow-500 bg-yellow-500/10';
      case 'expert': return 'text-orange-500 bg-orange-500/10';
      case 'master': return 'text-red-500 bg-red-500/10';
      default: return 'text-gray-500 bg-gray-500/10';
    }
  };

  const getDifficultyIcon = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return <Target className="w-4 h-4" />;
      case 'intermediate': return <Star className="w-4 h-4" />;
      case 'advanced': return <Trophy className="w-4 h-4" />;
      case 'expert': return <Crown className="w-4 h-4" />;
      case 'master': return <Medal className="w-4 h-4" />;
      default: return <Target className="w-4 h-4" />;
    }
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}m`;
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const startDrillExecution = (drill: Drill) => {
    setCurrentDrillExecution(drill);
    setExecutionScore(0);
    setExecutionTime(0);
    setShowExecutionModal(true);
    setIsExecuting(true);
  };

  const stopDrillExecution = () => {
    if (currentDrillExecution) {
      submitResultMutation.mutate({
        drillId: currentDrillExecution.id,
        score: executionScore,
        timeTaken: executionTime,
      });
    }
  };

  const renderDrills = () => {
    if (drillsLoading) {
      return (
        <div className="flex justify-center py-12">
          <PremiumLoadingSpinner />
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {/* Filters */}
        <GlassCard className="p-6">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex items-center gap-2">
              <MagnifyingGlass className="w-5 h-5 text-oneshot-text-muted" />
              <input
                type="text"
                placeholder="Search drills..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
              />
            </div>
            
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
            >
              <option value="all">All Categories</option>
              {categories && Array.isArray(categories) && categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
            >
              <option value="all">All Difficulties</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
              <option value="expert">Expert</option>
              <option value="master">Master</option>
            </select>
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
            >
              <option value="name">Sort by Name</option>
              <option value="difficulty">Sort by Difficulty</option>
              <option value="rating">Sort by Rating</option>
              <option value="price">Sort by Price</option>
            </select>
          </div>
        </GlassCard>

        {/* Drills Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {drills && Array.isArray(drills) && drills.map((drill) => (
            <motion.div
              key={drill.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <PremiumCard className="p-6 h-full flex flex-col">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-oneshot-text mb-2">{drill.name}</h3>
                    <p className="text-sm text-oneshot-text-muted mb-3">{drill.description}</p>
                  </div>
                  {drill.is_premium && (
                    <PremiumBadge className="bg-yellow-500/10 text-yellow-500">
                      <Crown className="w-3 h-3 mr-1" />
                      Premium
                    </PremiumBadge>
                  )}
                </div>

                <div className="flex items-center gap-2 mb-4">
                  <PremiumBadge className={getDifficultyColor(drill.difficulty)}>
                    {getDifficultyIcon(drill.difficulty)}
                    <span className="ml-1 capitalize">{drill.difficulty}</span>
                  </PremiumBadge>
                  <div className="flex items-center gap-1 text-sm text-oneshot-text-muted">
                    <Clock className="w-4 h-4" />
                    <span>{formatDuration(drill.duration)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                  <div className="text-center">
                    <div className="font-bold text-oneshot-text">{drill.rating.toFixed(1)}</div>
                    <div className="text-oneshot-text-muted">Rating</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-oneshot-text">{drill.completion_rate}%</div>
                    <div className="text-oneshot-text-muted">Completion</div>
                  </div>
                </div>

                {drill.user_best_score && (
                  <div className="mb-4 p-3 bg-green-500/10 rounded-lg">
                    <div className="text-sm text-green-500 font-medium">Personal Best</div>
                    <div className="text-lg font-bold text-oneshot-text">
                      {drill.user_best_score}/{drill.max_score}
                    </div>
                  </div>
                )}

                <div className="mt-auto">
                  {drill.is_purchased || !drill.is_premium ? (
                    <AnimatedButton
                      onClick={() => startDrillExecution(drill)}
                      className="w-full"
                    >
                      <Play className="w-4 h-4 mr-2" />
                      {drill.is_completed ? 'Retry' : 'Start Drill'}
                    </AnimatedButton>
                  ) : (
                    <AnimatedButton
                      onClick={() => {
                        setSelectedDrill(drill);
                        setShowPurchaseModal(true);
                      }}
                      className="w-full"
                    >
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      Purchase - ₦{drill.price.toLocaleString()}
                    </AnimatedButton>
                  )}
                </div>
              </PremiumCard>
            </motion.div>
          ))}
        </div>
      </div>
    );
  };

  const renderProgress = () => {
    if (progressLoading) {
      return (
        <div className="flex justify-center py-12">
          <PremiumLoadingSpinner />
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {/* Progress Overview */}
        <GlassCard className="p-6">
          <h3 className="text-xl font-bold text-oneshot-text mb-6">Your Progress</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-oneshot-text mb-2">
                {userProgress.total_drills_completed || 0}
              </div>
              <div className="text-sm text-oneshot-text-muted">Drills Completed</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-oneshot-text mb-2">
                {(userProgress.total_xp_earned || 0).toLocaleString()}
              </div>
              <div className="text-sm text-oneshot-text-muted">XP Earned</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-oneshot-text mb-2">
                {userProgress.current_streak || 0}
              </div>
              <div className="text-sm text-oneshot-text-muted">Current Streak</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-oneshot-text mb-2">
                {userProgress.rank || 0}
              </div>
              <div className="text-sm text-oneshot-text-muted">Global Rank</div>
            </div>
          </div>
        </GlassCard>

        {/* Detailed Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GlassCard className="p-6">
            <h4 className="text-lg font-semibold text-oneshot-text mb-4">Performance</h4>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-oneshot-text-muted">Average Score</span>
                  <span className="text-oneshot-text">{(userProgress.average_score || 0).toFixed(1)}</span>
                </div>
                <PremiumProgressBar 
                  progress={((userProgress.average_score || 0) / 100) * 100} 
                  className="h-2"
                />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-oneshot-text-muted">Improvement Rate</span>
                  <span className="text-oneshot-text">+{(userProgress.improvement_rate || 0).toFixed(1)}%</span>
                </div>
                <PremiumProgressBar 
                  progress={Math.min(userProgress.improvement_rate || 0, 100)} 
                  className="h-2"
                />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-oneshot-text-muted">Time Spent</span>
                  <span className="text-oneshot-text">{formatDuration(userProgress.time_spent || 0)}</span>
                </div>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <h4 className="text-lg font-semibold text-oneshot-text mb-4">Achievements</h4>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-oneshot-text-muted">Achievements Unlocked</span>
                <span className="text-oneshot-text font-bold">{userProgress.achievements_unlocked || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-oneshot-text-muted">Longest Streak</span>
                <span className="text-oneshot-text font-bold">{userProgress.longest_streak || 0} days</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-oneshot-text-muted">Global Percentile</span>
                <span className="text-oneshot-text font-bold">Top {userProgress.percentile || 0}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-oneshot-text-muted">Favorite Category</span>
                <span className="text-oneshot-text font-bold">{userProgress.favorite_category || 'None'}</span>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    );
  };

  const renderCategories = () => {
    if (categoriesLoading) {
      return (
        <div className="flex justify-center py-12">
          <PremiumLoadingSpinner />
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories && Array.isArray(categories) && categories.map((category) => (
          <motion.div
            key={category.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <PremiumCard className="p-6 h-full">
              <div className="text-center mb-4">
                <div className="w-16 h-16 bg-oneshot-primary rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-3">
                  {category.icon}
                </div>
                <h3 className="text-xl font-bold text-oneshot-text mb-2">{category.name}</h3>
                <p className="text-sm text-oneshot-text-muted">{category.description}</p>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-oneshot-text-muted">Total Drills</span>
                  <span className="text-oneshot-text font-bold">{category.drill_count}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-oneshot-text-muted">Completed</span>
                  <span className="text-oneshot-text font-bold">{category.completed_count}</span>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-oneshot-text-muted">Progress</span>
                    <span className="text-oneshot-text">
                      {Math.round((category.completed_count / category.drill_count) * 100)}%
                    </span>
                  </div>
                  <PremiumProgressBar 
                    progress={(category.completed_count / category.drill_count) * 100} 
                    className="h-2"
                  />
                </div>
              </div>

              <AnimatedButton
                onClick={() => {
                  setSelectedCategory(category.id);
                  setActiveTab('drills');
                }}
                className="w-full"
              >
                View Drills
              </AnimatedButton>
            </PremiumCard>
          </motion.div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-oneshot-bg">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-oneshot-text mb-2">ShotLab</h1>
          <p className="text-oneshot-text-muted">
            Master your pool skills with professional drills and training
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-8 bg-oneshot-card p-1 rounded-lg w-fit mx-auto">
          {[
            { key: 'drills', label: 'Drills', icon: Target },
            { key: 'categories', label: 'Categories', icon: Trophy },
            { key: 'progress', label: 'Progress', icon: ChartBar },
            { key: 'leaderboards', label: 'Leaderboards', icon: ArrowUp },
          ].map(({ key, label, icon: IconComponent }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
                activeTab === key
                  ? 'bg-oneshot-primary text-white'
                  : 'text-oneshot-text hover:bg-oneshot-hover'
              }`}
            >
              <IconComponent className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        {activeTab === 'drills' && renderDrills()}
        {activeTab === 'categories' && renderCategories()}
        {activeTab === 'progress' && renderProgress()}
        {activeTab === 'leaderboards' && (
          <div className="text-center py-12">
            <Trophy className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-oneshot-text mb-2">Leaderboards</h3>
            <p className="text-oneshot-text-muted">
              Global leaderboards will be available soon
            </p>
          </div>
        )}

        {/* Drill Detail Modal */}
        {showDrillModal && selectedDrill && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <GlassCard className="p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-oneshot-text mb-2">{selectedDrill.name}</h3>
                  <p className="text-oneshot-text-muted mb-4">{selectedDrill.description}</p>
                  <div className="flex items-center justify-center gap-2">
                    <PremiumBadge className={getDifficultyColor(selectedDrill.difficulty)}>
                      {getDifficultyIcon(selectedDrill.difficulty)}
                      <span className="ml-1 capitalize">{selectedDrill.difficulty}</span>
                    </PremiumBadge>
                    <PremiumBadge className="bg-blue-500/10 text-blue-500">
                      <Clock className="w-3 h-3 mr-1" />
                      {formatDuration(selectedDrill.duration)}
                    </PremiumBadge>
                  </div>
                </div>

                <div className="space-y-6">
                  {/* Instructions */}
                  <div>
                    <h4 className="text-lg font-semibold text-oneshot-text mb-3">Instructions</h4>
                    <ol className="space-y-2">
                      {selectedDrill.instructions.map((instruction, index) => (
                        <li key={index} className="flex items-start gap-2 text-sm text-oneshot-text">
                          <span className="w-6 h-6 bg-oneshot-primary rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                            {index + 1}
                          </span>
                          <span>{instruction}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Objectives */}
                  <div>
                    <h4 className="text-lg font-semibold text-oneshot-text mb-3">Objectives</h4>
                    <ul className="space-y-2">
                      {selectedDrill.objectives.map((objective, index) => (
                        <li key={index} className="flex items-start gap-2 text-sm text-oneshot-text">
                          <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                          <span>{objective}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Tips */}
                  <div>
                    <h4 className="text-lg font-semibold text-oneshot-text mb-3">Tips</h4>
                    <ul className="space-y-2">
                      {selectedDrill.tips.map((tip, index) => (
                        <li key={index} className="flex items-start gap-2 text-sm text-oneshot-text">
                          <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <AnimatedButton
                    onClick={() => setShowDrillModal(false)}
                    variant="secondary"
                    className="flex-1"
                  >
                    Close
                  </AnimatedButton>
                  {selectedDrill.is_purchased || !selectedDrill.is_premium ? (
                    <AnimatedButton
                      onClick={() => {
                        setShowDrillModal(false);
                        startDrillExecution(selectedDrill);
                      }}
                      className="flex-1"
                    >
                      <Play className="w-4 h-4 mr-2" />
                      Start Drill
                    </AnimatedButton>
                  ) : (
                    <AnimatedButton
                      onClick={() => {
                        setShowDrillModal(false);
                        setShowPurchaseModal(true);
                      }}
                      className="flex-1"
                    >
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      Purchase - ₦{selectedDrill.price.toLocaleString()}
                    </AnimatedButton>
                  )}
                </div>
              </GlassCard>
            </motion.div>
          </div>
        )}

        {/* Purchase Modal */}
        {showPurchaseModal && selectedDrill && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <GlassCard className="p-8 w-full max-w-md">
                <div className="text-center mb-6">
                  <Crown className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-oneshot-text mb-2">Purchase Drill</h3>
                  <p className="text-oneshot-text-muted">
                    Unlock "{selectedDrill.name}" and start improving your skills
                  </p>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="p-4 bg-oneshot-card rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="text-oneshot-text">Drill Price</span>
                      <span className="text-lg font-bold text-oneshot-text">
                        ₦{selectedDrill.price.toLocaleString()}
                      </span>
                    </div>
                  </div>
                  
                  <div className="text-sm text-oneshot-text-muted">
                    <p>• Lifetime access to this drill</p>
                    <p>• Progress tracking and analytics</p>
                    <p>• Leaderboard participation</p>
                    <p>• XP rewards and achievements</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <AnimatedButton
                    onClick={() => setShowPurchaseModal(false)}
                    variant="secondary"
                    className="flex-1"
                  >
                    Cancel
                  </AnimatedButton>
                  <AnimatedButton
                    onClick={() => purchaseDrillMutation.mutate(selectedDrill.id)}
                    disabled={purchaseDrillMutation.isPending}
                    className="flex-1"
                  >
                    {purchaseDrillMutation.isPending ? 'Processing...' : 'Purchase'}
                  </AnimatedButton>
                </div>
              </GlassCard>
            </motion.div>
          </div>
        )}

        {/* Drill Execution Modal */}
        {showExecutionModal && currentDrillExecution && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <GlassCard className="p-8 w-full max-w-2xl">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-oneshot-text mb-2">
                    {currentDrillExecution.name}
                  </h3>
                  <p className="text-oneshot-text-muted">Complete the drill to earn XP and improve your rank</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div className="text-center p-4 bg-oneshot-card rounded-lg">
                    <div className="text-2xl font-bold text-oneshot-text mb-1">
                      {executionScore}
                    </div>
                    <div className="text-sm text-oneshot-text-muted">Current Score</div>
                  </div>
                  <div className="text-center p-4 bg-oneshot-card rounded-lg">
                    <div className="text-2xl font-bold text-oneshot-text mb-1">
                      {formatTime(executionTime)}
                    </div>
                    <div className="text-sm text-oneshot-text-muted">Time Elapsed</div>
                  </div>
                  <div className="text-center p-4 bg-oneshot-card rounded-lg">
                    <div className="text-2xl font-bold text-oneshot-text mb-1">
                      {currentDrillExecution.max_score}
                    </div>
                    <div className="text-sm text-oneshot-text-muted">Max Score</div>
                  </div>
                </div>

                <div className="text-center mb-6">
                  <div className="text-lg text-oneshot-text-muted mb-4">
                    Follow the drill instructions and track your progress
                  </div>
                  <div className="flex justify-center gap-4">
                    <AnimatedButton
                      onClick={() => setExecutionScore(prev => Math.min(prev + 10, currentDrillExecution.max_score))}
                      className="flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add Score
                    </AnimatedButton>
                    <AnimatedButton
                      onClick={() => setExecutionScore(prev => Math.max(prev - 10, 0))}
                      variant="secondary"
                      className="flex items-center gap-2"
                    >
                      <Minus className="w-4 h-4" />
                      Remove Score
                    </AnimatedButton>
                  </div>
                </div>

                <div className="flex gap-3">
                  <AnimatedButton
                    onClick={() => {
                      setShowExecutionModal(false);
                      setCurrentDrillExecution(null);
                      setIsExecuting(false);
                    }}
                    variant="secondary"
                    className="flex-1"
                  >
                    Cancel
                  </AnimatedButton>
                  <AnimatedButton
                    onClick={stopDrillExecution}
                    disabled={submitResultMutation.isPending}
                    className="flex-1"
                  >
                    {submitResultMutation.isPending ? 'Submitting...' : 'Complete Drill'}
                  </AnimatedButton>
                </div>
              </GlassCard>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShotLab;