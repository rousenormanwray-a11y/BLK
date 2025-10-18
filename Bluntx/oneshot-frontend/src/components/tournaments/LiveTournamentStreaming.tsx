import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, ArrowsOutSimple, ChatCircle, Eye, SpeakerHigh, SpeakerX, Timer, TrendUp, VideoCamera, XCircle, Megaphone, ChartBar } from 'phosphor-react';
import { apiService } from '../../services/api';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard, 
  PremiumBadge,
  PremiumLoadingSpinner 
} from '../ui';

interface StreamCommentary {
  id: string;
  commentator: string;
  message: string;
  timestamp: string;
  type: 'play_by_play' | 'analysis' | 'fun_fact' | 'prediction';
}

interface StreamChat {
  id: string;
  user: string;
  message: string;
  timestamp: string;
  is_moderator: boolean;
  is_subscriber: boolean;
}

interface LiveMatch {
  id: string;
  player1: {
    name: string;
    avatar: string;
    score: number;
    skill_level: string;
  };
  player2: {
    name: string;
    avatar: string;
    score: number;
    skill_level: string;
  };
  status: 'waiting' | 'active' | 'break' | 'completed';
  current_break: number;
  total_breaks: number;
  table_id: string;
  game_type: string;
  estimated_duration: number;
  start_time: string;
}

interface TournamentStream {
  id: string;
  tournament_name: string;
  current_match: LiveMatch;
  viewers: number;
  peak_viewers: number;
  stream_quality: '480p' | '720p' | '1080p' | '4k';
  chat_enabled: boolean;
  commentary_enabled: boolean;
  stream_url: string;
  thumbnail_url: string;
  is_live: boolean;
  start_time: string;
  end_time?: string;
  statistics: {
    total_watch_time: number;
    average_viewer_retention: number;
    chat_messages: number;
    shares: number;
    likes: number;
  };
}

const LiveTournamentStreaming: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'stream' | 'chat' | 'commentary' | 'stats'>('stream');
  const [selectedStream, setSelectedStream] = useState<TournamentStream | null>(null);
  const [chatMessage, setChatMessage] = useState('');
  const [showChat, setShowChat] = useState(true);
  const [showCommentary, setShowCommentary] = useState(true);
  const [streamQuality, setStreamQuality] = useState<'480p' | '720p' | '1080p' | '4k'>('720p');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(80);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [showControls, setShowControls] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  // Fetch live streams
  const { data: streams, isLoading } = useQuery({
    queryKey: ['tournament-streams'],
    queryFn: async () => {
      const response = await apiService.get('/tournaments/streams');
      return response.data || [];
    },
    refetchInterval: 5000 // Refresh every 5 seconds
  });

  // Fetch stream chat
  const { data: chatMessages } = useQuery({
    queryKey: ['stream-chat', selectedStream?.id],
    queryFn: async () => {
      if (!selectedStream) return [];
      const response = await apiService.get(`/tournaments/streams/${selectedStream.id}/chat`);
      return response.data || [];
    },
    enabled: !!selectedStream,
    refetchInterval: 2000 // Refresh every 2 seconds
  });

  // Fetch stream commentary
  const { data: commentary } = useQuery({
    queryKey: ['stream-commentary', selectedStream?.id],
    queryFn: async () => {
      if (!selectedStream) return [];
      const response = await apiService.get(`/tournaments/streams/${selectedStream.id}/commentary`);
      return response.data || [];
    },
    enabled: !!selectedStream,
    refetchInterval: 3000 // Refresh every 3 seconds
  });

  // Send chat message mutation
  const sendChatMutation = useMutation({
    mutationFn: ({ streamId, message }: { streamId: string, message: string }) => 
      apiService.post(`/tournaments/streams/${streamId}/chat`, { message }),
    onSuccess: () => {
      setChatMessage('');
      queryClient.invalidateQueries({ queryKey: ['stream-chat'] });
    }
  });

  // Toggle stream settings mutation
  const updateStreamMutation = useMutation({
    mutationFn: ({ streamId, data }: { streamId: string, data: any }) => 
      apiService.put(`/tournaments/streams/${streamId}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tournament-streams'] });
    }
  });

  const handleSendChat = () => {
    if (chatMessage.trim() && selectedStream) {
      sendChatMutation.mutate({ streamId: selectedStream.id, message: chatMessage });
    }
  };

  const handleToggleChat = () => {
    setShowChat(!showChat);
    updateStreamMutation.mutate({
      streamId: selectedStream!.id,
      data: { chat_enabled: !showChat }
    });
  };

  const handleToggleCommentary = () => {
    setShowCommentary(!showCommentary);
    updateStreamMutation.mutate({
      streamId: selectedStream!.id,
      data: { commentary_enabled: !showCommentary }
    });
  };

  const handleQualityChange = (quality: '480p' | '720p' | '1080p' | '4k') => {
    setStreamQuality(quality);
    updateStreamMutation.mutate({
      streamId: selectedStream!.id,
      data: { stream_quality: quality }
    });
  };

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const handleMute = () => {
    setIsMuted(!isMuted);
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
    }
  };

  const handleVolumeChange = (newVolume: number) => {
    setVolume(newVolume);
    if (videoRef.current) {
      videoRef.current.volume = newVolume / 100;
    }
  };

  const handlePlaybackSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatViewerCount = (count: number) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toString();
  };

  const renderStreamPlayer = () => (
    <div className="relative">
      <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
        {/* VideoCamera Player */}
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          poster={selectedStream?.thumbnail_url}
          controls={false}
          autoPlay
          muted={isMuted}
          onMouseEnter={() => setShowControls(true)}
          onMouseLeave={() => setShowControls(false)}
        >
          <source src={selectedStream?.stream_url} type="video/mp4" />
        </video>

        {/* Live Indicator */}
        <div className="absolute top-4 left-4 flex items-center space-x-2">
          <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
          <span className="text-white font-semibold bg-red-500/80 px-2 py-1 rounded text-sm">
            LIVE
          </span>
        </div>

        {/* Viewer Count */}
        <div className="absolute top-4 right-4 flex items-center space-x-2">
          <Eye className="w-4 h-4 text-white" />
          <span className="text-white font-semibold bg-black/50 px-2 py-1 rounded text-sm">
            {formatViewerCount(selectedStream?.viewers || 0)}
          </span>
        </div>

        {/* Stream Controls */}
        {showControls && (
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button
                  onClick={handleMute}
                  className="text-white hover:text-gray-300"
                >
                  {isMuted ? <SpeakerX className="w-5 h-5" /> : <SpeakerHigh className="w-5 h-5" />}
                </button>
                
                <div className="flex items-center space-x-2">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={volume}
                    onChange={(e) => handleVolumeChange(parseInt(e.target.value))}
                    className="w-20"
                  />
                  <span className="text-white text-sm">{volume}%</span>
                </div>

                <select
                  value={playbackSpeed}
                  onChange={(e) => handlePlaybackSpeedChange(parseFloat(e.target.value))}
                  className="bg-gray-800 text-white px-2 py-1 rounded text-sm"
                >
                  <option value={0.5}>0.5x</option>
                  <option value={0.75}>0.75x</option>
                  <option value={1}>1x</option>
                  <option value={1.25}>1.25x</option>
                  <option value={1.5}>1.5x</option>
                  <option value={2}>2x</option>
                </select>
              </div>

              <div className="flex items-center space-x-4">
                <select
                  value={streamQuality}
                  onChange={(e) => handleQualityChange(e.target.value as any)}
                  className="bg-gray-800 text-white px-2 py-1 rounded text-sm"
                >
                  <option value="480p">480p</option>
                  <option value="720p">720p</option>
                  <option value="1080p">1080p</option>
                  <option value="4k">4K</option>
                </select>

                <button
                  onClick={handleFullscreen}
                  className="text-white hover:text-gray-300"
                >
                  <ArrowsOutSimple className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Match Info Overlay */}
      <div className="mt-4">
        <GlassCard className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">{selectedStream?.tournament_name}</h3>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-green-400 text-sm">Live Match</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center">
                <span className="text-white font-semibold">
                  {selectedStream?.current_match.player1.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="flex-1">
                <h4 className="text-white font-medium">{selectedStream?.current_match.player1.name}</h4>
                <p className="text-gray-400 text-sm">{selectedStream?.current_match.player1.skill_level}</p>
              </div>
              <div className="text-2xl font-bold text-white">
                {selectedStream?.current_match.player1.score}
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center">
                <span className="text-white font-semibold">
                  {selectedStream?.current_match.player2.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="flex-1">
                <h4 className="text-white font-medium">{selectedStream?.current_match.player2.name}</h4>
                <p className="text-gray-400 text-sm">{selectedStream?.current_match.player2.skill_level}</p>
              </div>
              <div className="text-2xl font-bold text-white">
                {selectedStream?.current_match.player2.score}
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between text-sm text-gray-400">
            <span>Table {selectedStream?.current_match.table_id}</span>
            <span>{selectedStream?.current_match.game_type.replace('_', ' ')}</span>
            <span>Break {selectedStream?.current_match.current_break}/{selectedStream?.current_match.total_breaks}</span>
          </div>
        </GlassCard>
      </div>
    </div>
  );

  const renderChat = () => (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        <h3 className="text-white font-semibold">Live Chat</h3>
        <div className="flex items-center space-x-2">
          <span className="text-gray-400 text-sm">
            {chatMessages?.length || 0} messages
          </span>
          <button
            onClick={handleToggleChat}
            className="text-gray-400 hover:text-white"
          >
            <XCircle className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div 
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto p-4 space-y-3"
      >
        {chatMessages?.map((message: StreamChat) => (
          <div key={message.id} className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-semibold">
                {message.user.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2">
                <span className="text-white font-medium text-sm">{message.user}</span>
                {message.is_moderator && (
                  <PremiumBadge className="bg-blue-500/20 text-blue-400 text-xs">
                    MOD
                  </PremiumBadge>
                )}
                {message.is_subscriber && (
                  <PremiumBadge className="bg-purple-500/20 text-purple-400 text-xs">
                    SUB
                  </PremiumBadge>
                )}
                <span className="text-gray-400 text-xs">{message.timestamp}</span>
              </div>
              <p className="text-gray-300 text-sm mt-1">{message.message}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-gray-700">
        <div className="flex space-x-2">
          <input
            type="text"
            value={chatMessage}
            onChange={(e) => setChatMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendChat()}
            placeholder="Type a message..."
            className="flex-1 p-2 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400"
          />
          <AnimatedButton
            onClick={handleSendChat}
            disabled={!chatMessage.trim() || sendChatMutation.isPending}
            size="sm"
          >
            <ArrowRight className="w-4 h-4" />
          </AnimatedButton>
        </div>
      </div>
    </div>
  );

  const renderCommentary = () => (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        <h3 className="text-white font-semibold">Live Commentary</h3>
        <button
          onClick={handleToggleCommentary}
          className="text-gray-400 hover:text-white"
        >
          <XCircle className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {commentary?.map((comment: StreamCommentary) => (
          <div key={comment.id} className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-oneshot-primary rounded-full flex items-center justify-center">
              <span className="text-black text-sm font-semibold">
                {comment.commentator.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-1">
                <span className="text-white font-medium text-sm">{comment.commentator}</span>
                <PremiumBadge className={`text-xs ${
                  comment.type === 'play_by_play' ? 'bg-blue-500/20 text-blue-400' :
                  comment.type === 'analysis' ? 'bg-green-500/20 text-green-400' :
                  comment.type === 'fun_fact' ? 'bg-yellow-500/20 text-yellow-400' :
                  'bg-purple-500/20 text-purple-400'
                }`}>
                  {comment.type.replace('_', ' ')}
                </PremiumBadge>
                <span className="text-gray-400 text-xs">{comment.timestamp}</span>
              </div>
              <p className="text-gray-300 text-sm">{comment.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderStats = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Stream Statistics</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Current Viewers</p>
              <p className="text-2xl font-bold text-white">{formatViewerCount(selectedStream?.viewers || 0)}</p>
            </div>
            <Eye className="w-8 h-8 text-blue-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Peak Viewers</p>
              <p className="text-2xl font-bold text-white">{formatViewerCount(selectedStream?.peak_viewers || 0)}</p>
            </div>
            <TrendUp className="w-8 h-8 text-green-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Chat Messages</p>
              <p className="text-2xl font-bold text-white">{selectedStream?.statistics.chat_messages || 0}</p>
            </div>
            <ChatCircle className="w-8 h-8 text-purple-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Watch Time</p>
              <p className="text-2xl font-bold text-white">{formatTime(selectedStream?.statistics.total_watch_time || 0)}</p>
            </div>
            <Timer className="w-8 h-8 text-yellow-400" />
          </div>
        </GlassCard>
      </div>

      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Engagement Metrics</h4>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-gray-400">Average Viewer Retention</span>
            <span className="text-white font-semibold">
              {selectedStream?.statistics.average_viewer_retention || 0}%
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-400">Shares</span>
            <span className="text-white font-semibold">{selectedStream?.statistics.shares || 0}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-400">Likes</span>
            <span className="text-white font-semibold">{selectedStream?.statistics.likes || 0}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-400">Stream Quality</span>
            <span className="text-white font-semibold">{selectedStream?.stream_quality}</span>
          </div>
        </div>
      </GlassCard>
    </div>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-center py-12">
            <PremiumLoadingSpinner />
          </div>
        </div>
      </div>
    );
  }

  if (!selectedStream && streams?.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-4">
        <div className="max-w-7xl mx-auto">
          <GlassCard className="p-8 text-center">
            <VideoCamera className="w-16 h-16 text-gray-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No Live Streams</h3>
            <p className="text-gray-400">There are currently no live tournament streams available.</p>
          </GlassCard>
        </div>
      </div>
    );
  }

  if (!selectedStream) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {streams?.map((stream: TournamentStream) => (
              <GlassCard key={stream.id} className="p-6 cursor-pointer hover:scale-105 transition-transform" onClick={() => setSelectedStream(stream)}>
                <div className="relative aspect-video bg-gray-800 rounded-lg mb-4 overflow-hidden">
                  <img
                    src={stream.thumbnail_url}
                    alt={stream.tournament_name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 left-2 flex items-center space-x-2">
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                    <span className="text-white font-semibold bg-red-500/80 px-2 py-1 rounded text-xs">
                      LIVE
                    </span>
                  </div>
                  <div className="absolute top-2 right-2 flex items-center space-x-1">
                    <Eye className="w-4 h-4 text-white" />
                    <span className="text-white font-semibold bg-black/50 px-2 py-1 rounded text-xs">
                      {formatViewerCount(stream.viewers)}
                    </span>
                  </div>
                </div>
                
                <h3 className="text-white font-semibold mb-2">{stream.tournament_name}</h3>
                <p className="text-gray-400 text-sm mb-3">
                  {stream.current_match.player1.name} vs {stream.current_match.player2.name}
                </p>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Quality: {stream.stream_quality}</span>
                  <span className="text-gray-400">{stream.current_match.game_type.replace('_', ' ')}</span>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Live Tournament Streaming</h1>
            <p className="text-gray-400">{selectedStream.tournament_name}</p>
          </div>
          
          <div className="flex space-x-3">
            <AnimatedButton
              onClick={() => setSelectedStream(null)}
              variant="secondary"
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Streams</span>
            </AnimatedButton>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 mb-6 bg-gray-800/30 p-1 rounded-lg">
          {[
            { id: 'stream', label: 'Stream', icon: VideoCamera },
            { id: 'chat', label: 'Chat', icon: ChatCircle },
            { id: 'commentary', label: 'Commentary', icon: Megaphone },
            { id: 'stats', label: 'Stats', icon: ChartBar }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-md transition-colors ${
                activeTab === tab.id
                  ? 'bg-oneshot-primary text-black font-medium'
                  : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="space-y-6">
          {activeTab === 'stream' && renderStreamPlayer()}
          {activeTab === 'chat' && (
            <div className="h-96">
              <GlassCard className="h-full">
                {renderChat()}
              </GlassCard>
            </div>
          )}
          {activeTab === 'commentary' && (
            <div className="h-96">
              <GlassCard className="h-full">
                {renderCommentary()}
              </GlassCard>
            </div>
          )}
          {activeTab === 'stats' && renderStats()}
        </div>
      </div>
    </div>
  );
};

export default LiveTournamentStreaming;
