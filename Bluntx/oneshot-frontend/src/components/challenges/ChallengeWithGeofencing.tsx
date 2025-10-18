import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MapPin, 
  CheckCircle, 
  XCircle, 
  WarningCircle, 
  Navigation, 
  Shield,
  Clock,
  Users,
  Trophy,
  Money,
  GameController
} from 'phosphor-react';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumTypography,
  PremiumLoadingSpinner,
  PremiumBadge,
  PremiumModal
} from '../ui';
import { useGeofencing } from '../../hooks/useGeofencing';
import { GeofenceResult } from '../../services/geofencingService';
import { apiService } from '../../services/api';

interface Challenge {
  id: string;
  challenger: {
    id: string;
    name: string;
    username: string;
    avatar?: string;
  };
  stake: number;
  venue: {
    id: string;
    name: string;
    address: string;
    city: string;
  };
  table: {
    id: string;
    name: string;
  };
  scheduledTime: string;
  status: 'pending' | 'accepted' | 'declined' | 'completed' | 'cancelled';
  insurance?: {
    enabled: boolean;
    coverage: number;
    fee: number;
  };
  description?: string;
}

interface ChallengeWithGeofencingProps {
  challenge: Challenge;
  onAccept: (challengeId: string) => void;
  onDecline: (challengeId: string) => void;
  onViewDetails: (challengeId: string) => void;
  className?: string;
}

const ChallengeWithGeofencing: React.FC<ChallengeWithGeofencingProps> = ({
  challenge,
  onAccept,
  onDecline,
  onViewDetails,
  className = ''
}) => {
  const {
    geofenceResult,
    isGeofenceLoading,
    geofenceError,
    checkGeofence,
    getCurrentLocation,
    requestLocationPermission,
    formatDistance,
    getGeofenceStatusMessage
  } = useGeofencing({
    autoCheck: true
  });

  const [isCheckingLocation, setIsCheckingLocation] = useState(false);
  const [showGeofenceModal, setShowGeofenceModal] = useState(false);
  const [acceptAttempted, setAcceptAttempted] = useState(false);

  // Check geofence when component mounts
  useEffect(() => {
    const checkInitialGeofence = async () => {
      try {
        await checkGeofence();
      } catch (error) {
        console.error('Initial geofence check failed:', error);
      }
    };

    checkInitialGeofence();
  }, [checkGeofence]);

  const handleAcceptChallenge = async () => {
    setAcceptAttempted(true);
    setIsCheckingLocation(true);

    try {
      // First, ensure we have current location
      await getCurrentLocation();
      
      // Check geofence
      const result = await checkGeofence();
      
      if (result.isWithinGeofence) {
        // Validate with backend
        const validationResult = await apiService.request('/challenges/geofence-verify', {
          method: 'POST',
          body: JSON.stringify({
            challengeId: challenge.id,
            venueId: challenge.venue.id,
            verified: true
          })
        });

        if (validationResult.success) {
          onAccept(challenge.id);
        } else {
          setShowGeofenceModal(true);
        }
      } else {
        setShowGeofenceModal(true);
      }
    } catch (error) {
      console.error('Geofence validation error:', error);
      setShowGeofenceModal(true);
    } finally {
      setIsCheckingLocation(false);
    }
  };

  const handleRequestLocationPermission = async () => {
    try {
      const granted = await requestLocationPermission();
      if (granted) {
        await checkGeofence();
      } else {
        alert('Location access is required to accept challenges. Please enable location access in your browser settings.');
      }
    } catch (error) {
      console.error('Permission request error:', error);
    }
  };

  const getGeofenceStatus = () => {
    if (isGeofenceLoading || isCheckingLocation) {
      return {
        icon: <PremiumLoadingSpinner size="sm" />,
        text: 'Checking location...',
        color: 'text-oneshot-info',
        badge: 'warning' as const
      };
    }

    if (geofenceError) {
      return {
        icon: <AlertCircle size={16} className="text-oneshot-warning" />,
        text: 'Location error',
        color: 'text-oneshot-warning',
        badge: 'warning' as const
      };
    }

    if (geofenceResult?.isWithinGeofence) {
      return {
        icon: <CheckCircle size={16} className="text-oneshot-success" />,
        text: 'At OneShot venue',
        color: 'text-oneshot-success',
        badge: 'success' as const
      };
    }

    return {
      icon: <XCircle size={16} className="text-oneshot-danger" />,
      text: 'Not at venue',
      color: 'text-oneshot-danger',
      badge: 'danger' as const
    };
  };

  const geofenceStatus = getGeofenceStatus();
  const canAccept = geofenceResult?.isWithinGeofence && !isGeofenceLoading && !isCheckingLocation;

  return (
    <>
      <GlassCard className={`p-6 ${className}`}>
        <div className="space-y-4">
          {/* Challenge Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                <Trophy size={24} className="text-oneshot-primary" />
              </div>
              <div>
                <PremiumTypography variant="h4" className="font-semibold">
                  Challenge from {challenge.challenger.name}
                </PremiumTypography>
                <PremiumTypography variant="caption" color="muted">
                  @{challenge.challenger.username}
                </PremiumTypography>
              </div>
            </div>
            <PremiumBadge variant={geofenceStatus.badge}>
              {geofenceStatus.icon}
              <span className="ml-1">{geofenceStatus.text}</span>
            </PremiumBadge>
          </div>

          {/* Challenge Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center">
                <Money size={20} className="mr-3 text-oneshot-gold" />
                <div>
                  <PremiumTypography variant="body" className="font-medium">
                    ₦{challenge.stake.toLocaleString()}
                  </PremiumTypography>
                  <PremiumTypography variant="caption" color="muted">
                    Stake Amount
                  </PremiumTypography>
                </div>
              </div>
              
              <div className="flex items-center">
                <MapPin size={20} className="mr-3 text-oneshot-accent" />
                <div>
                  <PremiumTypography variant="body" className="font-medium">
                    {challenge.venue.name}
                  </PremiumTypography>
                  <PremiumTypography variant="caption" color="muted">
                    {challenge.venue.address}, {challenge.venue.city}
                  </PremiumTypography>
                </div>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center">
                <GameController size={20} className="mr-3 text-oneshot-info" />
                <div>
                  <PremiumTypography variant="body" className="font-medium">
                    {challenge.table.name}
                  </PremiumTypography>
                  <PremiumTypography variant="caption" color="muted">
                    Table
                  </PremiumTypography>
                </div>
              </div>
              
              <div className="flex items-center">
                <Clock size={20} className="mr-3 text-oneshot-warning" />
                <div>
                  <PremiumTypography variant="body" className="font-medium">
                    {new Date(challenge.scheduledTime).toLocaleString()}
                  </PremiumTypography>
                  <PremiumTypography variant="caption" color="muted">
                    Scheduled Time
                  </PremiumTypography>
                </div>
              </div>
            </div>
          </div>

          {/* Geofence Status */}
          <div className={`p-4 rounded-lg border ${
            geofenceResult?.isWithinGeofence 
              ? 'bg-green-500/10 border-green-500/20' 
              : 'bg-red-500/10 border-red-500/20'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {geofenceStatus.icon}
                <div>
                  <PremiumTypography variant="body" className={geofenceStatus.color}>
                    {geofenceResult ? getGeofenceStatusMessage(geofenceResult) : 'Checking location...'}
                  </PremiumTypography>
                  {geofenceResult?.nearestVenue && (
                    <PremiumTypography variant="caption" color="muted">
                      Nearest venue: {geofenceResult.nearestVenue.name} ({formatDistance(geofenceResult.distance || 0)} away)
                    </PremiumTypography>
                  )}
                </div>
              </div>
              
              {!geofenceResult && (
                <AnimatedButton
                  onClick={handleRequestLocationPermission}
                  variant="outline"
                  size="sm"
                >
                  <Navigation size={16} />
                </AnimatedButton>
              )}
            </div>
          </div>

          {/* Challenge Description */}
          {challenge.description && (
            <div className="p-4 bg-oneshot-bg rounded-lg">
              <PremiumTypography variant="body" color="muted">
                "{challenge.description}"
              </PremiumTypography>
            </div>
          )}

          {/* Insurance Info */}
          {challenge.insurance?.enabled && (
            <div className="flex items-center p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
              <Shield size={20} className="mr-3 text-blue-400" />
              <div>
                <PremiumTypography variant="body" className="text-blue-400">
                  MatchGuard Insurance Active
                </PremiumTypography>
                <PremiumTypography variant="caption" color="muted">
                  {challenge.insurance.coverage}% coverage (₦{challenge.insurance.fee} fee)
                </PremiumTypography>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <AnimatedButton
              onClick={handleAcceptChallenge}
              disabled={!canAccept || isCheckingLocation}
              className="flex-1"
            >
              {isCheckingLocation ? (
                <>
                  <PremiumLoadingSpinner size="sm" className="mr-2" />
                  Verifying Location...
                </>
              ) : (
                <>
                  <CheckCircle size={20} className="mr-2" />
                  Accept Challenge
                </>
              )}
            </AnimatedButton>
            
            <AnimatedButton
              onClick={() => onDecline(challenge.id)}
              variant="outline"
              className="flex-1"
            >
              <XCircle size={20} className="mr-2" />
              Decline
            </AnimatedButton>
            
            <AnimatedButton
              onClick={() => onViewDetails(challenge.id)}
              variant="outline"
            >
              <Users size={20} />
            </AnimatedButton>
          </div>
        </div>
      </GlassCard>

      {/* Geofence Modal */}
      <PremiumModal
        isOpen={showGeofenceModal}
        onClose={() => setShowGeofenceModal(false)}
        title="Location Verification Required"
      >
        <div className="space-y-6">
          <div className="text-center">
            <MapPin size={48} className="mx-auto mb-4 text-oneshot-warning" />
            <PremiumTypography variant="h3" className="mb-2">
              You Must Be at a OneShot Venue
            </PremiumTypography>
            <PremiumTypography variant="body" color="muted">
              To accept this challenge, you need to be within 500 meters of a OneShot venue.
            </PremiumTypography>
          </div>

          {geofenceResult && (
            <div className={`p-4 rounded-lg ${
              geofenceResult.isWithinGeofence 
                ? 'bg-green-500/10 border border-green-500/20' 
                : 'bg-red-500/10 border border-red-500/20'
            }`}>
              <PremiumTypography variant="body" className={
                geofenceResult.isWithinGeofence ? 'text-green-400' : 'text-red-400'
              }>
                {getGeofenceStatusMessage(geofenceResult)}
              </PremiumTypography>
            </div>
          )}

          <div className="space-y-3">
            <AnimatedButton
              onClick={() => {
                setShowGeofenceModal(false);
                handleRequestLocationPermission();
              }}
              className="w-full"
            >
              <Navigation size={20} className="mr-2" />
              Check Location Again
            </AnimatedButton>
            
            <AnimatedButton
              onClick={() => setShowGeofenceModal(false)}
              variant="outline"
              className="w-full"
            >
              Close
            </AnimatedButton>
          </div>
        </div>
      </PremiumModal>
    </>
  );
};

export default ChallengeWithGeofencing;
