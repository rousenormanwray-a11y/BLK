import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Camera, Flag, GameController, Lightning, Pause, Play, Timer, Trophy, Users, XCircle } from 'phosphor-react';
import { apiService } from '../../services/api';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard, 
  PremiumBadge,
  PremiumLoadingSpinner 
} from '../ui';

interface DuelExecutionProps {
  duelId: string;
  onComplete: (result: any) => void;
  onCancel: () => void;
}

interface DuelParticipant {
  id: string;
  name: string;
  avatar: string;
  skill_level: string;
  score: number;
  is_active: boolean;
  turn_start_time?: string;
}

interface DuelState {
  id: string;
  status: 'waiting' | 'in_progress' | 'paused' | 'completed';
  game_type: string;
  stake_amount: number;
  time_limit: number;
  current_turn: string;
  turn_timer: number;
  participants: DuelParticipant[];
  rules: string[];
  special_conditions?: string[];
  winner?: string;
  final_scores?: Record<string, number>;
  started_at?: string;
  completed_at?: string;
}

const DuelExecution: React.FC<DuelExecutionProps> = ({ duelId, onComplete, onCancel }) => {
  const [duelState, setDuelState] = useState<DuelState | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [turnTimeRemaining, setTurnTimeRemaining] = useState(0);
  const [showScoreInput, setShowScoreInput] = useState(false);
  const [newScore, setNewScore] = useState('');
  const [showPhotoCapture, setShowPhotoCapture] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [showRules, setShowRules] = useState(false);
  const queryClient = useQueryClient();

  // Timer effect
  useEffect(() => {
    if (!duelState || duelState.status !== 'in_progress') return;

    const interval = setInterval(() => {
      if (duelState.started_at) {
        const elapsed = Date.now() - new Date(duelState.started_at).getTime();
        const remaining = Math.max(0, duelState.time_limit * 60 * 1000 - elapsed);
        setTimeRemaining(Math.floor(remaining / 1000));
      }

      if (duelState.turn_timer > 0) {
        setTurnTimeRemaining(prev => Math.max(0, prev - 1));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [duelState]);

  // Start duel mutation
  const startDuelMutation = useMutation({
    mutationFn: () => apiService.post(`/friendly-duels/${duelId}/start`),
    onSuccess: (response) => {
      setDuelState(response.data);
    }
  });

  // Pause duel mutation
  const pauseDuelMutation = useMutation({
    mutationFn: () => apiService.post(`/friendly-duels/${duelId}/pause`),
    onSuccess: (response) => {
      setDuelState(response.data);
    }
  });

  // Resume duel mutation
  const resumeDuelMutation = useMutation({
    mutationFn: () => apiService.post(`/friendly-duels/${duelId}/resume`),
    onSuccess: (response) => {
      setDuelState(response.data);
    }
  });

  // Update score mutation
  const updateScoreMutation = useMutation({
    mutationFn: ({ participantId, score }: { participantId: string, score: number }) => 
      apiService.post(`/friendly-duels/${duelId}/score`, { participantId, score }),
    onSuccess: (response) => {
      setDuelState(response.data);
      setShowScoreInput(false);
      setNewScore('');
    }
  });

  // End turn mutation
  const endTurnMutation = useMutation({
    mutationFn: () => apiService.post(`/friendly-duels/${duelId}/end-turn`),
    onSuccess: (response) => {
      setDuelState(response.data);
    }
  });

  // Complete duel mutation
  const completeDuelMutation = useMutation({
    mutationFn: (finalScores: Record<string, number>) => 
      apiService.post(`/friendly-duels/${duelId}/complete`, { final_scores: finalScores }),
    onSuccess: (response) => {
      setDuelState(response.data);
      onComplete(response.data);
    }
  });

  // Submit photo mutation
  const submitPhotoMutation = useMutation({
    mutationFn: (photoData: string) => 
      apiService.post(`/friendly-duels/${duelId}/photo`, { photo: photoData }),
    onSuccess: () => {
      setShowPhotoCapture(false);
      setCapturedPhoto(null);
    }
  });

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getCurrentPlayer = () => {
    return duelState?.participants.find(p => p.id === duelState.current_turn);
  };

  const handleStartDuel = () => {
    startDuelMutation.mutate();
  };

  const handlePauseDuel = () => {
    if (duelState?.status === 'in_progress') {
      pauseDuelMutation.mutate();
    } else if (duelState?.status === 'paused') {
      resumeDuelMutation.mutate();
    }
  };

  const handleUpdateScore = () => {
    const currentPlayer = getCurrentPlayer();
    if (currentPlayer && newScore) {
      updateScoreMutation.mutate({
        participantId: currentPlayer.id,
        score: parseInt(newScore)
      });
    }
  };

  const handleEndTurn = () => {
    endTurnMutation.mutate();
  };

  const handleCompleteDuel = () => {
    if (duelState) {
      const finalScores = duelState.participants.reduce((acc, participant) => {
        acc[participant.id] = participant.score;
        return acc;
      }, {} as Record<string, number>);
      completeDuelMutation.mutate(finalScores);
    }
  };

  const handlePhotoCapture = () => {
    // Real photo capture using camera API
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ video: true })
        .then(stream => {
          const video = document.createElement('video');
          video.srcObject = stream;
          video.play();
          
          // Create canvas to capture photo
          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');
          
          video.addEventListener('loadedmetadata', () => {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            context?.drawImage(video, 0, 0);
            
            const photoData = canvas.toDataURL('image/jpeg');
            setCapturedPhoto(photoData);
            setShowPhotoCapture(false);
            
            // Stop the stream
            stream.getTracks().forEach(track => track.stop());
          });
        })
        .catch(error => {
          console.error('Camera access denied:', error);
          // Fallback to file input
          const input = document.createElement('input');
          input.type = 'file';
          input.accept = 'image/*';
          input.onchange = (e) => {
            const file = (e.target as HTMLInputElement).files?.[0];
            if (file) {
              const reader = new FileReader();
              reader.onload = (e) => {
                setCapturedPhoto(e.target?.result as string);
                setShowPhotoCapture(false);
              };
              reader.readAsDataURL(file);
            }
          };
          input.click();
        });
    } else {
      // Fallback to file input
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (e) => {
            setCapturedPhoto(e.target?.result as string);
            setShowPhotoCapture(false);
          };
          reader.readAsDataURL(file);
        }
      };
      input.click();
    }
  };

  const handleSubmitPhoto = () => {
    if (capturedPhoto) {
      submitPhotoMutation.mutate(capturedPhoto);
    }
  };

  if (!duelState) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center">
        <PremiumLoadingSpinner />
      </div>
    );
  }

  const currentPlayer = getCurrentPlayer();
  const isMyTurn = currentPlayer?.id === 'current-user-id'; // Replace with actual user ID

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white mb-2">Duel in Progress</h1>
            <p className="text-gray-400">{duelState.game_type} • ${duelState.stake_amount} stake</p>
          </div>
          
          <div className="flex items-center space-x-3">
            <AnimatedButton
              variant="secondary"
              onClick={() => setShowRules(true)}
            >
              <GameController className="w-4 h-4 mr-2" />
              Rules
            </AnimatedButton>
            
            <AnimatedButton
              variant="secondary"
              onClick={onCancel}
            >
              <XCircle className="w-4 h-4 mr-2" />
              Exit
            </AnimatedButton>
          </div>
        </div>

        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <GlassCard className="p-4">
            <div className="flex items-center space-x-3">
              <Timer className="w-8 h-8 text-oneshot-primary" />
              <div>
                <p className="text-sm text-gray-400">Time Remaining</p>
                <p className="text-xl font-bold text-white">{formatTime(timeRemaining)}</p>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-4">
            <div className="flex items-center space-x-3">
              <Users className="w-8 h-8 text-blue-400" />
              <div>
                <p className="text-sm text-gray-400">Current Turn</p>
                <p className="text-xl font-bold text-white">
                  {currentPlayer?.name || 'Waiting...'}
                </p>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-4">
            <div className="flex items-center space-x-3">
              <Flag className="w-8 h-8 text-green-400" />
              <div>
                <p className="text-sm text-gray-400">Status</p>
                <p className="text-xl font-bold text-white capitalize">
                  {duelState.status.replace('_', ' ')}
                </p>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Participants */}
        <GlassCard className="p-6 mb-6">
          <h2 className="text-xl font-bold text-white mb-4">Participants</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {duelState.participants.map((participant) => (
              <div
                key={participant.id}
                className={`p-4 rounded-lg border-2 transition-colors ${
                  participant.id === duelState.current_turn
                    ? 'border-oneshot-primary bg-oneshot-primary/10'
                    : 'border-gray-600 bg-gray-800/30'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <img 
                      src={participant.avatar} 
                      alt={participant.name}
                      className="w-12 h-12 rounded-full border-2 border-gray-600"
                    />
                    <div>
                      <h3 className="font-semibold text-white">{participant.name}</h3>
                      <p className="text-sm text-gray-400">{participant.skill_level}</p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-2xl font-bold text-white">{participant.score}</p>
                    <p className="text-sm text-gray-400">Score</p>
                  </div>
                </div>

                {participant.id === duelState.current_turn && (
                  <div className="mt-3 pt-3 border-t border-gray-600">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Lightning className="w-4 h-4 text-oneshot-primary" />
                        <span className="text-sm text-oneshot-primary font-medium">
                          Turn Time: {formatTime(turnTimeRemaining)}
                        </span>
                      </div>
                      
                      {isMyTurn && (
                        <div className="flex space-x-2">
                          <AnimatedButton
                            size="sm"
                            onClick={() => setShowScoreInput(true)}
                          >
                            Update Score
                          </AnimatedButton>
                          <AnimatedButton
                            size="sm"
                            variant="secondary"
                            onClick={handleEndTurn}
                          >
                            End Turn
                          </AnimatedButton>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Controls */}
        <div className="flex justify-center space-x-4 mb-6">
          {duelState.status === 'waiting' && (
            <AnimatedButton
              onClick={handleStartDuel}
              disabled={startDuelMutation.isPending}
              className="px-8 py-3"
            >
              {startDuelMutation.isPending ? 'Starting...' : 'Start Duel'}
            </AnimatedButton>
          )}

          {duelState.status === 'in_progress' && (
            <AnimatedButton
              onClick={handlePauseDuel}
              disabled={pauseDuelMutation.isPending}
              variant="secondary"
              className="px-8 py-3"
            >
              <Pause className="w-5 h-5 mr-2" />
              Pause
            </AnimatedButton>
          )}

          {duelState.status === 'paused' && (
            <AnimatedButton
              onClick={handlePauseDuel}
              disabled={resumeDuelMutation.isPending}
              className="px-8 py-3"
            >
              <Play className="w-5 h-5 mr-2" />
              Resume
            </AnimatedButton>
          )}

          <AnimatedButton
            onClick={() => setShowPhotoCapture(true)}
            variant="secondary"
            className="px-8 py-3"
          >
            <Camera className="w-5 h-5 mr-2" />
            Take Photo
          </AnimatedButton>

          <AnimatedButton
            onClick={handleCompleteDuel}
            disabled={completeDuelMutation.isPending}
            variant="secondary"
            className="px-8 py-3"
          >
            <Trophy className="w-5 h-5 mr-2" />
            Complete Duel
          </AnimatedButton>
        </div>

        {/* Score Input Modal */}
        {showScoreInput && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <GlassCard className="w-full max-w-md p-6">
              <h3 className="text-xl font-bold text-white mb-4">Update Score</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">New Score</label>
                  <input
                    type="number"
                    value={newScore}
                    onChange={(e) => setNewScore(e.target.value)}
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                    placeholder="Enter score"
                  />
                </div>
                
                <div className="flex space-x-3">
                  <AnimatedButton
                    variant="secondary"
                    onClick={() => setShowScoreInput(false)}
                    className="flex-1"
                  >
                    Cancel
                  </AnimatedButton>
                  <AnimatedButton
                    onClick={handleUpdateScore}
                    disabled={updateScoreMutation.isPending || !newScore}
                    className="flex-1"
                  >
                    {updateScoreMutation.isPending ? 'Updating...' : 'Update'}
                  </AnimatedButton>
                </div>
              </div>
            </GlassCard>
          </div>
        )}

        {/* Photo Capture Modal */}
        {showPhotoCapture && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <GlassCard className="w-full max-w-md p-6">
              <h3 className="text-xl font-bold text-white mb-4">Capture Photo</h3>
              <div className="space-y-4">
                <div className="bg-gray-800/50 p-8 rounded-lg text-center">
                  <Camera className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                  <p className="text-gray-400">Camera preview would appear here</p>
                </div>
                
                <div className="flex space-x-3">
                  <AnimatedButton
                    variant="secondary"
                    onClick={() => setShowPhotoCapture(false)}
                    className="flex-1"
                  >
                    Cancel
                  </AnimatedButton>
                  <AnimatedButton
                    onClick={handlePhotoCapture}
                    className="flex-1"
                  >
                    Capture
                  </AnimatedButton>
                </div>
              </div>
            </GlassCard>
          </div>
        )}

        {/* Photo Submission Modal */}
        {capturedPhoto && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <GlassCard className="w-full max-w-md p-6">
              <h3 className="text-xl font-bold text-white mb-4">Submit Photo</h3>
              <div className="space-y-4">
                <div className="bg-gray-800/50 p-4 rounded-lg">
                  <img src={capturedPhoto} alt="Captured" className="w-full h-48 object-cover rounded" />
                </div>
                
                <div className="flex space-x-3">
                  <AnimatedButton
                    variant="secondary"
                    onClick={() => setCapturedPhoto(null)}
                    className="flex-1"
                  >
                    Retake
                  </AnimatedButton>
                  <AnimatedButton
                    onClick={handleSubmitPhoto}
                    disabled={submitPhotoMutation.isPending}
                    className="flex-1"
                  >
                    {submitPhotoMutation.isPending ? 'Submitting...' : 'Submit'}
                  </AnimatedButton>
                </div>
              </div>
            </GlassCard>
          </div>
        )}

        {/* Rules Modal */}
        {showRules && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <GlassCard className="w-full max-w-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-white">Duel Rules</h3>
                <button
                  onClick={() => setShowRules(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-white mb-2">Game Rules</h4>
                  <ul className="space-y-1">
                    {duelState.rules.map((rule, index) => (
                      <li key={index} className="text-gray-300 text-sm flex items-start space-x-2">
                        <span className="text-oneshot-primary mt-1">•</span>
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {duelState.special_conditions && duelState.special_conditions.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-white mb-2">Special Conditions</h4>
                    <ul className="space-y-1">
                      {duelState.special_conditions.map((condition, index) => (
                        <li key={index} className="text-gray-300 text-sm flex items-start space-x-2">
                          <span className="text-yellow-400 mt-1">•</span>
                          <span>{condition}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </GlassCard>
          </div>
        )}
      </div>
    </div>
  );
};

export default DuelExecution;
