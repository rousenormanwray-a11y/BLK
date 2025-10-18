import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  QrCode, 
  Camera, 
  Upload, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Trophy, 
  User, 
  Users, 
  Money, 
  Play, 
  Pause, 
  Stop, 
  Image, 
  FileText,
  WarningCircle,
  Shield,
  Timer,
  Star,
  Target,
  GameController,
  Receipt,
  CreditCard,
  ArrowRight,
  ArrowLeft,
  ArrowsClockwise,
  Download,
  Share,
  Eye,
  EyeSlash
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

interface MatchSession {
  id: string;
  challengeId: string;
  player1: {
    id: string;
    name: string;
    username: string;
    avatar?: string;
    qrCode: string;
  };
  player2: {
    id: string;
    name: string;
    username: string;
    avatar?: string;
    qrCode: string;
  };
  stake: number;
  tableNumber: string;
  startTime: string;
  estimatedDuration: number;
  status: 'waiting_for_players' | 'in_progress' | 'completed' | 'disputed';
  currentScore?: {
    player1: number;
    player2: number;
  };
  winner?: string;
  proof?: {
    photos: string[];
    videos: string[];
    scoreboard: string;
  };
}

interface VerificationData {
  matchId: string;
  winner: string;
  finalScore: {
    player1: number;
    player2: number;
  };
  proof: {
    photos: File[];
    videos: File[];
    scoreboardPhoto: File;
  };
  notes?: string;
  duration: number;
}

const AttendantMatchVerification: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'scan' | 'verify' | 'history'>('scan');
  const [isScanning, setIsScanning] = useState(false);
  const [scannedData, setScannedData] = useState<string>('');
  const [currentMatch, setCurrentMatch] = useState<MatchSession | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [verificationData, setVerificationData] = useState<VerificationData>({
    matchId: '',
    winner: '',
    finalScore: { player1: 0, player2: 0 },
    proof: { photos: [], videos: [], scoreboardPhoto: null as any },
    notes: '',
    duration: 0
  });

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Mock data for demonstration
  const [matchHistory] = useState<MatchSession[]>([
    {
      id: 'match_001',
      challengeId: 'challenge_123',
      player1: {
        id: 'user_001',
        name: 'John Doe',
        username: '@KingDaddy',
        avatar: '/avatars/king.jpg',
        qrCode: 'QR_PLAYER_001'
      },
      player2: {
        id: 'user_002',
        name: 'Jane Smith',
        username: '@SlickShooter',
        avatar: '/avatars/slick.jpg',
        qrCode: 'QR_PLAYER_002'
      },
      stake: 50000,
      tableNumber: 'Table 3',
      startTime: '2024-01-15T20:30:00Z',
      estimatedDuration: 60,
      status: 'in_progress',
      currentScore: { player1: 45, player2: 38 }
    }
  ]);

  const startQRScanning = async () => {
    try {
      setIsScanning(true);
      setError('');
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      setError('Unable to access camera. Please check permissions.');
      setIsScanning(false);
    }
  };

  const stopQRScanning = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsScanning(false);
  };

  const handleQRScan = (qrData: string) => {
    setScannedData(qrData);
    stopQRScanning();
    
    // Find match by QR code
    const match = matchHistory.find(m => 
      m.player1.qrCode === qrData || m.player2.qrCode === qrData
    );
    
    if (match) {
      setCurrentMatch(match);
      setVerificationData(prev => ({
        ...prev,
        matchId: match.id
      }));
      setActiveTab('verify');
    } else {
      setError('QR code not recognized. Please scan a valid player QR code.');
    }
  };

  const handleFileUpload = (type: 'photos' | 'videos' | 'scoreboardPhoto', files: FileList | null) => {
    if (!files) return;

    if (type === 'scoreboardPhoto') {
      setVerificationData(prev => ({
        ...prev,
        proof: {
          ...prev.proof,
          scoreboardPhoto: files[0]
        }
      }));
    } else {
      setVerificationData(prev => ({
        ...prev,
        proof: {
          ...prev.proof,
          [type]: [...prev.proof[type], ...Array.from(files)]
        }
      }));
    }
  };

  const removeFile = (type: 'photos' | 'videos', index: number) => {
    setVerificationData(prev => ({
      ...prev,
      proof: {
        ...prev.proof,
        [type]: prev.proof[type].filter((_, i) => i !== index)
      }
    }));
  };

  const submitVerification = async () => {
    if (!currentMatch) return;

    setIsLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('matchId', verificationData.matchId);
      formData.append('winner', verificationData.winner);
      formData.append('finalScore', JSON.stringify(verificationData.finalScore));
      formData.append('duration', verificationData.duration.toString());
      formData.append('notes', verificationData.notes || '');

      // Add proof files
      verificationData.proof.photos.forEach((file, index) => {
        formData.append(`photos[${index}]`, file);
      });
      verificationData.proof.videos.forEach((file, index) => {
        formData.append(`videos[${index}]`, file);
      });
      if (verificationData.proof.scoreboardPhoto) {
        formData.append('scoreboardPhoto', verificationData.proof.scoreboardPhoto);
      }

      const response = await apiService.request('/attendant/verify-match', {
        method: 'POST',
        body: formData
      });

      if (response.success) {
        setSuccess('Match verification submitted successfully!');
        setTimeout(() => {
          setCurrentMatch(null);
          setVerificationData({
            matchId: '',
            winner: '',
            finalScore: { player1: 0, player2: 0 },
            proof: { photos: [], videos: [], scoreboardPhoto: null as any },
            notes: '',
            duration: 0
          });
          setActiveTab('scan');
        }, 3000);
      } else {
        setError(response.message || 'Verification failed. Please try again.');
      }
    } catch (error) {
      console.error('Verification error:', error);
      setError('Verification failed. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderScanTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h2" className="text-center mb-6">
        Scan Player QR Code
      </PremiumTypography>

      {!isScanning ? (
        <div className="text-center">
          <GlassCard className="p-8">
            <QrCode size={64} className="mx-auto mb-4 text-oneshot-primary" />
            <PremiumTypography variant="h3" className="mb-4">
              Ready to Scan
            </PremiumTypography>
            <PremiumTypography variant="body" color="muted" className="mb-6">
              Position the player's QR code within the camera view to start match verification
            </PremiumTypography>
            <AnimatedButton onClick={startQRScanning} className="w-full">
              <Camera size={20} className="mr-2" />
              Start Scanning
            </AnimatedButton>
          </GlassCard>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full h-64 bg-black rounded-lg"
            />
            <canvas ref={canvasRef} className="hidden" />
            <div className="absolute inset-0 border-2 border-oneshot-primary rounded-lg pointer-events-none">
              <div className="absolute top-2 left-2 w-6 h-6 border-t-2 border-l-2 border-oneshot-primary"></div>
              <div className="absolute top-2 right-2 w-6 h-6 border-t-2 border-r-2 border-oneshot-primary"></div>
              <div className="absolute bottom-2 left-2 w-6 h-6 border-b-2 border-l-2 border-oneshot-primary"></div>
              <div className="absolute bottom-2 right-2 w-6 h-6 border-b-2 border-r-2 border-oneshot-primary"></div>
            </div>
          </div>
          
          <div className="text-center">
            <AnimatedButton onClick={stopQRScanning} variant="outline">
              <XCircle size={20} className="mr-2" />
              Stop Scanning
            </AnimatedButton>
          </div>
        </div>
      )}

      {scannedData && (
        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <PremiumTypography variant="body" className="font-medium">
                Scanned: {scannedData}
              </PremiumTypography>
            </div>
            <AnimatedButton
              onClick={() => setScannedData('')}
              variant="outline"
              size="sm"
            >
              Clear
            </AnimatedButton>
          </div>
        </GlassCard>
      )}
    </div>
  );

  const renderVerifyTab = () => {
    if (!currentMatch) {
      return (
        <div className="text-center py-12">
          <AlertCircle size={48} className="mx-auto mb-4 text-oneshot-warning" />
          <PremiumTypography variant="h3" className="mb-2">
            No Match Selected
          </PremiumTypography>
          <PremiumTypography variant="body" color="muted">
            Please scan a player QR code to start verification
          </PremiumTypography>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <PremiumTypography variant="h2" className="text-center mb-6">
          Match Verification
        </PremiumTypography>

        {/* Match Info */}
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-4">
            <PremiumTypography variant="h3">Match Details</PremiumTypography>
            <PremiumBadge variant="success">{currentMatch.status}</PremiumBadge>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex items-center">
                <User size={20} className="mr-2 text-oneshot-primary" />
                <span className="font-medium">{currentMatch.player1.name}</span>
                <span className="ml-2 text-oneshot-text-muted">({currentMatch.player1.username})</span>
              </div>
              <div className="flex items-center">
                <User size={20} className="mr-2 text-oneshot-primary" />
                <span className="font-medium">{currentMatch.player2.name}</span>
                <span className="ml-2 text-oneshot-text-muted">({currentMatch.player2.username})</span>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center">
                <GameController size={20} className="mr-2 text-oneshot-accent" />
                <span>{currentMatch.tableNumber}</span>
              </div>
              <div className="flex items-center">
                <Money size={20} className="mr-2 text-oneshot-gold" />
                <span>₦{currentMatch.stake.toLocaleString()}</span>
              </div>
              <div className="flex items-center">
                <Clock size={20} className="mr-2 text-oneshot-info" />
                <span>Started: {new Date(currentMatch.startTime).toLocaleTimeString()}</span>
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Winner Selection */}
        <GlassCard className="p-6">
          <PremiumTypography variant="h3" className="mb-4">Select Winner</PremiumTypography>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[currentMatch.player1, currentMatch.player2].map((player, index) => (
              <motion.div
                key={player.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <label className={`block p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  verificationData.winner === player.id
                    ? 'border-oneshot-primary bg-oneshot-primary/10'
                    : 'border-oneshot-border hover:border-oneshot-primary/50'
                }`}>
                  <input
                    type="radio"
                    name="winner"
                    value={player.id}
                    checked={verificationData.winner === player.id}
                    onChange={(e) => setVerificationData(prev => ({
                      ...prev,
                      winner: e.target.value
                    }))}
                    className="sr-only"
                  />
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-oneshot-card rounded-full flex items-center justify-center mr-4">
                      <User size={24} />
                    </div>
                    <div>
                      <div className="font-medium">{player.name}</div>
                      <div className="text-sm text-oneshot-text-muted">{player.username}</div>
                    </div>
                  </div>
                </label>
              </motion.div>
            ))}
          </div>
        </GlassCard>

        {/* Final Score */}
        <GlassCard className="p-6">
          <PremiumTypography variant="h3" className="mb-4">Final Score</PremiumTypography>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">{currentMatch.player1.name}</label>
              <input
                type="number"
                min="0"
                value={verificationData.finalScore.player1}
                onChange={(e) => setVerificationData(prev => ({
                  ...prev,
                  finalScore: {
                    ...prev.finalScore,
                    player1: parseInt(e.target.value) || 0
                  }
                }))}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">{currentMatch.player2.name}</label>
              <input
                type="number"
                min="0"
                value={verificationData.finalScore.player2}
                onChange={(e) => setVerificationData(prev => ({
                  ...prev,
                  finalScore: {
                    ...prev.finalScore,
                    player2: parseInt(e.target.value) || 0
                  }
                }))}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
              />
            </div>
          </div>
        </GlassCard>

        {/* Proof Upload */}
        <GlassCard className="p-6">
          <PremiumTypography variant="h3" className="mb-4">Upload Proof</PremiumTypography>
          
          {/* Scoreboard Photo */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Scoreboard Photo *</label>
            <div className="border-2 border-dashed border-oneshot-border rounded-lg p-6 text-center">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileUpload('scoreboardPhoto', e.target.files)}
                className="hidden"
                id="scoreboard-upload"
              />
              <label htmlFor="scoreboard-upload" className="cursor-pointer">
                <Image size={32} className="mx-auto mb-2 text-oneshot-text-muted" />
                <div className="text-sm">Upload Scoreboard Photo</div>
              </label>
            </div>
            {verificationData.proof.scoreboardPhoto && (
              <div className="mt-2 text-sm text-oneshot-success">
                ✓ {verificationData.proof.scoreboardPhoto.name}
              </div>
            )}
          </div>

          {/* Additional Photos */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Additional Photos</label>
            <div className="border-2 border-dashed border-oneshot-border rounded-lg p-6 text-center">
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => handleFileUpload('photos', e.target.files)}
                className="hidden"
                id="photos-upload"
              />
              <label htmlFor="photos-upload" className="cursor-pointer">
                <Camera size={32} className="mx-auto mb-2 text-oneshot-text-muted" />
                <div className="text-sm">Upload Match Photos</div>
              </label>
            </div>
            {verificationData.proof.photos.length > 0 && (
              <div className="mt-2 grid grid-cols-2 md:grid-cols-3 gap-2">
                {verificationData.proof.photos.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-oneshot-card rounded">
                    <span className="text-sm truncate">{file.name}</span>
                    <button
                      onClick={() => removeFile('photos', index)}
                      className="text-red-400 hover:text-red-300"
                    >
                      <XCircle size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Videos */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Match Videos</label>
            <div className="border-2 border-dashed border-oneshot-border rounded-lg p-6 text-center">
              <input
                type="file"
                multiple
                accept="video/*"
                onChange={(e) => handleFileUpload('videos', e.target.files)}
                className="hidden"
                id="videos-upload"
              />
              <label htmlFor="videos-upload" className="cursor-pointer">
                <Video size={32} className="mx-auto mb-2 text-oneshot-text-muted" />
                <div className="text-sm">Upload Match Videos</div>
              </label>
            </div>
            {verificationData.proof.videos.length > 0 && (
              <div className="mt-2 grid grid-cols-2 md:grid-cols-3 gap-2">
                {verificationData.proof.videos.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-oneshot-card rounded">
                    <span className="text-sm truncate">{file.name}</span>
                    <button
                      onClick={() => removeFile('videos', index)}
                      className="text-red-400 hover:text-red-300"
                    >
                      <XCircle size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium mb-2">Notes (Optional)</label>
            <textarea
              value={verificationData.notes}
              onChange={(e) => setVerificationData(prev => ({
                ...prev,
                notes: e.target.value
              }))}
              rows={3}
              className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
              placeholder="Any additional notes about the match..."
            />
          </div>
        </GlassCard>

        {/* Submit Button */}
        <div className="text-center">
          <AnimatedButton
            onClick={submitVerification}
            disabled={isLoading || !verificationData.winner || !verificationData.proof.scoreboardPhoto}
            className="w-full"
          >
            {isLoading ? (
              <>
                <PremiumLoadingSpinner size="sm" className="mr-2" />
                Submitting Verification...
              </>
            ) : (
              <>
                <CheckCircle size={20} className="mr-2" />
                Submit Verification
              </>
            )}
          </AnimatedButton>
        </div>
      </div>
    );
  };

  const renderHistoryTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h2" className="text-center mb-6">
        Verification History
      </PremiumTypography>

      <div className="space-y-4">
        {matchHistory.map((match) => (
          <GlassCard key={match.id} className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <Trophy size={24} className="mr-3 text-oneshot-gold" />
                <div>
                  <PremiumTypography variant="h4">{match.tableNumber}</PremiumTypography>
                  <PremiumTypography variant="body" color="muted">
                    {match.player1.username} vs {match.player2.username}
                  </PremiumTypography>
                </div>
              </div>
              <PremiumBadge 
                variant={match.status === 'completed' ? 'success' : 'warning'}
              >
                {match.status}
              </PremiumBadge>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <div className="text-oneshot-text-muted">Stake</div>
                <div className="font-medium">₦{match.stake.toLocaleString()}</div>
              </div>
              <div>
                <div className="text-oneshot-text-muted">Start Time</div>
                <div className="font-medium">{new Date(match.startTime).toLocaleTimeString()}</div>
              </div>
              <div>
                <div className="text-oneshot-text-muted">Duration</div>
                <div className="font-medium">{match.estimatedDuration} min</div>
              </div>
              <div>
                <div className="text-oneshot-text-muted">Score</div>
                <div className="font-medium">
                  {match.currentScore ? 
                    `${match.currentScore.player1} - ${match.currentScore.player2}` : 
                    'N/A'
                  }
                </div>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  return (
    <PageTransition>
      <div className="min-h-screen bg-oneshot-bg p-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <PremiumTypography variant="h1" className="mb-4">
              Attendant Console
            </PremiumTypography>
            <PremiumTypography variant="body" color="muted">
              Verify matches, scan QR codes, and manage table-side verification
            </PremiumTypography>
          </div>

          {/* Tab Navigation */}
          <div className="flex justify-center mb-8">
            <div className="flex bg-oneshot-card rounded-lg p-1">
              {[
                { id: 'scan', label: 'Scan QR', icon: <QrCode size={20} /> },
                { id: 'verify', label: 'Verify Match', icon: <CheckCircle size={20} /> },
                { id: 'history', label: 'History', icon: <Clock size={20} /> }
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
              {activeTab === 'scan' && renderScanTab()}
              {activeTab === 'verify' && renderVerifyTab()}
              {activeTab === 'history' && renderHistoryTab()}
            </motion.div>
          </AnimatePresence>

          {/* Error Message */}
          {error && (
            <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-center">
              {error}
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="mt-6 p-4 bg-green-500/10 border border-green-500/20 rounded-lg text-green-400 text-center">
              {success}
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
};

export default AttendantMatchVerification;
