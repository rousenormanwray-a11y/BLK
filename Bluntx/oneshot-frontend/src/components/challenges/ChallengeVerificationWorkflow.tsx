import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useFeedback } from '../../contexts/FeedbackContext';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard,
  PremiumBadge,
  PremiumLoadingSpinner,
  PremiumModal
} from '../ui';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, CheckCircle, Clock, MapPin, Shield, Trophy, Users, Warning, XCircle } from 'phosphor-react';

interface ChallengeVerification {
  id: string;
  challenge_id: string;
  method: 'attendant' | 'photo' | 'agreement';
  status: 'pending' | 'verified' | 'rejected' | 'expired';
  metadata: {
    attendant_id?: string;
    attendant_name?: string;
    photo_url?: string;
    agreement_signed?: boolean;
    verification_code?: string;
    location?: {
      lat: number;
      lng: number;
    };
    timestamp?: string;
  };
  created_at: string;
  verified_at?: string;
  rejected_reason?: string;
}

interface Challenge {
  id: string;
  challenger_id: string;
  opponent_id: string;
  stake_amount: number;
  venue_id: string;
  table_id: string;
  challenge_date: string;
  start_time: string;
  status: string;
  verification_requirements: string[];
  verification_status: Record<string, any>;
  matchguard_enabled: boolean;
  challenger: {
    id: string;
    nickname: string;
    avatar: string;
  };
  opponent: {
    id: string;
    nickname: string;
    avatar: string;
  };
  venue: {
    id: string;
    name: string;
    address: string;
  };
}

interface Attendant {
  id: string;
  name: string;
  phone: string;
  venue_id: string;
  is_available: boolean;
  verification_code: string;
}

const ChallengeVerificationWorkflow: React.FC<{ challengeId: string; onComplete: () => void }> = ({ 
  challengeId, 
  onComplete 
}) => {
  const [currentStep, setCurrentStep] = useState<'requirements' | 'verification' | 'complete'>('requirements');
  const [selectedMethod, setSelectedMethod] = useState<'attendant' | 'photo' | 'agreement' | null>(null);
  const [verificationData, setVerificationData] = useState<any>({});
  const [showAttendantModal, setShowAttendantModal] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [showAgreementModal, setShowAgreementModal] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [agreementSigned, setAgreementSigned] = useState(false);
  const [attendantCode, setAttendantCode] = useState('');
  const [selectedAttendant, setSelectedAttendant] = useState<Attendant | null>(null);
  
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useFeedback();

  // Fetch challenge details
  const { data: challenge, isLoading: challengeLoading } = useQuery<Challenge>(
    ['challenge', challengeId],
    async () => {
      const response = await apiService.get(`/challenge/${challengeId}`);
      return response.data;
    }
  );

  // Fetch verification status
  const { data: verificationStatus } = useQuery<ChallengeVerification[]>(
    ['challenge-verification', challengeId],
    async () => {
      const response = await apiService.get(`/challenge/${challengeId}/verification`);
      return response.data;
    }
  );

  // Fetch available attendants
  const { data: attendants } = useQuery<Attendant[]>(
    ['attendants', challenge?.venue_id],
    async () => {
      const response = await apiService.get(`/attendants?venue_id=${challenge?.venue_id}`);
      return response.data;
    },
    {
      enabled: !!challenge?.venue_id && selectedMethod === 'attendant',
    }
  );

  // Submit verification mutation
  const submitVerificationMutation = useMutation({
    mutationFn: (data: any) => apiService.post(`/challenge/${challengeId}/verification`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['challenge-verification', challengeId] });
      queryClient.invalidateQueries({ queryKey: ['challenge', challengeId] });
      showSuccess('Verification submitted successfully');
      setCurrentStep('complete');
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to submit verification');
    },
  });

  // Request attendant verification mutation
  const requestAttendantVerificationMutation = useMutation({
    mutationFn: () => apiService.post(`/challenge/${challengeId}/request-attendant-verify`),
    onSuccess: () => {
      showSuccess('Attendant verification requested');
      setShowAttendantModal(false);
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to request attendant verification');
    },
  });

  const handleMethodSelection = (method: 'attendant' | 'photo' | 'agreement') => {
    setSelectedMethod(method);
    setCurrentStep('verification');
    
    switch (method) {
      case 'attendant':
        setShowAttendantModal(true);
        break;
      case 'photo':
        setShowPhotoModal(true);
        break;
      case 'agreement':
        setShowAgreementModal(true);
        break;
    }
  };

  const handleAttendantVerification = () => {
    if (!selectedAttendant || !attendantCode) {
      showError('Please select an attendant and enter the verification code');
      return;
    }

    submitVerificationMutation.mutate({
      method: 'attendant',
      metadata: {
        attendant_id: selectedAttendant.id,
        attendant_name: selectedAttendant.name,
        verification_code: attendantCode,
        timestamp: new Date().toISOString(),
      }
    });
  };

  const handlePhotoVerification = () => {
    if (!capturedPhoto) {
      showError('Please capture a photo first');
      return;
    }

    submitVerificationMutation.mutate({
      method: 'photo',
      metadata: {
        photo_url: capturedPhoto,
        timestamp: new Date().toISOString(),
      }
    });
  };

  const handleAgreementVerification = () => {
    if (!agreementSigned) {
      showError('Please sign the agreement first');
      return;
    }

    submitVerificationMutation.mutate({
      method: 'agreement',
      metadata: {
        agreement_signed: true,
        timestamp: new Date().toISOString(),
      }
    });
  };

  const capturePhoto = () => {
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
            setShowPhotoModal(false);
            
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
                setShowPhotoModal(false);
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
            setShowPhotoModal(false);
          };
          reader.readAsDataURL(file);
        }
      };
      input.click();
    }
  };

  const getVerificationStatus = (method: string) => {
    const verification = verificationStatus?.find(v => v.method === method);
    if (!verification) return 'pending';
    return verification.status;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified': return 'text-green-500 bg-green-500/10';
      case 'rejected': return 'text-red-500 bg-red-500/10';
      case 'expired': return 'text-orange-500 bg-orange-500/10';
      default: return 'text-yellow-500 bg-yellow-500/10';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified': return <CheckCircle className="w-5 h-5" />;
      case 'rejected': return <XCircle className="w-5 h-5" />;
      case 'expired': return <Clock className="w-5 h-5" />;
      default: return <Clock className="w-5 h-5" />;
    }
  };

  if (challengeLoading) {
    return (
      <div className="flex justify-center py-12">
        <PremiumLoadingSpinner />
      </div>
    );
  }

  if (!challenge) {
    return (
      <div className="text-center py-12">
        <Warning className="w-16 h-16 text-orange-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-oneshot-text mb-2">Challenge Not Found</h3>
        <p className="text-oneshot-text-muted">The requested challenge could not be found.</p>
      </div>
    );
  }

  const renderRequirements = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-oneshot-text mb-2">Challenge Verification</h2>
        <p className="text-oneshot-text-muted">
          Complete verification requirements to proceed with your challenge
        </p>
      </div>

      {/* Challenge Details */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold text-oneshot-text mb-4">Challenge Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-oneshot-primary/10 rounded-full">
              <Users className="w-5 h-5 text-oneshot-primary" />
            </div>
            <div>
              <p className="text-sm text-oneshot-text-muted">Players</p>
              <p className="font-medium text-oneshot-text">
                {challenge.challenger.nickname} vs {challenge.opponent.nickname}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-500/10 rounded-full">
              <Trophy className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <p className="text-sm text-oneshot-text-muted">Stake</p>
              <p className="font-medium text-oneshot-text">₦{challenge.stake_amount.toLocaleString()}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/10 rounded-full">
              <MapPin className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <p className="text-sm text-oneshot-text-muted">Venue</p>
              <p className="font-medium text-oneshot-text">{challenge.venue.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-500/10 rounded-full">
              <Clock className="w-5 h-5 text-purple-500" />
            </div>
            <div>
              <p className="text-sm text-oneshot-text-muted">Date & Time</p>
              <p className="font-medium text-oneshot-text">
                {new Date(challenge.challenge_date).toLocaleDateString()} at {challenge.start_time}
              </p>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Verification Requirements */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold text-oneshot-text mb-4">Verification Requirements</h3>
        <div className="space-y-4">
          {challenge.verification_requirements.map((requirement, index) => {
            const status = getVerificationStatus(requirement);
            return (
              <div key={index} className="flex items-center justify-between p-4 bg-oneshot-card rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${getStatusColor(status)}`}>
                    {getStatusIcon(status)}
                  </div>
                  <div>
                    <h4 className="font-medium text-oneshot-text capitalize">
                      {requirement.replace('_', ' ')} Verification
                    </h4>
                    <p className="text-sm text-oneshot-text-muted">
                      {requirement === 'attendant' && 'Get verified by venue attendant'}
                      {requirement === 'photo' && 'Take a photo of the match setup'}
                      {requirement === 'agreement' && 'Sign the challenge agreement'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <PremiumBadge className={getStatusColor(status)}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </PremiumBadge>
                  {status === 'pending' && (
                    <AnimatedButton
                      onClick={() => handleMethodSelection(requirement as any)}
                      className="text-sm"
                    >
                      Verify
                    </AnimatedButton>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* MatchGuard Insurance */}
      {challenge.matchguard_enabled && (
        <GlassCard className="p-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-500/10 rounded-full">
              <Shield className="w-6 h-6 text-green-500" />
            </div>
            <div>
              <h3 className="font-semibold text-oneshot-text">MatchGuard Insurance Active</h3>
              <p className="text-sm text-oneshot-text-muted">
                Your challenge is protected against disputes and no-shows
              </p>
            </div>
          </div>
        </GlassCard>
      )}
    </div>
  );

  const renderVerification = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-oneshot-text mb-2">
          {selectedMethod ? selectedMethod.charAt(0).toUpperCase() + selectedMethod.slice(1) + ' Verification' : 'Verification'}
        </h2>
        <p className="text-oneshot-text-muted">
          Complete the verification process to proceed
        </p>
      </div>

      {selectedMethod === 'attendant' && (
        <GlassCard className="p-6">
          <h3 className="text-lg font-semibold text-oneshot-text mb-4">Attendant Verification</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-oneshot-text mb-2">
                Select Attendant
              </label>
              <select
                value={selectedAttendant?.id || ''}
                onChange={(e) => {
                  const attendant = attendants?.find(a => a.id === e.target.value);
                  setSelectedAttendant(attendant || null);
                }}
                className="w-full px-3 py-2 bg-oneshot-card border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
              >
                <option value="">Choose an attendant</option>
                {attendants?.map((attendant) => (
                  <option key={attendant.id} value={attendant.id}>
                    {attendant.name} - {attendant.phone}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-oneshot-text mb-2">
                Verification Code
              </label>
              <input
                type="text"
                value={attendantCode}
                onChange={(e) => setAttendantCode(e.target.value)}
                placeholder="Enter verification code from attendant"
                className="w-full px-3 py-2 bg-oneshot-card border border-oneshot-border rounded-lg text-oneshot-text placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
              />
            </div>
            <div className="flex gap-3">
              <AnimatedButton
                onClick={handleAttendantVerification}
                disabled={!selectedAttendant || !attendantCode || submitVerificationMutation.isPending}
                className="flex-1"
              >
                {submitVerificationMutation.isPending ? 'Verifying...' : 'Submit Verification'}
              </AnimatedButton>
              <AnimatedButton
                onClick={() => setCurrentStep('requirements')}
                variant="secondary"
                className="flex-1"
              >
                Back
              </AnimatedButton>
            </div>
          </div>
        </GlassCard>
      )}

      {selectedMethod === 'photo' && (
        <GlassCard className="p-6">
          <h3 className="text-lg font-semibold text-oneshot-text mb-4">Photo Verification</h3>
          <div className="space-y-4">
            <div className="text-center">
              <div className="w-32 h-32 bg-oneshot-card border-2 border-dashed border-oneshot-border rounded-lg mx-auto flex items-center justify-center mb-4">
                {capturedPhoto ? (
                  <img src={capturedPhoto} alt="Captured" className="w-full h-full object-cover rounded-lg" />
                ) : (
                  <Camera className="w-8 h-8 text-oneshot-text-muted" />
                )}
              </div>
              <p className="text-sm text-oneshot-text-muted mb-4">
                Take a photo of the match setup or table
              </p>
              <AnimatedButton
                onClick={capturePhoto}
                className="flex items-center gap-2"
              >
                <Camera className="w-4 h-4" />
                {capturedPhoto ? 'Retake Photo' : 'Capture Photo'}
              </AnimatedButton>
            </div>
            <div className="flex gap-3">
              <AnimatedButton
                onClick={handlePhotoVerification}
                disabled={!capturedPhoto || submitVerificationMutation.isPending}
                className="flex-1"
              >
                {submitVerificationMutation.isPending ? 'Submitting...' : 'Submit Photo'}
              </AnimatedButton>
              <AnimatedButton
                onClick={() => setCurrentStep('requirements')}
                variant="secondary"
                className="flex-1"
              >
                Back
              </AnimatedButton>
            </div>
          </div>
        </GlassCard>
      )}

      {selectedMethod === 'agreement' && (
        <GlassCard className="p-6">
          <h3 className="text-lg font-semibold text-oneshot-text mb-4">Challenge Agreement</h3>
          <div className="space-y-4">
            <div className="bg-oneshot-card rounded-lg p-4 max-h-64 overflow-y-auto">
              <h4 className="font-medium text-oneshot-text mb-2">Terms and Conditions</h4>
              <div className="text-sm text-oneshot-text-muted space-y-2">
                <p>1. Both players agree to play fairly and follow standard pool rules.</p>
                <p>2. The stake amount of ₦{challenge.stake_amount.toLocaleString()} will be held in escrow until match completion.</p>
                <p>3. The winner will receive the full stake amount minus platform fees.</p>
                <p>4. Any disputes must be reported within 24 hours of match completion.</p>
                <p>5. Players must arrive on time or forfeit the match.</p>
                <p>6. MatchGuard insurance is active for this challenge.</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="agreement"
                checked={agreementSigned}
                onChange={(e) => setAgreementSigned(e.target.checked)}
                className="w-5 h-5 text-oneshot-primary bg-oneshot-card border-oneshot-border rounded focus:ring-oneshot-primary"
              />
              <label htmlFor="agreement" className="text-sm text-oneshot-text">
                I agree to the terms and conditions of this challenge
              </label>
            </div>
            <div className="flex gap-3">
              <AnimatedButton
                onClick={handleAgreementVerification}
                disabled={!agreementSigned || submitVerificationMutation.isPending}
                className="flex-1"
              >
                {submitVerificationMutation.isPending ? 'Signing...' : 'Sign Agreement'}
              </AnimatedButton>
              <AnimatedButton
                onClick={() => setCurrentStep('requirements')}
                variant="secondary"
                className="flex-1"
              >
                Back
              </AnimatedButton>
            </div>
          </div>
        </GlassCard>
      )}
    </div>
  );

  const renderComplete = () => (
    <div className="text-center py-12">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 200 }}
        className="w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6"
      >
        <CheckCircle className="w-12 h-12 text-green-500" />
      </motion.div>
      <h2 className="text-2xl font-bold text-oneshot-text mb-2">Verification Complete!</h2>
      <p className="text-oneshot-text-muted mb-6">
        All verification requirements have been completed. Your challenge is ready to proceed.
      </p>
      <AnimatedButton onClick={onComplete}>
        Continue to Challenge
      </AnimatedButton>
    </div>
  );

  return (
    <div className="min-h-screen bg-oneshot-bg">
      <div className="container mx-auto px-4 py-8">
        {currentStep === 'requirements' && renderRequirements()}
        {currentStep === 'verification' && renderVerification()}
        {currentStep === 'complete' && renderComplete()}
      </div>
    </div>
  );
};

export default ChallengeVerificationWorkflow;
