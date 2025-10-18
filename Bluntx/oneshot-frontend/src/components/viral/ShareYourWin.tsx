import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { useFeedback } from '../../contexts/FeedbackContext';
import { useResponsive } from '../../contexts/ResponsiveContext';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard,
  PremiumBadge,
  PremiumLoadingSpinner,
  PremiumModal,
  PremiumToast
} from '../ui';
import { PoolIcons } from '../icons/PoolIcons';
import { 
  ShareIcon,
  CameraIcon,
  VideoCameraIcon,
  PhotoIcon,
  TrophyIcon,
  FireIcon,
  SparklesIcon,
  CurrencyDollarIcon,
  MapPinIcon,
  ClockIcon,
  UserIcon,
  XMarkIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { 
  ShareIcon as ShareSolidIcon,
  TrophyIcon as TrophySolidIcon,
  FireIcon as FireSolidIcon
} from '@heroicons/react/24/solid';

interface WinData {
  id: string;
  stakeAmount: number;
  opponent: string;
  venue: string;
  gameType: string;
  timestamp: string;
  rankChange?: number;
  newRank?: number;
}

interface ShareYourWinProps {
  winData: WinData;
  isOpen: boolean;
  onClose: () => void;
  onShareComplete?: () => void;
}

interface SharePlatform {
  id: string;
  name: string;
  icon: React.ReactNode;
  color: string;
  enabled: boolean;
}

const ShareYourWin: React.FC<ShareYourWinProps> = ({
  winData,
  isOpen,
  onClose,
  onShareComplete
}) => {
  const { user } = useAuth();
  const { showSuccess, showError } = useFeedback();
  const { isMobile, isTablet } = useResponsive();
  const queryClient = useQueryClient();
  
  // State management
  const [selectedMedia, setSelectedMedia] = useState<{
    type: 'photo' | 'video' | null;
    file: File | null;
    preview: string | null;
  }>({ type: null, file: null, preview: null });
  const [shareMessage, setShareMessage] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  
  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  // Share platforms
  const sharePlatforms: SharePlatform[] = [
    {
      id: 'oneshot',
      name: 'OneShot Feed',
      icon: <PoolIcons.Feed className="w-5 h-5" />,
      color: 'bg-oneshot-primary',
      enabled: true
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp',
      icon: <ShareIcon className="w-5 h-5" />,
      color: 'bg-green-500',
      enabled: true
    },
    {
      id: 'facebook',
      name: 'Facebook',
      icon: <ShareIcon className="w-5 h-5" />,
      color: 'bg-blue-600',
      enabled: true
    },
    {
      id: 'twitter',
      name: 'Twitter',
      icon: <ShareIcon className="w-5 h-5" />,
      color: 'bg-blue-400',
      enabled: true
    },
    {
      id: 'instagram',
      name: 'Instagram',
      icon: <ShareIcon className="w-5 h-5" />,
      color: 'bg-pink-500',
      enabled: true
    },
    {
      id: 'copy_link',
      name: 'Copy Link',
      icon: <ShareIcon className="w-5 h-5" />,
      color: 'bg-gray-500',
      enabled: true
    }
  ];

  // Default share message
  useEffect(() => {
    if (winData && !shareMessage) {
      const defaultMessage = `🎱 Just won ₦${winData.stakeAmount.toLocaleString()} against ${winData.opponent} at ${winData.venue}! 🔥\n\n#OneShot #Snooker #Victory #${winData.gameType}`;
      setShareMessage(defaultMessage);
    }
  }, [winData, shareMessage]);

  // Share mutation
  const shareMutation = useMutation({
    mutationFn: async (data: {
      message: string;
      platforms: string[];
      media?: {
        type: 'photo' | 'video';
        file: File;
      };
    }) => {
      const formData = new FormData();
      formData.append('message', data.message);
      formData.append('platforms', JSON.stringify(data.platforms));
      formData.append('win_id', winData.id);
      
      if (data.media) {
        formData.append('media', data.media.file);
        formData.append('media_type', data.media.type);
      }

      const response = await apiService.post('/wins/share', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    },
    onSuccess: (data) => {
      showSuccess(`Win shared successfully! ${data.shared_platforms.length} platforms updated.`);
      queryClient.invalidateQueries({ queryKey: ['hype-feed'] });
      queryClient.invalidateQueries({ queryKey: ['user-wins'] });
      onShareComplete?.();
      onClose();
    },
    onError: (error: any) => {
      showError(error.response?.data?.message || 'Failed to share win');
    }
  });

  // Handle media selection
  const handleMediaSelect = (type: 'photo' | 'video') => {
    if (type === 'photo') {
      fileInputRef.current?.click();
    } else {
      videoInputRef.current?.click();
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>, type: 'photo' | 'video') => {
    const file = event.target.files?.[0];
    if (file) {
      const preview = URL.createObjectURL(file);
      setSelectedMedia({ type, file, preview });
    }
  };

  // Handle platform selection
  const togglePlatform = (platformId: string) => {
    setSelectedPlatforms(prev => 
      prev.includes(platformId) 
        ? prev.filter(id => id !== platformId)
        : [...prev, platformId]
    );
  };

  // Handle share submission
  const handleShare = () => {
    if (selectedPlatforms.length === 0) {
      showError('Please select at least one platform to share');
      return;
    }

    if (!shareMessage.trim()) {
      showError('Please enter a message to share');
      return;
    }

    setIsUploading(true);
    
    shareMutation.mutate({
      message: shareMessage,
      platforms: selectedPlatforms,
      media: selectedMedia.file ? {
        type: selectedMedia.type!,
        file: selectedMedia.file
      } : undefined
    });
  };

  // Copy to clipboard
  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareMessage);
      showSuccess('Message copied to clipboard!');
    } catch (err) {
      showError('Failed to copy message');
    }
  };

  // Get win celebration emoji
  const getWinEmoji = () => {
    if (winData.stakeAmount >= 100000) return '👑';
    if (winData.stakeAmount >= 50000) return '🏆';
    if (winData.stakeAmount >= 10000) return '🥇';
    return '🎱';
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="bg-oneshot-bg w-full max-w-2xl max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative p-6 border-b border-oneshot-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                <TrophySolidIcon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-oneshot-text">
                  Share Your Victory! {getWinEmoji()}
                </h2>
                <p className="text-oneshot-text-muted">
                  ₦{winData.stakeAmount.toLocaleString()} win against {winData.opponent}
                </p>
              </div>
            </div>
            
            <AnimatedButton
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-oneshot-text-muted"
            >
              <XMarkIcon className="w-6 h-6" />
            </AnimatedButton>
          </div>
        </div>

        <div className="overflow-y-auto max-h-[calc(90vh-120px)]">
          {/* Win Summary */}
          <div className="p-6 border-b border-oneshot-border">
            <PremiumCard className="p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center">
                    <TrophyIcon className="w-5 h-5 text-green-500" />
                  </div>
                  <div>
                    <div className="font-semibold text-oneshot-text">Victory Details</div>
                    <div className="text-sm text-oneshot-text-muted">
                      {new Date(winData.timestamp).toLocaleString()}
                    </div>
                  </div>
                </div>
                
                <PremiumBadge variant="success" size="lg">
                  <CurrencyDollarIcon className="w-4 h-4 mr-1" />
                  ₦{winData.stakeAmount.toLocaleString()}
                </PremiumBadge>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center space-x-2">
                  <UserIcon className="w-4 h-4 text-oneshot-text-muted" />
                  <span className="text-oneshot-text-muted">Opponent:</span>
                  <span className="text-oneshot-text font-medium">{winData.opponent}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <MapPinIcon className="w-4 h-4 text-oneshot-text-muted" />
                  <span className="text-oneshot-text-muted">Venue:</span>
                  <span className="text-oneshot-text font-medium">{winData.venue}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <PoolIcons.Target className="w-4 h-4 text-oneshot-text-muted" />
                  <span className="text-oneshot-text-muted">Game:</span>
                  <span className="text-oneshot-text font-medium">{winData.gameType}</span>
                </div>
                {winData.rankChange && (
                  <div className="flex items-center space-x-2">
                    <FireIcon className="w-4 h-4 text-orange-500" />
                    <span className="text-oneshot-text-muted">Rank:</span>
                    <span className="text-oneshot-text font-medium">
                      #{winData.newRank} ({winData.rankChange > 0 ? '+' : ''}{winData.rankChange})
                    </span>
                  </div>
                )}
              </div>
            </PremiumCard>
          </div>

          {/* Media Upload */}
          <div className="p-6 border-b border-oneshot-border">
            <h3 className="text-lg font-semibold text-oneshot-text mb-4 flex items-center">
              <CameraIcon className="w-5 h-5 mr-2" />
              Add Media (Optional)
            </h3>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <AnimatedButton
                variant="outline"
                onClick={() => handleMediaSelect('photo')}
                className="flex items-center justify-center space-x-2 h-20"
              >
                <PhotoIcon className="w-6 h-6" />
                <span>Add Photo</span>
              </AnimatedButton>
              
              <AnimatedButton
                variant="outline"
                onClick={() => handleMediaSelect('video')}
                className="flex items-center justify-center space-x-2 h-20"
              >
                <VideoCameraIcon className="w-6 h-6" />
                <span>Add Video</span>
              </AnimatedButton>
            </div>

            {/* Media Preview */}
            <AnimatePresence>
              {selectedMedia.preview && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="relative"
                >
                  <div className="relative">
                    {selectedMedia.type === 'photo' ? (
                      <img 
                        src={selectedMedia.preview} 
                        alt="Selected photo"
                        className="w-full h-48 object-cover rounded-lg"
                      />
                    ) : (
                      <video 
                        src={selectedMedia.preview} 
                        controls
                        className="w-full h-48 object-cover rounded-lg"
                      />
                    )}
                    <AnimatedButton
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedMedia({ type: null, file: null, preview: null })}
                      className="absolute top-2 right-2 bg-black/50 text-white"
                    >
                      <XMarkIcon className="w-4 h-4" />
                    </AnimatedButton>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleFileChange(e, 'photo')}
              className="hidden"
            />
            <input
              ref={videoInputRef}
              type="file"
              accept="video/*"
              onChange={(e) => handleFileChange(e, 'video')}
              className="hidden"
            />
          </div>

          {/* Share Message */}
          <div className="p-6 border-b border-oneshot-border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-oneshot-text flex items-center">
                <ShareIcon className="w-5 h-5 mr-2" />
                Share Message
              </h3>
              <AnimatedButton
                variant="ghost"
                size="sm"
                onClick={copyToClipboard}
                className="text-oneshot-text-muted"
              >
                Copy
              </AnimatedButton>
            </div>
            
            <textarea
              value={shareMessage}
              onChange={(e) => setShareMessage(e.target.value)}
              className="w-full bg-oneshot-card border border-oneshot-border rounded-lg px-3 py-2 text-oneshot-text placeholder-oneshot-text-muted focus:outline-none focus:border-oneshot-primary resize-none"
              rows={4}
              maxLength={500}
              placeholder="Write your victory message..."
            />
            <div className="flex justify-between items-center mt-2">
              <div className="text-xs text-oneshot-text-muted">
                {shareMessage.length}/500 characters
              </div>
              <div className="text-xs text-oneshot-text-muted">
                Use hashtags to reach more people
              </div>
            </div>
          </div>

          {/* Share Platforms */}
          <div className="p-6">
            <h3 className="text-lg font-semibold text-oneshot-text mb-4 flex items-center">
              <SparklesIcon className="w-5 h-5 mr-2" />
              Share To
            </h3>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {sharePlatforms.map((platform) => (
                <AnimatedButton
                  key={platform.id}
                  variant={selectedPlatforms.includes(platform.id) ? 'primary' : 'outline'}
                  onClick={() => togglePlatform(platform.id)}
                  disabled={!platform.enabled}
                  className={`flex items-center space-x-2 p-3 h-auto ${
                    selectedPlatforms.includes(platform.id) 
                      ? 'bg-oneshot-primary text-black' 
                      : ''
                  }`}
                >
                  <div className={`w-6 h-6 rounded-full ${platform.color} flex items-center justify-center`}>
                    {platform.icon}
                  </div>
                  <span className="text-sm font-medium">{platform.name}</span>
                </AnimatedButton>
              ))}
            </div>

            {selectedPlatforms.length === 0 && (
              <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                <div className="flex items-center space-x-2">
                  <ExclamationTriangleIcon className="w-5 h-5 text-yellow-500" />
                  <span className="text-yellow-500 text-sm">
                    Please select at least one platform to share
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-oneshot-border bg-oneshot-card">
          <div className="flex space-x-3">
            <AnimatedButton
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              Cancel
            </AnimatedButton>
            <AnimatedButton
              variant="primary"
              onClick={handleShare}
              disabled={shareMutation.isPending || selectedPlatforms.length === 0}
              className="flex-1"
            >
              {shareMutation.isPending ? (
                <>
                  <PremiumLoadingSpinner size="sm" />
                  <span className="ml-2">Sharing...</span>
                </>
              ) : (
                <>
                  <ShareSolidIcon className="w-4 h-4 mr-2" />
                  Share Victory
                </>
              )}
            </AnimatedButton>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ShareYourWin;
