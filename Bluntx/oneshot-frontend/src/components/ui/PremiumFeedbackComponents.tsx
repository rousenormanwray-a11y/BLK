import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ThumbsUp, Heart, ChatCircle, Star } from 'phosphor-react';
;

// Premium Rating Component
export const PremiumRating: React.FC<{
  value: number;
  onChange: (value: number) => void;
  max?: number;
  variant?: 'default' | 'ankara' | 'flag' | 'stars' | 'hearts' | 'thumbs';
  size?: 'sm' | 'md' | 'lg';
  readonly?: boolean;
  showLabels?: boolean;
  className?: string;
}> = ({ 
  value, 
  onChange,
  max = 5,
  variant = 'stars',
  size = 'md',
  readonly = false,
  showLabels = false,
  className = '' 
}) => {
  const [hoveredValue, setHoveredValue] = useState<number | null>(null);

  const getVariantStyles = () => {
    switch (variant) {
      case 'ankara':
        return {
          active: 'text-green-400',
          inactive: 'text-oneshot-text-muted/30',
          hover: 'text-green-300'
        };
      case 'flag':
        return {
          active: 'text-oneshot-primary',
          inactive: 'text-oneshot-text-muted/30',
          hover: 'text-green-400'
        };
      case 'hearts':
        return {
          active: 'text-red-400',
          inactive: 'text-oneshot-text-muted/30',
          hover: 'text-red-300'
        };
      case 'thumbs':
        return {
          active: 'text-oneshot-primary',
          inactive: 'text-oneshot-text-muted/30',
          hover: 'text-green-400'
        };
      default:
        return {
          active: 'text-yellow-400',
          inactive: 'text-oneshot-text-muted/30',
          hover: 'text-yellow-300'
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return 'w-4 h-4';
      case 'lg':
        return 'w-8 h-8';
      default:
        return 'w-6 h-6';
    }
  };

  const getIcon = () => {
    switch (variant) {
      case 'hearts':
        return Heart;
      case 'thumbs':
        return ThumbsUp;
      default:
        return Star;
    }
  };

  const styles = getVariantStyles();
  const sizeStyles = getSizeStyles();
  const Icon = getIcon();

  const handleClick = (rating: number) => {
    if (!readonly) {
      onChange(rating);
    }
  };

  const handleMouseEnter = (rating: number) => {
    if (!readonly) {
      setHoveredValue(rating);
    }
  };

  const handleMouseLeave = () => {
    if (!readonly) {
      setHoveredValue(null);
    }
  };

  const getIconColor = (index: number) => {
    const currentValue = hoveredValue || value;
    if (index < currentValue) {
      return styles.active;
    }
    return styles.inactive;
  };

  const getLabel = (rating: number) => {
    if (!showLabels) return '';
    
    const labels = {
      1: 'Poor',
      2: 'Fair',
      3: 'Good',
      4: 'Very Good',
      5: 'Excellent'
    };
    
    return labels[rating as keyof typeof labels] || '';
  };

  return (
    <div className={`flex items-center space-x-1 ${className}`}>
      {Array.from({ length: max }, (_, index) => (
        <motion.button
          key={index}
          onClick={() => handleClick(index + 1)}
          onMouseEnter={() => handleMouseEnter(index + 1)}
          onMouseLeave={handleMouseLeave}
          disabled={readonly}
          className={`
            ${sizeStyles} transition-all duration-200
            ${readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110'}
            ${getIconColor(index)}
          `}
          whileHover={{ scale: readonly ? 1 : 1.1 }}
          whileTap={{ scale: readonly ? 1 : 0.9 }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: index * 0.1 }}
        >
          <Icon size={size === 'sm' ? 16 : size === 'lg' ? 32 : 24} weight="fill" />
        </motion.button>
      ))}
      {showLabels && value > 0 && (
        <motion.span
          className="ml-2 text-oneshot-text-muted text-sm"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: 0.5 }}
        >
          {getLabel(value)}
        </motion.span>
      )}
    </div>
  );
};

// Premium Review Component
export const PremiumReview: React.FC<{
  review: {
    id: string;
    author: string;
    avatar?: string;
    rating: number;
    comment: string;
    date: string;
    helpful?: number;
  };
  variant?: 'default' | 'ankara' | 'flag';
  showActions?: boolean;
  onHelpful?: (reviewId: string) => void;
  onReport?: (reviewId: string) => void;
  className?: string;
}> = ({ 
  review, 
  variant = 'default',
  showActions = true,
  onHelpful,
  onReport,
  className = '' 
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'ankara':
        return {
          bg: 'bg-gradient-to-br from-green-600/10 to-gold-400/5',
          border: 'border-green-500/20'
        };
      case 'flag':
        return {
          bg: 'bg-gradient-to-r from-green-600/10 via-white/5 to-green-600/10',
          border: 'border-green-500/20'
        };
      default:
        return {
          bg: 'bg-oneshot-surface/30',
          border: 'border-oneshot-border/20'
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <motion.div
      className={`
        ${styles.bg} ${styles.border}
        border rounded-xl p-6 backdrop-blur-sm
        ${className}
      `}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-start space-x-4">
        <div className="w-12 h-12 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
          {review.avatar ? (
            <img src={review.avatar} alt={review.author} className="w-10 h-10 rounded-full" />
          ) : (
            <span className="text-oneshot-primary font-bold text-lg">
              {review.author.charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h4 className="text-oneshot-text font-semibold">{review.author}</h4>
              <div className="flex items-center space-x-2">
                <PremiumRating 
                  value={review.rating} 
                  onChange={() => {}} 
                  readonly 
                  size="sm" 
                />
                <span className="text-oneshot-text-muted text-sm">{review.date}</span>
              </div>
            </div>
          </div>
          
          <p className="text-oneshot-text-muted mb-4 leading-relaxed">
            {review.comment}
          </p>
          
          {showActions && (
            <div className="flex items-center space-x-4">
              <motion.button
                onClick={() => onHelpful?.(review.id)}
                className="flex items-center space-x-1 text-oneshot-text-muted hover:text-oneshot-primary transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <ThumbsUp size={16} />
                <span className="text-sm">
                  Helpful ({review.helpful || 0})
                </span>
              </motion.button>
              
              <motion.button
                onClick={() => onReport?.(review.id)}
                className="text-oneshot-text-muted hover:text-red-400 transition-colors text-sm"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Report
              </motion.button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

// Premium Comment Component
export const PremiumComment: React.FC<{
  comment: {
    id: string;
    author: string;
    avatar?: string;
    content: string;
    timestamp: string;
    likes?: number;
    replies?: number;
  };
  variant?: 'default' | 'ankara' | 'flag';
  showActions?: boolean;
  onLike?: (commentId: string) => void;
  onReply?: (commentId: string) => void;
  className?: string;
}> = ({ 
  comment, 
  variant = 'default',
  showActions = true,
  onLike,
  onReply,
  className = '' 
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'ankara':
        return {
          bg: 'bg-gradient-to-br from-green-600/10 to-gold-400/5',
          border: 'border-green-500/20'
        };
      case 'flag':
        return {
          bg: 'bg-gradient-to-r from-green-600/10 via-white/5 to-green-600/10',
          border: 'border-green-500/20'
        };
      default:
        return {
          bg: 'bg-oneshot-surface/30',
          border: 'border-oneshot-border/20'
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <motion.div
      className={`
        ${styles.bg} ${styles.border}
        border rounded-lg p-4 backdrop-blur-sm
        ${className}
      `}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-start space-x-3">
        <div className="w-10 h-10 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
          {comment.avatar ? (
            <img src={comment.avatar} alt={comment.author} className="w-8 h-8 rounded-full" />
          ) : (
            <span className="text-oneshot-primary font-bold">
              {comment.author.charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <h5 className="text-oneshot-text font-semibold text-sm">{comment.author}</h5>
            <span className="text-oneshot-text-muted text-xs">{comment.timestamp}</span>
          </div>
          
          <p className="text-oneshot-text-muted text-sm leading-relaxed mb-3">
            {comment.content}
          </p>
          
          {showActions && (
            <div className="flex items-center space-x-4">
              <motion.button
                onClick={() => onLike?.(comment.id)}
                className="flex items-center space-x-1 text-oneshot-text-muted hover:text-oneshot-primary transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Heart size={14} />
                <span className="text-xs">
                  {comment.likes || 0}
                </span>
              </motion.button>
              
              <motion.button
                onClick={() => onReply?.(comment.id)}
                className="flex items-center space-x-1 text-oneshot-text-muted hover:text-oneshot-primary transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <ChatCircle size={14} />
                <span className="text-xs">
                  Reply {comment.replies ? `(${comment.replies})` : ''}
                </span>
              </motion.button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

// Premium Feedback Form Component
export const PremiumFeedbackForm: React.FC<{
  onSubmit: (feedback: { rating: number; comment: string; type: string }) => void;
  variant?: 'default' | 'ankara' | 'flag';
  className?: string;
}> = ({ 
  onSubmit,
  variant = 'default',
  className = '' 
}) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [feedbackType, setFeedbackType] = useState('general');

  const getVariantStyles = () => {
    switch (variant) {
      case 'ankara':
        return {
          bg: 'bg-gradient-to-br from-green-600/10 to-gold-400/5',
          border: 'border-green-500/20'
        };
      case 'flag':
        return {
          bg: 'bg-gradient-to-r from-green-600/10 via-white/5 to-green-600/10',
          border: 'border-green-500/20'
        };
      default:
        return {
          bg: 'bg-oneshot-surface/30',
          border: 'border-oneshot-border/20'
        };
    }
  };

  const styles = getVariantStyles();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ rating, comment, type: feedbackType });
    setRating(0);
    setComment('');
    setFeedbackType('general');
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      className={`
        ${styles.bg} ${styles.border}
        border rounded-xl p-6 backdrop-blur-sm
        ${className}
      `}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <h3 className="text-lg font-semibold text-oneshot-text mb-4">
        Share Your Feedback
      </h3>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-oneshot-text mb-2">
            How would you rate your experience?
          </label>
          <PremiumRating 
            value={rating} 
            onChange={setRating} 
            variant="stars"
            showLabels 
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-oneshot-text mb-2">
            Feedback Type
          </label>
          <select
            value={feedbackType}
            onChange={(e) => setFeedbackType(e.target.value)}
            className="w-full px-3 py-2 bg-oneshot-surface/50 border border-oneshot-border/30 rounded-lg text-oneshot-text focus:border-oneshot-primary focus:ring-oneshot-primary/20 transition-all duration-300"
          >
            <option value="general" className="bg-oneshot-surface text-oneshot-text">General Feedback</option>
            <option value="bug" className="bg-oneshot-surface text-oneshot-text">Bug Report</option>
            <option value="feature" className="bg-oneshot-surface text-oneshot-text">Feature Request</option>
            <option value="improvement" className="bg-oneshot-surface text-oneshot-text">Improvement Suggestion</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-oneshot-text mb-2">
            Your Comments
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Tell us more about your experience..."
            rows={4}
            className="w-full px-3 py-2 bg-oneshot-surface/50 border border-oneshot-border/30 rounded-lg text-oneshot-text placeholder-oneshot-text-muted focus:border-oneshot-primary focus:ring-oneshot-primary/20 transition-all duration-300 resize-none"
          />
        </div>
        
        <motion.button
          type="submit"
          disabled={rating === 0 || !comment.trim()}
          className="w-full px-6 py-3 bg-gradient-to-r from-oneshot-primary to-green-400 text-black font-semibold rounded-lg hover:from-green-400 hover:to-oneshot-primary transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          Submit Feedback
        </motion.button>
      </div>
    </motion.form>
  );
};

// Premium Reaction Component
export const PremiumReaction: React.FC<{
  reactions: { emoji: string; count: number; active?: boolean }[];
  onReaction: (emoji: string) => void;
  variant?: 'default' | 'ankara' | 'flag';
  className?: string;
}> = ({ 
  reactions, 
  onReaction,
  variant = 'default',
  className = '' 
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'ankara':
        return {
          bg: 'bg-gradient-to-br from-green-600/10 to-gold-400/5',
          border: 'border-green-500/20'
        };
      case 'flag':
        return {
          bg: 'bg-gradient-to-r from-green-600/10 via-white/5 to-green-600/10',
          border: 'border-green-500/20'
        };
      default:
        return {
          bg: 'bg-oneshot-surface/30',
          border: 'border-oneshot-border/20'
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <motion.div
      className={`
        ${styles.bg} ${styles.border}
        border rounded-lg p-3 backdrop-blur-sm
        ${className}
      `}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center space-x-2">
        {reactions.map((reaction, index) => (
          <motion.button
            key={index}
            onClick={() => onReaction(reaction.emoji)}
            className={`
              flex items-center space-x-1 px-2 py-1 rounded-full transition-all duration-200
              ${reaction.active 
                ? 'bg-oneshot-primary/20 text-oneshot-primary' 
                : 'bg-oneshot-surface/50 text-oneshot-text-muted hover:bg-oneshot-surface/70 hover:text-oneshot-text'
              }
            `}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
          >
            <span className="text-lg">{reaction.emoji}</span>
            <span className="text-sm font-medium">{reaction.count}</span>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
};

// Export all feedback components
export default {
  PremiumRating,
  PremiumReview,
  PremiumComment,
  PremiumFeedbackForm,
  PremiumReaction
};


