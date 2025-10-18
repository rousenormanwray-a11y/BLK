import React, { createContext, useContext, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  XCircle, 
  Star, 
  PaperPlane, 
  Bug, 
  Rocket, 
  Lightbulb, 
  Heart, 
  ChatCircle, 
  ThumbsUp, 
  Calendar, 
  ChatText 
} from 'phosphor-react';
import { GlassCard, AnimatedButton } from './index';

interface FeedbackItem {
  id: string;
  type: 'bug' | 'feature' | 'improvement' | 'praise' | 'question';
  category: 'icon' | 'animation' | 'theme' | 'performance' | 'accessibility' | 'cultural' | 'general';
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'in-progress' | 'review' | 'completed' | 'rejected';
  rating?: number;
  tags: string[];
  userId?: string;
  userEmail?: string;
  createdAt: number;
  updatedAt: number;
  votes: number;
  comments: FeedbackComment[];
  attachments?: string[];
  metadata?: {
    userAgent?: string;
    device?: string;
    page?: string;
    component?: string;
  };
}

interface FeedbackComment {
  id: string;
  userId: string;
  userName: string;
  content: string;
  createdAt: number;
  isAdmin?: boolean;
}

interface FeedbackContextType {
  feedback: FeedbackItem[];
  isSubmitting: boolean;
  submitFeedback: (feedback: Omit<FeedbackItem, 'id' | 'createdAt' | 'updatedAt' | 'votes' | 'comments'>) => Promise<boolean>;
  voteFeedback: (feedbackId: string, vote: 'up' | 'down') => void;
  addComment: (feedbackId: string, comment: Omit<FeedbackComment, 'id' | 'createdAt'>) => void;
  updateFeedbackStatus: (feedbackId: string, status: FeedbackItem['status']) => void;
  getFeedbackStats: () => any;
  getFeedbackByCategory: (category: string) => FeedbackItem[];
  getFeedbackByStatus: (status: string) => FeedbackItem[];
}

const FeedbackContext = createContext<FeedbackContextType | undefined>(undefined);

export const FeedbackProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitFeedback = useCallback(async (newFeedback: Omit<FeedbackItem, 'id' | 'createdAt' | 'updatedAt' | 'votes' | 'comments'>) => {
    setIsSubmitting(true);
    
    try {
      const feedbackItem: FeedbackItem = {
        ...newFeedback,
        id: `feedback-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        votes: 0,
        comments: []
      };

      setFeedback(prev => [feedbackItem, ...prev]);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log('Feedback submitted:', feedbackItem);
      return true;
    } catch (error) {
      console.error('Failed to submit feedback:', error);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const voteFeedback = useCallback((feedbackId: string, vote: 'up' | 'down') => {
    setFeedback(prev => prev.map(item => 
      item.id === feedbackId 
        ? { ...item, votes: item.votes + (vote === 'up' ? 1 : -1) }
        : item
    ));
  }, []);

  const addComment = useCallback((feedbackId: string, comment: Omit<FeedbackComment, 'id' | 'createdAt'>) => {
    const newComment: FeedbackComment = {
      ...comment,
      id: `comment-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: Date.now()
    };

    setFeedback(prev => prev.map(item => 
      item.id === feedbackId 
        ? { ...item, comments: [...item.comments, newComment], updatedAt: Date.now() }
        : item
    ));
  }, []);

  const updateFeedbackStatus = useCallback((feedbackId: string, status: FeedbackItem['status']) => {
    setFeedback(prev => prev.map(item => 
      item.id === feedbackId 
        ? { ...item, status, updatedAt: Date.now() }
        : item
    ));
  }, []);

  const getFeedbackStats = useCallback(() => {
    const total = feedback.length;
    const byType = feedback.reduce((acc, item) => {
      acc[item.type] = (acc[item.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const byStatus = feedback.reduce((acc, item) => {
      acc[item.status] = (acc[item.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const byCategory = feedback.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const averageRating = feedback
      .filter(item => item.rating)
      .reduce((sum, item) => sum + (item.rating || 0), 0) / feedback.filter(item => item.rating).length || 0;

    return {
      total,
      byType,
      byStatus,
      byCategory,
      averageRating,
      totalVotes: feedback.reduce((sum, item) => sum + item.votes, 0),
      totalComments: feedback.reduce((sum, item) => sum + item.comments.length, 0)
    };
  }, [feedback]);

  const getFeedbackByCategory = useCallback((category: string) => {
    return feedback.filter(item => item.category === category);
  }, [feedback]);

  const getFeedbackByStatus = useCallback((status: string) => {
    return feedback.filter(item => item.status === status);
  }, [feedback]);

  return (
    <FeedbackContext.Provider value={{
      feedback,
      isSubmitting,
      submitFeedback,
      voteFeedback,
      addComment,
      updateFeedbackStatus,
      getFeedbackStats,
      getFeedbackByCategory,
      getFeedbackByStatus
    }}>
      {children}
    </FeedbackContext.Provider>
  );
};

export const useFeedback = () => {
  const context = useContext(FeedbackContext);
  if (!context) {
    throw new Error('useFeedback must be used within a FeedbackProvider');
  }
  return context;
};

// Feedback Form Component
interface FeedbackFormProps {
  onClose?: () => void;
  initialCategory?: string;
  initialType?: string;
}

export const FeedbackForm: React.FC<FeedbackFormProps> = ({ onClose, initialCategory, initialType }) => {
  const { submitFeedback, isSubmitting } = useFeedback();
  const [formData, setFormData] = useState({
    type: initialType || 'improvement',
    category: initialCategory || 'general',
    title: '',
    description: '',
    priority: 'medium' as const,
    rating: 0,
    tags: [] as string[],
    userEmail: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const success = await submitFeedback({
      ...formData,
      status: 'open' as any,
      metadata: {
        userAgent: navigator.userAgent,
        device: /Mobile|Android|iPhone|iPad/.test(navigator.userAgent) ? 'mobile' : 'desktop',
        page: window.location.pathname
      }
    } as any);

    if (success) {
      setFormData({
        type: 'improvement',
        category: 'general',
        title: '',
        description: '',
        priority: 'medium',
        rating: 0,
        tags: [],
        userEmail: ''
      });
      onClose?.();
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'bug': return <Bug size={20} className="text-red-400" />;
      case 'feature': return <Rocket size={20} className="text-blue-400" />;
      case 'improvement': return <Lightbulb size={20} className="text-yellow-400" />;
      case 'praise': return <Heart size={20} className="text-pink-400" />;
      case 'question': return <ChatCircle size={20} className="text-green-400" />;
      default: return <ChatCircle size={20} className="text-gray-400" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'text-red-400';
      case 'high': return 'text-orange-400';
      case 'medium': return 'text-yellow-400';
      case 'low': return 'text-green-400';
      default: return 'text-gray-400';
    }
  };

  return (
    <GlassCard className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold font-display flex items-center gap-2">
          <ChatCircle size={24} className="text-oneshot-primary" />
          Submit Feedback
        </h3>
        {onClose && (
          <button
            onClick={onClose}
            className="text-oneshot-text-muted hover:text-oneshot-text transition-colors"
          >
            <XCircle size={24} />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Feedback Type */}
        <div>
          <label className="block text-sm font-medium text-oneshot-text mb-2">
            Feedback Type
          </label>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            {['bug', 'feature', 'improvement', 'praise', 'question'].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, type }))}
                className={`flex items-center gap-2 p-3 rounded-lg border transition-all ${
                  formData.type === type
                    ? 'border-oneshot-primary bg-oneshot-primary/10 text-oneshot-primary'
                    : 'border-oneshot-border-light hover:border-oneshot-primary/50 text-oneshot-text-muted'
                }`}
              >
                {getTypeIcon(type)}
                <span className="text-sm capitalize">{type}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-oneshot-text mb-2">
            Category
          </label>
          <select
            value={formData.category}
            onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
            className="w-full p-3 bg-oneshot-card border border-oneshot-border-light rounded-lg text-oneshot-text focus:border-oneshot-primary focus:ring-2 focus:ring-oneshot-primary/20"
          >
            <option value="icon">Icons</option>
            <option value="animation">Animations</option>
            <option value="theme">Themes</option>
            <option value="performance">Performance</option>
            <option value="accessibility">Accessibility</option>
            <option value="cultural">Cultural Elements</option>
            <option value="general">General</option>
          </select>
        </div>

        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-oneshot-text mb-2">
            Title
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            placeholder="Brief description of your feedback"
            className="w-full p-3 bg-oneshot-card border border-oneshot-border-light rounded-lg text-oneshot-text focus:border-oneshot-primary focus:ring-2 focus:ring-oneshot-primary/20"
            required
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-oneshot-text mb-2">
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            placeholder="Detailed description of your feedback, suggestions, or issues"
            rows={4}
            className="w-full p-3 bg-oneshot-card border border-oneshot-border-light rounded-lg text-oneshot-text focus:border-oneshot-primary focus:ring-2 focus:ring-oneshot-primary/20"
            required
          />
        </div>

        {/* Priority */}
        <div>
          <label className="block text-sm font-medium text-oneshot-text mb-2">
            Priority
          </label>
          <div className="grid grid-cols-4 gap-2">
            {['low', 'medium', 'high', 'critical'].map((priority) => (
              <button
                key={priority}
                type="button"
                onClick={() => setFormData((prev: any) => ({ ...prev, priority: priority as any }))}
                className={`p-2 rounded-lg border transition-all ${
                  formData.priority === priority
                    ? 'border-oneshot-primary bg-oneshot-primary/10 text-oneshot-primary'
                    : 'border-oneshot-border-light hover:border-oneshot-primary/50 text-oneshot-text-muted'
                }`}
              >
                <span className={`text-sm capitalize ${getPriorityColor(priority)}`}>
                  {priority}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Rating */}
        {formData.type === 'praise' && (
          <div>
            <label className="block text-sm font-medium text-oneshot-text mb-2">
              Rating
            </label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, rating }))}
                  className="text-2xl transition-colors"
                >
                  <Star
                    size={32}
                    weight={rating <= formData.rating ? 'fill' : 'regular'}
                    className={rating <= formData.rating ? 'text-yellow-400' : 'text-gray-400'}
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-oneshot-text mb-2">
            Email (optional)
          </label>
          <input
            type="email"
            value={formData.userEmail}
            onChange={(e) => setFormData(prev => ({ ...prev, userEmail: e.target.value }))}
            placeholder="your@email.com"
            className="w-full p-3 bg-oneshot-card border border-oneshot-border-light rounded-lg text-oneshot-text focus:border-oneshot-primary focus:ring-2 focus:ring-oneshot-primary/20"
          />
        </div>

        {/* Submit Button */}
        <div className="flex gap-3">
          <AnimatedButton
            type="submit"
            variant="primary"
            disabled={isSubmitting}
            className="flex items-center gap-2"
          >
            <PaperPlane size={16} />
            {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
          </AnimatedButton>
          {onClose && (
            <AnimatedButton
              type="button"
              variant="secondary"
              onClick={onClose}
            >
              Cancel
            </AnimatedButton>
          )}
        </div>
      </form>
    </GlassCard>
  );
};

// Feedback Dashboard Component
export const FeedbackDashboard: React.FC = () => {
  const { 
    feedback, 
    voteFeedback, 
    addComment, 
    updateFeedbackStatus, 
    getFeedbackStats 
  } = useFeedback();

  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showForm, setShowForm] = useState(false);

  const stats = getFeedbackStats();

  const filteredFeedback = feedback.filter(item => {
    if (selectedStatus !== 'all' && item.status !== selectedStatus) return false;
    if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
    return true;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'text-green-400';
      case 'in-progress': return 'text-blue-400';
      case 'review': return 'text-yellow-400';
      case 'completed': return 'text-purple-400';
      case 'rejected': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'bug': return <Bug size={16} className="text-red-400" />;
      case 'feature': return <Rocket size={16} className="text-blue-400" />;
      case 'improvement': return <Lightbulb size={16} className="text-yellow-400" />;
      case 'praise': return <Heart size={16} className="text-pink-400" />;
      case 'question': return <ChatCircle size={16} className="text-green-400" />;
      default: return <ChatCircle size={16} className="text-gray-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold font-display flex items-center gap-2">
          <ChatCircle size={28} className="text-oneshot-primary" />
          Feedback System
        </h2>
        <AnimatedButton
          variant="primary"
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2"
        >
          <ChatCircle size={16} />
          Submit Feedback
        </AnimatedButton>
      </div>

      {/* Feedback Form Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
            onClick={() => setShowForm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <FeedbackForm onClose={() => setShowForm(false)} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-bold mb-4 font-display">Feedback Statistics</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-oneshot-card/30 rounded-lg">
            <h4 className="text-2xl font-bold text-oneshot-primary">{stats.total}</h4>
            <p className="text-sm text-oneshot-text-muted">Total Feedback</p>
          </div>
          <div className="text-center p-4 bg-oneshot-card/30 rounded-lg">
            <h4 className="text-2xl font-bold text-oneshot-accent">{stats.totalVotes}</h4>
            <p className="text-sm text-oneshot-text-muted">Total Votes</p>
          </div>
          <div className="text-center p-4 bg-oneshot-card/30 rounded-lg">
            <h4 className="text-2xl font-bold text-oneshot-primary">{stats.totalComments}</h4>
            <p className="text-sm text-oneshot-text-muted">Comments</p>
          </div>
          <div className="text-center p-4 bg-oneshot-card/30 rounded-lg">
            <h4 className="text-2xl font-bold text-oneshot-accent">{stats.averageRating.toFixed(1)}</h4>
            <p className="text-sm text-oneshot-text-muted">Avg Rating</p>
          </div>
        </div>
      </GlassCard>

      {/* Filters */}
      <GlassCard className="p-4">
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="block text-sm font-medium text-oneshot-text mb-1">Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="p-2 bg-oneshot-card border border-oneshot-border-light rounded text-oneshot-text"
            >
              <option value="all">All Status</option>
              <option value="open">Open</option>
              <option value="in-progress">In Progress</option>
              <option value="review">Review</option>
              <option value="completed">Completed</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-oneshot-text mb-1">Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="p-2 bg-oneshot-card border border-oneshot-border-light rounded text-oneshot-text"
            >
              <option value="all">All Categories</option>
              <option value="icon">Icons</option>
              <option value="animation">Animations</option>
              <option value="theme">Themes</option>
              <option value="performance">Performance</option>
              <option value="accessibility">Accessibility</option>
              <option value="cultural">Cultural</option>
              <option value="general">General</option>
            </select>
          </div>
        </div>
      </GlassCard>

      {/* Feedback List */}
      <div className="space-y-4">
        {filteredFeedback.map((item) => (
          <GlassCard key={item.id} className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                {getTypeIcon(item.type)}
                <div>
                  <h4 className="font-bold text-oneshot-text">{item.title}</h4>
                  <div className="flex items-center gap-2 text-sm text-oneshot-text-muted">
                    <span className="capitalize">{item.type}</span>
                    <span>•</span>
                    <span className="capitalize">{item.category}</span>
                    <span>•</span>
                    <span className={`capitalize ${getStatusColor(item.status)}`}>
                      {item.status}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => voteFeedback(item.id, 'up')}
                  className="flex items-center gap-1 p-2 hover:bg-oneshot-primary/10 rounded transition-colors"
                >
                  <ThumbsUp size={16} className="text-oneshot-text-muted" />
                  <span className="text-sm text-oneshot-text">{item.votes}</span>
                </button>
              </div>
            </div>

            <p className="text-oneshot-text-muted mb-4">{item.description}</p>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-sm text-oneshot-text-muted">
                <span className="flex items-center gap-1">
                  <Calendar size={16} />
                  {new Date(item.createdAt).toLocaleDateString()}
                </span>
                <span className="flex items-center gap-1">
                  <ChatText size={16} />
                  {item.comments.length} comments
                </span>
              </div>

              <div className="flex gap-2">
                <AnimatedButton
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    const newStatus = item.status === 'open' ? 'in-progress' : 'completed';
                    updateFeedbackStatus(item.id, newStatus);
                  }}
                >
                  {item.status === 'open' ? 'Start' : 'Complete'}
                </AnimatedButton>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
};

export default FeedbackDashboard;

