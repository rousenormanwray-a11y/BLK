import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Microphone,
  MicrophoneSlash,
  Play,
  Pause,
  Stop,
  Send,
  Crown,
  Star,
  Users,
  Clock,
  VolumeHigh,
  VolumeX,
  Waveform,
  CheckCircle,
  XCircle,
  WarningCircle,
  Gift,
  Trophy,
  Sparkle,
  Heart,
  Share,
  MessageCircle
} from 'phosphor-react';
import {
  GlassCard,
  AnimatedButton,
  PremiumTypography,
  PremiumLoadingSpinner,
  SuccessAnimation,
  ErrorAnimation,
  PageTransition
} from '../ui';
import { apiService } from '../../services/api';

interface ShoutoutData {
  target_user_id: string;
  message?: string;
  audio_file?: File;
  audio_duration?: number;
}

interface ShoutoutStats {
  shoutouts_given: number;
  shoutouts_received: number;
  total_spent: number;
  has_hype_king_badge: boolean;
  hype_king_progress: number;
  hype_king_threshold: number;
}

interface ShoutoutPost {
  id: string;
  user: {
    id: string;
    username: string;
    name: string;
    avatar?: string;
  };
  target_user: {
    id: string;
    username: string;
    name: string;
    avatar?: string;
  };
  message?: string;
  audio_url?: string;
  audio_duration?: number;
  created_at: string;
  is_premium: boolean;
  premium_type: string;
}

const ShoutoutSystem: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'create' | 'feed' | 'history' | 'stats'>('create');
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form data
  const [shoutoutData, setShoutoutData] = useState<ShoutoutData>({
    target_user_id: '',
    message: ''
  });

  // Stats and data
  const [stats, setStats] = useState<ShoutoutStats | null>(null);
  const [feedPosts, setFeedPosts] = useState<ShoutoutPost[]>([]);
  const [history, setHistory] = useState<ShoutoutPost[]>([]);

  // Audio refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Load data on component mount
  useEffect(() => {
    loadStats();
    loadFeedPosts();
    loadHistory();
  }, []);

  const loadStats = async () => {
    try {
      const response = await apiService.get('/shoutouts/stats');
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      console.error('Failed to load shoutout stats:', error);
    }
  };

  const loadFeedPosts = async () => {
    try {
      const response = await apiService.get('/shoutouts/feed');
      if (response.data.success) {
        setFeedPosts(response.data.data);
      }
    } catch (error) {
      console.error('Failed to load shoutout feed:', error);
    }
  };

  const loadHistory = async () => {
    try {
      const response = await apiService.get('/shoutouts/history');
      if (response.data.success) {
        setHistory(response.data.data);
      }
    } catch (error) {
      console.error('Failed to load shoutout history:', error);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      const chunks: BlobPart[] = [];
      mediaRecorder.ondataavailable = (event) => {
        chunks.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingDuration(0);

      // Start duration timer
      recordingIntervalRef.current = setInterval(() => {
        setRecordingDuration(prev => {
          if (prev >= 15) {
            stopRecording();
            return 15;
          }
          return prev + 1;
        });
      }, 1000);

    } catch (error) {
      console.error('Failed to start recording:', error);
      setError('Failed to access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
        recordingIntervalRef.current = null;
      }
    }
  };

  const playAudio = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const handleSubmit = async () => {
    if (!shoutoutData.target_user_id) {
      setError('Please select a user to send shoutout to');
      return;
    }

    if (!shoutoutData.message && !audioBlob) {
      setError('Please add a message or record audio');
      return;
    }

    try {
      setIsLoading(true);
      setError('');

      const formData = new FormData();
      formData.append('target_user_id', shoutoutData.target_user_id);
      if (shoutoutData.message) {
        formData.append('message', shoutoutData.message);
      }
      if (audioBlob) {
        formData.append('audio_file', audioBlob, 'shoutout.webm');
        formData.append('audio_duration', recordingDuration.toString());
      }

      const response = await apiService.post('/shoutouts/create', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.success) {
        setSuccess('Shoutout sent successfully!');
        setShoutoutData({ target_user_id: '', message: '' });
        setAudioBlob(null);
        setAudioUrl(null);
        setRecordingDuration(0);
        
        // Refresh data
        loadStats();
        loadFeedPosts();
        loadHistory();
      } else {
        setError(response.data.message);
      }
    } catch (error: any) {
      console.error('Failed to send shoutout:', error);
      setError(error.response?.data?.message || 'Failed to send shoutout');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgressPercentage = () => {
    return stats ? (stats.hype_king_progress / stats.hype_king_threshold) * 100 : 0;
  };

  return (
    <PageTransition>
      <div className="min-h-screen bg-oneshot-bg p-4">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header */}
          <div className="text-center">
            <PremiumTypography variant="h1" className="text-4xl font-bold mb-2">
              Shoutouts
            </PremiumTypography>
            <PremiumTypography variant="body" className="text-oneshot-text-muted">
              Send 15-second audio messages with golden border feed posts! ₦500 per shoutout.
            </PremiumTypography>
          </div>

          {/* Tabs */}
          <div className="flex space-x-1 bg-oneshot-card rounded-lg p-1">
            {[
              { id: 'create', label: 'Create Shoutout', icon: Microphone },
              { id: 'feed', label: 'Shoutout Feed', icon: MessageCircle },
              { id: 'history', label: 'My History', icon: Clock },
              { id: 'stats', label: 'Statistics', icon: Trophy }
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id as any)}
                className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-md transition-colors ${
                  activeTab === id
                    ? 'bg-oneshot-primary text-oneshot-bg'
                    : 'text-oneshot-text-muted hover:text-oneshot-text hover:bg-oneshot-bg'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="font-medium">{label}</span>
              </button>
            ))}
          </div>

          {/* Create Shoutout Tab */}
          {activeTab === 'create' && (
            <GlassCard className="p-6">
              <div className="space-y-6">
                {/* Target User Selection */}
                <div>
                  <PremiumTypography variant="h3" className="text-lg font-semibold mb-3">
                    Send Shoutout To
                  </PremiumTypography>
                  <input
                    type="text"
                    placeholder="Search for username..."
                    value={shoutoutData.target_user_id}
                    onChange={(e) => setShoutoutData(prev => ({ ...prev, target_user_id: e.target.value }))}
                    className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                  />
                </div>

                {/* Message */}
                <div>
                  <PremiumTypography variant="h3" className="text-lg font-semibold mb-3">
                    Message (Optional)
                  </PremiumTypography>
                  <textarea
                    placeholder="Add a message to your shoutout..."
                    value={shoutoutData.message}
                    onChange={(e) => setShoutoutData(prev => ({ ...prev, message: e.target.value }))}
                    className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none h-24 resize-none"
                    maxLength={500}
                  />
                  <div className="text-right text-sm text-oneshot-text-muted mt-1">
                    {shoutoutData.message?.length || 0}/500
                  </div>
                </div>

                {/* Audio Recording */}
                <div>
                  <PremiumTypography variant="h3" className="text-lg font-semibold mb-3">
                    Audio Message (15 seconds max)
                  </PremiumTypography>
                  
                  <div className="bg-oneshot-bg rounded-lg p-6 text-center">
                    {!isRecording && !audioBlob && (
                      <div className="space-y-4">
                        <Microphone className="w-12 h-12 text-oneshot-text-muted mx-auto" />
                        <PremiumTypography variant="body" className="text-oneshot-text-muted">
                          Record a 15-second audio message
                        </PremiumTypography>
                        <AnimatedButton
                          onClick={startRecording}
                          className="px-6 py-3"
                          variant="primary"
                        >
                          <Microphone className="w-5 h-5 mr-2" />
                          Start Recording
                        </AnimatedButton>
                      </div>
                    )}

                    {isRecording && (
                      <div className="space-y-4">
                        <div className="flex items-center justify-center space-x-4">
                          <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse" />
                          <PremiumTypography variant="h3" className="text-2xl font-bold text-red-500">
                            {formatDuration(recordingDuration)}
                          </PremiumTypography>
                        </div>
                        <Waveform className="w-16 h-16 text-red-500 mx-auto animate-pulse" />
                        <AnimatedButton
                          onClick={stopRecording}
                          className="px-6 py-3"
                          variant="secondary"
                        >
                          <Stop className="w-5 h-5 mr-2" />
                          Stop Recording
                        </AnimatedButton>
                      </div>
                    )}

                    {audioBlob && !isRecording && (
                      <div className="space-y-4">
                        <div className="flex items-center justify-center space-x-4">
                          <VolumeHigh className="w-6 h-6 text-oneshot-primary" />
                          <PremiumTypography variant="body" className="text-oneshot-text">
                            {formatDuration(recordingDuration)} recorded
                          </PremiumTypography>
                        </div>
                        <div className="flex items-center justify-center space-x-3">
                          <AnimatedButton
                            onClick={playAudio}
                            className="px-4 py-2"
                            variant="secondary"
                          >
                            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                          </AnimatedButton>
                          <AnimatedButton
                            onClick={() => {
                              setAudioBlob(null);
                              setAudioUrl(null);
                              setRecordingDuration(0);
                            }}
                            className="px-4 py-2"
                            variant="secondary"
                          >
                            <XCircle className="w-4 h-4" />
                          </AnimatedButton>
                        </div>
                        <audio
                          ref={audioRef}
                          src={audioUrl || undefined}
                          onEnded={() => setIsPlaying(false)}
                          onPlay={() => setIsPlaying(true)}
                          onPause={() => setIsPlaying(false)}
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Submit Button */}
                <div className="text-center">
                  <AnimatedButton
                    onClick={handleSubmit}
                    disabled={isLoading || (!shoutoutData.message && !audioBlob)}
                    className="w-full py-4 text-lg font-bold"
                    variant="primary"
                  >
                    {isLoading ? (
                      <div className="flex items-center space-x-2">
                        <PremiumLoadingSpinner size="sm" />
                        <span>Sending Shoutout...</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2">
                        <Send className="w-5 h-5" />
                        <span>Send Shoutout (₦500)</span>
                      </div>
                    )}
                  </AnimatedButton>
                </div>
              </div>
            </GlassCard>
          )}

          {/* Shoutout Feed Tab */}
          {activeTab === 'feed' && (
            <div className="space-y-4">
              {feedPosts.map((post) => (
                <GlassCard key={post.id} className="p-6 border-2 border-yellow-400/30">
                  <div className="flex items-start space-x-4">
                    <img
                      src={post.user.avatar || '/default-avatar.png'}
                      alt={post.user.name}
                      className="w-12 h-12 rounded-full"
                    />
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <PremiumTypography variant="body" className="font-semibold">
                          {post.user.name}
                        </PremiumTypography>
                        <span className="text-oneshot-text-muted">shouted out</span>
                        <PremiumTypography variant="body" className="font-semibold text-yellow-400">
                          {post.target_user.name}
                        </PremiumTypography>
                        <Crown className="w-4 h-4 text-yellow-400" />
                      </div>
                      
                      {post.message && (
                        <PremiumTypography variant="body" className="mb-3">
                          {post.message}
                        </PremiumTypography>
                      )}

                      {post.audio_url && (
                        <div className="flex items-center space-x-3 mb-3">
                          <AnimatedButton
                            onClick={() => {
                              const audio = new Audio(post.audio_url);
                              audio.play();
                            }}
                            className="px-4 py-2"
                            variant="secondary"
                          >
                            <Play className="w-4 h-4 mr-2" />
                            Play Audio ({post.audio_duration}s)
                          </AnimatedButton>
                        </div>
                      )}

                      <div className="flex items-center space-x-4 text-sm text-oneshot-text-muted">
                        <span>{new Date(post.created_at).toLocaleString()}</span>
                        <div className="flex items-center space-x-1">
                          <Heart className="w-4 h-4" />
                          <span>0</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Share className="w-4 h-4" />
                          <span>0</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}

          {/* Statistics Tab */}
          {activeTab === 'stats' && stats && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <GlassCard className="p-6">
                <PremiumTypography variant="h3" className="text-xl font-bold mb-4">
                  Your Shoutout Stats
                </PremiumTypography>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Shoutouts Given:</span>
                    <span className="font-semibold">{stats.shoutouts_given}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shoutouts Received:</span>
                    <span className="font-semibold">{stats.shoutouts_received}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Spent:</span>
                    <span className="font-semibold">₦{stats.total_spent.toLocaleString()}</span>
                  </div>
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <PremiumTypography variant="h3" className="text-xl font-bold mb-4">
                  Hype King Progress
                </PremiumTypography>
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <Crown className="w-6 h-6 text-yellow-400" />
                    <span className="font-semibold">
                      {stats.has_hype_king_badge ? 'Hype King Badge Earned!' : 'Progress to Hype King'}
                    </span>
                  </div>
                  <div className="w-full bg-oneshot-bg rounded-full h-3">
                    <div
                      className="bg-gradient-to-r from-yellow-400 to-yellow-600 h-3 rounded-full transition-all duration-300"
                      style={{ width: `${getProgressPercentage()}%` }}
                    />
                  </div>
                  <div className="text-center text-sm text-oneshot-text-muted">
                    {stats.hype_king_progress} / {stats.hype_king_threshold} shoutouts received
                  </div>
                </div>
              </GlassCard>
            </div>
          )}

          {/* Error/Success Messages */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <ErrorAnimation message={error} />
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {success && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <SuccessAnimation message={success} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </PageTransition>
  );
};

export default ShoutoutSystem;

