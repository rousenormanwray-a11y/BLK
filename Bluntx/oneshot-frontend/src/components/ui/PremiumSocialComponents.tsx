import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { TwitterLogo, FacebookLogo, InstagramLogo, WhatsappLogo, TelegramLogo, Check, Copy, Share, Users, Trophy, Crown, Star, Heart, ChatCircle } from 'phosphor-react';

// Premium Share Button Component
export const PremiumShareButton: React.FC<{
  url: string;
  title: string;
  description?: string;
  variant?: 'default' | 'ankara' | 'flag';
  size?: 'sm' | 'md' | 'lg';
  platforms?: ('twitter' | 'facebook' | 'instagram' | 'whatsapp' | 'telegram' | 'copy')[];
  className?: string;
}> = ({ 
  url, 
  title, 
  description,
  variant = 'default',
  size = 'md',
  platforms = ['twitter', 'facebook', 'whatsapp', 'copy'],
  className = '' 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const getVariantStyles = () => {
    switch (variant) {
      case 'ankara':
        return {
          bg: 'bg-gradient-to-br from-green-600/20 to-gold-400/10',
          border: 'border-green-500/30',
          button: 'bg-gradient-to-r from-oneshot-primary to-green-400 text-black'
        };
      case 'flag':
        return {
          bg: 'bg-gradient-to-r from-green-600/20 via-white/10 to-green-600/20',
          border: 'border-green-500/30',
          button: 'bg-gradient-to-r from-oneshot-primary via-white to-green-400 text-black'
        };
      default:
        return {
          bg: 'bg-oneshot-surface/50',
          border: 'border-oneshot-border/30',
          button: 'bg-oneshot-primary text-black'
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return 'px-3 py-2 text-sm';
      case 'lg':
        return 'px-6 py-4 text-lg';
      default:
        return 'px-4 py-3 text-base';
    }
  };

  const styles = getVariantStyles();
  const sizeStyles = getSizeStyles();

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'twitter':
        return <TwitterLogo size={20} />;
      case 'facebook':
        return <FacebookLogo size={20} />;
      case 'instagram':
        return <InstagramLogo size={20} />;
      case 'whatsapp':
        return <WhatsappLogo size={20} />;
      case 'telegram':
        return <TelegramLogo size={20} />;
      case 'copy':
        return copied ? <Check size={20} /> : <Copy size={20} />;
      default:
        return <Share size={20} />;
    }
  };

  const getPlatformColor = (platform: string) => {
    switch (platform) {
      case 'twitter':
        return 'hover:bg-blue-500/20 hover:text-blue-400';
      case 'facebook':
        return 'hover:bg-blue-600/20 hover:text-blue-500';
      case 'instagram':
        return 'hover:bg-pink-500/20 hover:text-pink-400';
      case 'whatsapp':
        return 'hover:bg-green-500/20 hover:text-green-400';
      case 'telegram':
        return 'hover:bg-blue-400/20 hover:text-blue-300';
      case 'copy':
        return copied ? 'bg-green-500/20 text-green-400' : 'hover:bg-oneshot-primary/20 hover:text-oneshot-primary';
      default:
        return 'hover:bg-oneshot-primary/20 hover:text-oneshot-primary';
    }
  };

  const handleShare = (platform: string) => {
    const shareUrl = encodeURIComponent(url);
    const shareTitle = encodeURIComponent(title);
    const shareDescription = encodeURIComponent(description || '');

    switch (platform) {
      case 'twitter':
        window.open(`https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareTitle}`, '_blank');
        break;
      case 'facebook':
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`, '_blank');
        break;
      case 'whatsapp':
        window.open(`https://wa.me/?text=${shareTitle}%20${shareUrl}`, '_blank');
        break;
      case 'telegram':
        window.open(`https://t.me/share/url?url=${shareUrl}&text=${shareTitle}`, '_blank');
        break;
      case 'copy':
        navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
        break;
    }
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`}>
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className={`
          ${sizeStyles} ${styles.button}
          rounded-lg font-semibold transition-all duration-300
          flex items-center space-x-2
        `}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <Share size={size === 'sm' ? 16 : size === 'lg' ? 24 : 20} />
        <span>Share</span>
      </motion.button>

      {isOpen && (
        <motion.div
          className={`
            absolute top-full mt-2 right-0 z-50
            ${styles.bg} ${styles.border}
            border rounded-xl p-4 backdrop-blur-sm shadow-lg
            min-w-[200px]
          `}
          initial={{ opacity: 0, y: -10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.95 }}
          transition={{ duration: 0.2 }}
        >
          <div className="space-y-2">
            {platforms.map((platform, index) => (
              <motion.button
                key={platform}
                onClick={() => handleShare(platform)}
                className={`
                  w-full flex items-center space-x-3 px-3 py-2 rounded-lg
                  text-oneshot-text transition-all duration-200
                  ${getPlatformColor(platform)}
                `}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, delay: index * 0.05 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {getPlatformIcon(platform)}
                <span className="capitalize">{platform}</span>
              </motion.button>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

// Premium Social Proof Component
export const PremiumSocialProof: React.FC<{
  stats: {
    users: number;
    games: number;
    venues: number;
    rating: number;
  };
  variant?: 'default' | 'ankara' | 'flag';
  className?: string;
}> = ({ 
  stats, 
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

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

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
      <h3 className="text-lg font-semibold text-oneshot-text mb-4">
        Join the Community
      </h3>
      
      <div className="grid grid-cols-2 gap-4">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <div className="w-12 h-12 bg-oneshot-primary/20 rounded-full flex items-center justify-center mx-auto mb-2">
            <Users size={24} className="text-oneshot-primary" />
          </div>
          <p className="text-2xl font-bold text-oneshot-text">{formatNumber(stats.users)}</p>
          <p className="text-oneshot-text-muted text-sm">Active Players</p>
        </motion.div>
        
        <motion.div
          className="text-center"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <div className="w-12 h-12 bg-oneshot-primary/20 rounded-full flex items-center justify-center mx-auto mb-2">
            <Trophy size={24} className="text-oneshot-primary" />
          </div>
          <p className="text-2xl font-bold text-oneshot-text">{formatNumber(stats.games)}</p>
          <p className="text-oneshot-text-muted text-sm">Games Played</p>
        </motion.div>
        
        <motion.div
          className="text-center"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: 0.3 }}
        >
          <div className="w-12 h-12 bg-oneshot-primary/20 rounded-full flex items-center justify-center mx-auto mb-2">
            <Crown size={24} className="text-oneshot-primary" />
          </div>
          <p className="text-2xl font-bold text-oneshot-text">{stats.venues}</p>
          <p className="text-oneshot-text-muted text-sm">Premium Venues</p>
        </motion.div>
        
        <motion.div
          className="text-center"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: 0.4 }}
        >
          <div className="w-12 h-12 bg-oneshot-primary/20 rounded-full flex items-center justify-center mx-auto mb-2">
            <Star size={24} className="text-oneshot-primary" weight="fill" />
          </div>
          <p className="text-2xl font-bold text-oneshot-text">{stats.rating}</p>
          <p className="text-oneshot-text-muted text-sm">App Rating</p>
        </motion.div>
      </div>
    </motion.div>
  );
};

// Premium Testimonial Component
export const PremiumTestimonial: React.FC<{
  testimonial: {
    id: string;
    author: string;
    avatar?: string;
    role: string;
    content: string;
    rating: number;
    verified?: boolean;
  };
  variant?: 'default' | 'ankara' | 'flag';
  className?: string;
}> = ({ 
  testimonial, 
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
        border rounded-xl p-6 backdrop-blur-sm
        ${className}
      `}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-start space-x-4">
        <div className="w-16 h-16 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
          {testimonial.avatar ? (
            <img src={testimonial.avatar} alt={testimonial.author} className="w-14 h-14 rounded-full" />
          ) : (
            <span className="text-oneshot-primary font-bold text-xl">
              {testimonial.author.charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <h4 className="text-oneshot-text font-semibold">{testimonial.author}</h4>
            {testimonial.verified && (
              <div className="w-5 h-5 bg-oneshot-primary rounded-full flex items-center justify-center">
                <Check size={12} className="text-black" weight="bold" />
              </div>
            )}
          </div>
          
          <p className="text-oneshot-text-muted text-sm mb-3">{testimonial.role}</p>
          
          <div className="flex items-center space-x-1 mb-3">
            {Array.from({ length: 5 }, (_, index) => (
              <Star
                key={index}
                size={16}
                className={index < testimonial.rating ? 'text-yellow-400' : 'text-oneshot-text-muted/30'}
                weight="fill"
              />
            ))}
          </div>
          
          <p className="text-oneshot-text-muted leading-relaxed">
            "{testimonial.content}"
          </p>
        </div>
      </div>
    </motion.div>
  );
};

// Premium Follow Button Component
export const PremiumFollowButton: React.FC<{
  isFollowing: boolean;
  onToggle: () => void;
  variant?: 'default' | 'ankara' | 'flag';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}> = ({ 
  isFollowing, 
  onToggle,
  variant = 'default',
  size = 'md',
  className = '' 
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'ankara':
        return {
          following: 'bg-gradient-to-r from-oneshot-primary to-green-400 text-black',
          notFollowing: 'bg-gradient-to-br from-green-600/20 to-gold-400/10 text-oneshot-text border border-green-500/30'
        };
      case 'flag':
        return {
          following: 'bg-gradient-to-r from-oneshot-primary via-white to-green-400 text-black',
          notFollowing: 'bg-gradient-to-r from-green-600/20 via-white/10 to-green-600/20 text-oneshot-text border border-green-500/30'
        };
      default:
        return {
          following: 'bg-oneshot-primary text-black',
          notFollowing: 'bg-oneshot-surface/50 text-oneshot-text border border-oneshot-border/30'
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return 'px-3 py-2 text-sm';
      case 'lg':
        return 'px-6 py-4 text-lg';
      default:
        return 'px-4 py-3 text-base';
    }
  };

  const styles = getVariantStyles();
  const sizeStyles = getSizeStyles();

  return (
    <motion.button
      onClick={onToggle}
      className={`
        ${sizeStyles} rounded-lg font-semibold transition-all duration-300
        flex items-center space-x-2
        ${isFollowing ? styles.following : styles.notFollowing}
        ${className}
      `}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      {isFollowing ? (
        <>
          <Check size={size === 'sm' ? 16 : size === 'lg' ? 24 : 20} weight="bold" />
          <span>Following</span>
        </>
      ) : (
        <>
          <Users size={size === 'sm' ? 16 : size === 'lg' ? 24 : 20} />
          <span>Follow</span>
        </>
      )}
    </motion.button>
  );
};

// Premium Social Feed Component
export const PremiumSocialFeed: React.FC<{
  posts: {
    id: string;
    author: string;
    avatar?: string;
    content: string;
    timestamp: string;
    likes: number;
    comments: number;
    shares: number;
    isLiked?: boolean;
  }[];
  onLike: (postId: string) => void;
  onComment: (postId: string) => void;
  onShare: (postId: string) => void;
  variant?: 'default' | 'ankara' | 'flag';
  className?: string;
}> = ({ 
  posts, 
  onLike,
  onComment,
  onShare,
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
    <div className={`space-y-4 ${className}`}>
      {posts.map((post, index) => (
        <motion.div
          key={post.id}
          className={`
            ${styles.bg} ${styles.border}
            border rounded-xl p-6 backdrop-blur-sm
          `}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.1 }}
        >
          <div className="flex items-start space-x-4">
            <div className="w-12 h-12 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
              {post.avatar ? (
                <img src={post.avatar} alt={post.author} className="w-10 h-10 rounded-full" />
              ) : (
                <span className="text-oneshot-primary font-bold">
                  {post.author.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <h4 className="text-oneshot-text font-semibold">{post.author}</h4>
                <span className="text-oneshot-text-muted text-sm">{post.timestamp}</span>
              </div>
              
              <p className="text-oneshot-text-muted mb-4 leading-relaxed">
                {post.content}
              </p>
              
              <div className="flex items-center space-x-6">
                <motion.button
                  onClick={() => onLike(post.id)}
                  className={`flex items-center space-x-2 transition-colors ${
                    post.isLiked ? 'text-red-400' : 'text-oneshot-text-muted hover:text-red-400'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Heart size={18} weight={post.isLiked ? 'fill' : 'regular'} />
                  <span className="text-sm">{post.likes}</span>
                </motion.button>
                
                <motion.button
                  onClick={() => onComment(post.id)}
                  className="flex items-center space-x-2 text-oneshot-text-muted hover:text-oneshot-primary transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <ChatCircle size={18} />
                  <span className="text-sm">{post.comments}</span>
                </motion.button>
                
                <motion.button
                  onClick={() => onShare(post.id)}
                  className="flex items-center space-x-2 text-oneshot-text-muted hover:text-oneshot-primary transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Share size={18} />
                  <span className="text-sm">{post.shares}</span>
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

// Export all social components
export default {
  PremiumShareButton,
  PremiumSocialProof,
  PremiumTestimonial,
  PremiumFollowButton,
  PremiumSocialFeed
};


