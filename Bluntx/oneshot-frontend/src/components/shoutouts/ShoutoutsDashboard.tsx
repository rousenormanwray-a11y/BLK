import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Microphone, 
  MicrophoneSlash,
  Play, 
  Pause, 
  Stop,
  Heart,
  Bookmark,
  Share,
  MessageCircle,
  Eye,
  Crown,
  Star,
  Plus,
  ArrowsClockwise,
  Filter,
  Search,
  Trash,
  Flag,
  VolumeHigh,
  VolumeX,
  Timer,
  Coins,
  Trophy,
  Fire,
  Sparkle
} from 'phosphor-react';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumTypography,
  PremiumLoadingSpinner,
  PremiumBadge,
  PremiumModal,
  PremiumProgressBar
} from '../ui';
import { 
  shoutoutsService, 
  Shoutout, 
  ShoutoutComment,
  ShoutoutStats,
  AudioRecording
} from '../../services/shoutoutsService';

interface ShoutoutsDashboardProps {
  className?: string;
}

const ShoutoutsDashboard: React.FC<ShoutoutsDashboardProps> = ({
  className = ''
}) => {
  const [activeTab, setActiveTab] = useState<'create' | 'feed' | 'my-shoutouts' | 'trending'>('create');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Data states
  const [shoutouts, setShoutouts] = useState<Shoutout[]>([]);
  const [myShoutouts, setMyShoutouts] = useState<Shoutout[]>([]);
  const [trendingShoutouts, setTrendingShoutouts] = useState<Shoutout[]>([]);
  const [stats, setStats] = useState<ShoutoutStats | null>(null);
  
  // Recording states
  const [isRecording, setIsRecording] = useState(false);
  const [recording, setRecording] = useState<AudioRecording | null>(null);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);
  
  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showShoutoutModal, setShowShoutoutModal] = useState(false);
  const [selectedShoutout, setSelectedShoutout] = useState<Shoutout | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Create states
  const [createData, setCreateData] = useState({
    title: '',
    description: '',
    category: 'celebration',
    tags: [] as string[]
  });
  const [newTag, setNewTag] = useState('');

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Load data
  useEffect(() => {
    loadDashboardData();
  }, []);

  // Recording timer
  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setRecordingDuration(prev => prev + 0.1);
      }, 100);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRecording]);

  const loadDashboardData = async () => {
    setIsLoading(true);
    setError('');

    try {
      const [shoutoutsData, myShoutoutsData, trendingData, statsData] = await Promise.all([
        shoutoutsService.getShoutouts({ limit: 20, sortBy: 'newest' }),
        shoutoutsService.getUserShoutouts('current-user'), // Would get from auth context
        shoutoutsService.getTrendingShoutouts(),
        shoutoutsService.getShoutoutStats()
      ]);

      setShoutouts(shoutoutsData.shoutouts);
      setMyShoutouts(myShoutoutsData);
      setTrendingShoutouts(trendingData);
      setStats(statsData);
    } catch (error) {
      console.error('Dashboard data load error:', error);
      setError('Failed to load shoutouts data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartRecording = async () => {
    const result = await shoutoutsService.startRecording();
    
    if (result.success) {
      setIsRecording(true);
      setRecordingDuration(0);
      setError('');
    } else {
      setError(result.message || 'Failed to start recording');
    }
  };

  const handleStopRecording = async () => {
    const result = await shoutoutsService.stopRecording();
    
    if (result.success && result.recording) {
      setIsRecording(false);
      setRecording(result.recording);
      setShowCreateModal(true);
    } else {
      setError(result.message || 'Failed to stop recording');
      setIsRecording(false);
    }
  };

  const handlePlayRecording = () => {
    if (recording && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const handleCreateShoutout = async () => {
    if (!recording) return;

    setIsProcessing(true);
    setError('');

    try {
      const result = await shoutoutsService.createShoutout({
        audioBlob: recording.blob,
        title: createData.title,
        description: createData.description,
        category: createData.category,
        tags: createData.tags
      });

      if (result.success) {
        alert('Shoutout created successfully!');
        setShowCreateModal(false);
        setRecording(null);
        setCreateData({
          title: '',
          description: '',
          category: 'celebration',
          tags: []
        });
        await loadDashboardData(); // Refresh data
      } else {
        setError(result.message || 'Failed to create shoutout');
      }
    } catch (error) {
      console.error('Shoutout creation error:', error);
      setError('Failed to create shoutout');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleToggleLike = async (shoutoutId: string) => {
    try {
      const result = await shoutoutsService.toggleLike(shoutoutId);
      
      if (result.success) {
        // Update local state
        setShoutouts(prev => prev.map(s => 
          s.id === shoutoutId 
            ? { ...s, isLiked: result.isLiked, likes: result.likesCount }
            : s
        ));
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const handleToggleBookmark = async (shoutoutId: string) => {
    try {
      const result = await shoutoutsService.toggleBookmark(shoutoutId);
      
      if (result.success) {
        // Update local state
        setShoutouts(prev => prev.map(s => 
          s.id === shoutoutId 
            ? { ...s, isBookmarked: result.isBookmarked }
            : s
        ));
      }
    } catch (error) {
      console.error('Error toggling bookmark:', error);
    }
  };

  const addTag = () => {
    if (newTag.trim() && createData.tags.length < 5) {
      setCreateData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }));
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setCreateData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const renderCreateTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3" className="text-center">Create Shoutout</PremiumTypography>

      {/* Recording Section */}
      <GlassCard className="p-8">
        <div className="text-center space-y-6">
          <div className="w-32 h-32 mx-auto bg-oneshot-primary/20 rounded-full flex items-center justify-center">
            <Microphone size={48} className="text-oneshot-primary" />
          </div>

          <div>
            <PremiumTypography variant="h4" className="mb-2">
              {isRecording ? 'Recording...' : 'Ready to Record'}
            </PremiumTypography>
            <PremiumTypography variant="body" color="muted">
              {isRecording 
                ? `Recording: ${shoutoutsService.formatDuration(recordingDuration)}`
                : 'Tap to start recording your shoutout (max 15 seconds)'
              }
            </PremiumTypography>
          </div>

          {/* Recording Timer */}
          {isRecording && (
            <div className="flex items-center justify-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
              <PremiumTypography variant="h4" className="text-red-500">
                {shoutoutsService.formatDuration(recordingDuration)}
              </PremiumTypography>
            </div>
          )}

          {/* Recording Controls */}
          <div className="flex justify-center space-x-4">
            {!isRecording ? (
              <AnimatedButton
                onClick={handleStartRecording}
                className="px-8 py-4"
                disabled={recordingDuration >= 15}
              >
                <Microphone size={20} className="mr-2" />
                Start Recording
              </AnimatedButton>
            ) : (
              <AnimatedButton
                onClick={handleStopRecording}
                variant="outline"
                className="px-8 py-4"
              >
                <Stop size={20} className="mr-2" />
                Stop Recording
              </AnimatedButton>
            )}
          </div>

          {/* Cost Info */}
          <div className="p-4 bg-oneshot-warning/10 border border-oneshot-warning/20 rounded-lg">
            <PremiumTypography variant="body" className="text-oneshot-warning">
              💰 Cost: {shoutoutsService.formatCurrency(50000)} per shoutout
            </PremiumTypography>
          </div>
        </div>
      </GlassCard>

      {/* Recording Preview */}
      {recording && (
        <GlassCard className="p-6">
          <PremiumTypography variant="h4" className="mb-4">Recording Preview</PremiumTypography>
          
          <div className="flex items-center space-x-4">
            <AnimatedButton
              onClick={handlePlayRecording}
              variant="outline"
              size="sm"
            >
              {isPlaying ? <Pause size={16} /> : <Play size={16} />}
            </AnimatedButton>
            
            <div className="flex-1">
              <PremiumTypography variant="body">
                Duration: {shoutoutsService.formatDuration(recording.duration)}
              </PremiumTypography>
              {recording.transcript && (
                <PremiumTypography variant="caption" color="muted">
                  Transcript: {recording.transcript}
                </PremiumTypography>
              )}
            </div>
          </div>

          <audio
            ref={audioRef}
            src={recording.url}
            onEnded={() => setIsPlaying(false)}
            onPause={() => setIsPlaying(false)}
            onPlay={() => setIsPlaying(true)}
            className="hidden"
          />
        </GlassCard>
      )}
    </div>
  );

  const renderFeedTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">Shoutouts Feed</PremiumTypography>
        <div className="flex items-center space-x-3">
          <PremiumBadge variant="info">
            {shoutouts.length} Shoutouts
          </PremiumBadge>
          <AnimatedButton onClick={loadDashboardData} variant="outline">
            <Refresh size={20} className="mr-2" />
            Refresh
          </AnimatedButton>
        </div>
      </div>

      <div className="space-y-4">
        {shoutouts.map((shoutout) => (
          <GlassCard key={shoutout.id} className="p-6">
            <div className="space-y-4">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                    <Microphone size={20} className="text-oneshot-primary" />
                  </div>
                  <div>
                    <PremiumTypography variant="h4">{shoutout.username}</PremiumTypography>
                    <PremiumTypography variant="caption" color="muted">
                      {new Date(shoutout.createdAt).toLocaleDateString()}
                    </PremiumTypography>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {shoutout.isHypeKing && (
                    <PremiumBadge variant="warning">
                      <Crown size={16} className="mr-1" />
                      Hype King
                    </PremiumBadge>
                  )}
                  {shoutout.goldenBorder && (
                    <PremiumBadge variant="success">
                      <Star size={16} className="mr-1" />
                      Golden
                    </PremiumBadge>
                  )}
                </div>
              </div>

              {/* Content */}
              <div>
                <PremiumTypography variant="h5" className="mb-2">
                  {shoutout.title}
                </PremiumTypography>
                {shoutout.description && (
                  <PremiumTypography variant="body" color="muted" className="mb-3">
                    {shoutout.description}
                  </PremiumTypography>
                )}
                
                {/* Category and Tags */}
                <div className="flex items-center space-x-2 mb-3">
                  <PremiumBadge 
                    variant="default"
                    style={{ backgroundColor: shoutoutsService.getCategoryColor(shoutout.category) }}
                  >
                    {shoutoutsService.getCategoryDisplay(shoutout.category)}
                  </PremiumBadge>
                  {shoutout.tags.map((tag, index) => (
                    <PremiumBadge key={index} variant="outline">
                      #{tag}
                    </PremiumBadge>
                  ))}
                </div>
              </div>

              {/* Audio Player */}
              <div className="flex items-center space-x-4 p-4 bg-oneshot-bg rounded-lg">
                <AnimatedButton
                  onClick={() => {
                    // Play audio logic
                  }}
                  variant="outline"
                  size="sm"
                >
                  <Play size={16} />
                </AnimatedButton>
                
                <div className="flex-1">
                  <PremiumTypography variant="body">
                    {shoutoutsService.formatDuration(shoutout.audioDuration)}
                  </PremiumTypography>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <AnimatedButton
                    onClick={() => handleToggleLike(shoutout.id)}
                    variant={shoutout.isLiked ? "default" : "outline"}
                    size="sm"
                  >
                    <Heart size={16} className={`mr-1 ${shoutout.isLiked ? 'text-red-500' : ''}`} />
                    {shoutout.likes}
                  </AnimatedButton>
                  
                  <AnimatedButton
                    onClick={() => handleToggleBookmark(shoutout.id)}
                    variant={shoutout.isBookmarked ? "default" : "outline"}
                    size="sm"
                  >
                    <Bookmark size={16} className={`mr-1 ${shoutout.isBookmarked ? 'text-oneshot-primary' : ''}`} />
                  </AnimatedButton>
                  
                  <AnimatedButton variant="outline" size="sm">
                    <Share size={16} className="mr-1" />
                    {shoutout.shares}
                  </AnimatedButton>
                  
                  <AnimatedButton variant="outline" size="sm">
                    <MessageCircle size={16} className="mr-1" />
                    {shoutout.comments}
                  </AnimatedButton>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Eye size={16} className="text-oneshot-text-muted" />
                  <PremiumTypography variant="caption" color="muted">
                    {shoutout.views}
                  </PremiumTypography>
                </div>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderMyShoutoutsTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">My Shoutouts</PremiumTypography>
        <div className="flex items-center space-x-3">
          <PremiumBadge variant="info">
            {myShoutouts.length} Shoutouts
          </PremiumBadge>
          <AnimatedButton onClick={loadDashboardData} variant="outline">
            <Refresh size={20} className="mr-2" />
            Refresh
          </AnimatedButton>
        </div>
      </div>

      <div className="space-y-4">
        {myShoutouts.map((shoutout) => (
          <GlassCard key={shoutout.id} className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                  <Microphone size={24} className="text-oneshot-primary" />
                </div>
                <div>
                  <PremiumTypography variant="h4">{shoutout.title}</PremiumTypography>
                  <PremiumTypography variant="body" color="muted">
                    {new Date(shoutout.createdAt).toLocaleDateString()}
                  </PremiumTypography>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <PremiumBadge 
                  variant={shoutout.status === 'active' ? 'success' : 'warning'}
                >
                  {shoutout.status}
                </PremiumBadge>
                
                <AnimatedButton variant="outline" size="sm">
                  <Trash size={16} />
                </AnimatedButton>
              </div>
            </div>
            
            <div className="mt-4 flex items-center space-x-4">
              <div className="flex items-center space-x-1">
                <Heart size={16} className="text-red-500" />
                <span className="text-sm">{shoutout.likes}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Eye size={16} className="text-oneshot-text-muted" />
                <span className="text-sm">{shoutout.views}</span>
              </div>
              <div className="flex items-center space-x-1">
                <MessageCircle size={16} className="text-oneshot-text-muted" />
                <span className="text-sm">{shoutout.comments}</span>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderTrendingTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">Trending Shoutouts</PremiumTypography>

      <div className="space-y-4">
        {trendingShoutouts.map((shoutout) => (
          <GlassCard key={shoutout.id} className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-oneshot-warning/20 rounded-full flex items-center justify-center">
                  <Fire size={24} className="text-oneshot-warning" />
                </div>
                <div>
                  <PremiumTypography variant="h4">{shoutout.title}</PremiumTypography>
                  <PremiumTypography variant="body" color="muted">
                    by {shoutout.username}
                  </PremiumTypography>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <PremiumBadge variant="warning">
                  <Trophy size={16} className="mr-1" />
                  Trending
                </PremiumBadge>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <PremiumLoadingSpinner size="lg" />
        <span className="ml-3 text-oneshot-text-muted">Loading shoutouts...</span>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Tab Navigation */}
      <div className="flex justify-center">
        <div className="flex bg-oneshot-card rounded-lg p-1">
          {[
            { id: 'create', label: 'Create', icon: <Plus size={20} /> },
            { id: 'feed', label: 'Feed', icon: <Microphone size={20} /> },
            { id: 'my-shoutouts', label: 'My Shoutouts', icon: <Bookmark size={20} /> },
            { id: 'trending', label: 'Trending', icon: <Fire size={20} /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center px-6 py-3 rounded-md transition-all ${
                activeTab === tab.id
                  ? 'bg-oneshot-primary text-oneshot-bg'
                  : 'text-oneshot-text-muted hover:text-oneshot-text'
              }`}
            >
              {tab.icon}
              <span className="ml-2">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'create' && renderCreateTab()}
          {activeTab === 'feed' && renderFeedTab()}
          {activeTab === 'my-shoutouts' && renderMyShoutoutsTab()}
          {activeTab === 'trending' && renderTrendingTab()}
        </motion.div>
      </AnimatePresence>

      {/* Create Modal */}
      <PremiumModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create Shoutout"
      >
        {recording && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Title *</label>
              <input
                type="text"
                value={createData.title}
                onChange={(e) => setCreateData(prev => ({ ...prev, title: e.target.value }))}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                placeholder="Enter shoutout title"
                maxLength={100}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Description</label>
              <textarea
                value={createData.description}
                onChange={(e) => setCreateData(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                placeholder="Describe your shoutout..."
                maxLength={500}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Category</label>
              <select
                value={createData.category}
                onChange={(e) => setCreateData(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
              >
                {shoutoutsService.getAvailableCategories().map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Tags (max 5)</label>
              <div className="flex space-x-2 mb-2">
                <input
                  type="text"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addTag()}
                  className="flex-1 px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                  placeholder="Add a tag"
                  maxLength={20}
                />
                <AnimatedButton onClick={addTag} disabled={!newTag.trim() || createData.tags.length >= 5}>
                  <Plus size={16} />
                </AnimatedButton>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {createData.tags.map((tag, index) => (
                  <PremiumBadge key={index} variant="outline" className="flex items-center space-x-1">
                    <span>#{tag}</span>
                    <button onClick={() => removeTag(tag)}>
                      <Trash size={12} />
                    </button>
                  </PremiumBadge>
                ))}
              </div>
            </div>

            <div className="flex space-x-3">
              <AnimatedButton
                onClick={handleCreateShoutout}
                disabled={isProcessing || !createData.title.trim()}
                className="flex-1"
              >
                {isProcessing ? (
                  <>
                    <PremiumLoadingSpinner size="sm" className="mr-2" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Microphone size={20} className="mr-2" />
                    Create Shoutout ({shoutoutsService.formatCurrency(50000)})
                  </>
                )}
              </AnimatedButton>
              
              <AnimatedButton
                onClick={() => setShowCreateModal(false)}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </AnimatedButton>
            </div>
          </div>
        )}
      </PremiumModal>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-center">
          {error}
        </div>
      )}
    </div>
  );
};

export default ShoutoutsDashboard;
