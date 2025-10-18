import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MapPin, 
  CheckCircle, 
  XCircle, 
  WarningCircle, 
  ArrowsClockwise, 
  Navigation, 
  Clock,
  Users,
  Star,
  Shield,
  Eye,
  EyeSlash
} from 'phosphor-react';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumTypography,
  PremiumLoadingSpinner,
  PremiumBadge
} from '../ui';
import { useGeofencing } from '../../hooks/useGeofencing';
import { GeofenceResult, Venue } from '../../services/geofencingService';

interface GeofenceValidatorProps {
  onGeofenceResult?: (result: GeofenceResult) => void;
  showVenues?: boolean;
  showDetails?: boolean;
  autoRefresh?: boolean;
  refreshInterval?: number;
  className?: string;
}

const GeofenceValidator: React.FC<GeofenceValidatorProps> = ({
  onGeofenceResult,
  showVenues = true,
  showDetails = true,
  autoRefresh = false,
  refreshInterval = 30000,
  className = ''
}) => {
  const {
    currentLocation,
    locationError,
    isLocationLoading,
    geofenceResult,
    isGeofenceLoading,
    geofenceError,
    nearbyVenues,
    isVenuesLoading,
    venuesError,
    checkGeofence,
    getCurrentLocation,
    getNearbyVenues,
    requestLocationPermission,
    formatDistance,
    getGeofenceStatusMessage
  } = useGeofencing({
    watchLocation: autoRefresh,
    watchInterval: refreshInterval,
    autoCheck: true
  });

  const [isExpanded, setIsExpanded] = useState(false);
  const [permissionRequested, setPermissionRequested] = useState(false);

  // Notify parent component of geofence result
  useEffect(() => {
    if (geofenceResult && onGeofenceResult) {
      onGeofenceResult(geofenceResult);
    }
  }, [geofenceResult, onGeofenceResult]);

  // Auto-load nearby venues when location is available
  useEffect(() => {
    if (currentLocation && showVenues) {
      getNearbyVenues();
    }
  }, [currentLocation, showVenues, getNearbyVenues]);

  const handleRefresh = async () => {
    try {
      await getCurrentLocation();
      await checkGeofence();
      if (showVenues) {
        await getNearbyVenues();
      }
    } catch (error) {
      console.error('Refresh error:', error);
    }
  };

  const handleRequestPermission = async () => {
    setPermissionRequested(true);
    try {
      const granted = await requestLocationPermission();
      if (!granted) {
        // Show instructions for manual permission
        alert('Please enable location access in your browser settings to use this feature.');
      }
    } catch (error) {
      console.error('Permission request error:', error);
    }
  };

  const getStatusIcon = () => {
    if (isGeofenceLoading || isLocationLoading) {
      return <PremiumLoadingSpinner size="sm" />;
    }
    
    if (locationError || geofenceError) {
      return <AlertCircle size={20} className="text-oneshot-warning" />;
    }
    
    if (geofenceResult?.isWithinGeofence) {
      return <CheckCircle size={20} className="text-oneshot-success" />;
    }
    
    return <XCircle size={20} className="text-oneshot-danger" />;
  };

  const getStatusColor = () => {
    if (isGeofenceLoading || isLocationLoading) {
      return 'text-oneshot-info';
    }
    
    if (locationError || geofenceError) {
      return 'text-oneshot-warning';
    }
    
    if (geofenceResult?.isWithinGeofence) {
      return 'text-oneshot-success';
    }
    
    return 'text-oneshot-danger';
  };

  const renderLocationStatus = () => (
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-3">
        {getStatusIcon()}
        <div>
          <PremiumTypography variant="body" className="font-medium">
            Location Status
          </PremiumTypography>
          {currentLocation ? (
            <PremiumTypography variant="caption" color="muted">
              {currentLocation.latitude.toFixed(6)}, {currentLocation.longitude.toFixed(6)}
              {currentLocation.accuracy && (
                <span className="ml-2">±{Math.round(currentLocation.accuracy)}m</span>
              )}
            </PremiumTypography>
          ) : (
            <PremiumTypography variant="caption" color="muted">
              {locationError || 'Getting location...'}
            </PremiumTypography>
          )}
        </div>
      </div>
      
      <div className="flex items-center space-x-2">
        <AnimatedButton
          onClick={handleRefresh}
          variant="outline"
          size="sm"
          disabled={isLocationLoading}
        >
          <Refresh size={16} />
        </AnimatedButton>
        
        {!currentLocation && !permissionRequested && (
          <AnimatedButton
            onClick={handleRequestPermission}
            variant="outline"
            size="sm"
          >
            <Navigation size={16} />
          </AnimatedButton>
        )}
      </div>
    </div>
  );

  const renderGeofenceStatus = () => (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="body" className="font-medium">
          OneShot Venue Access
        </PremiumTypography>
        <PremiumBadge 
          variant={geofenceResult?.isWithinGeofence ? 'success' : 'danger'}
        >
          {geofenceResult?.isWithinGeofence ? 'Within Range' : 'Out of Range'}
        </PremiumBadge>
      </div>
      
      {geofenceResult && (
        <div className={`p-3 rounded-lg ${
          geofenceResult.isWithinGeofence 
            ? 'bg-green-500/10 border border-green-500/20' 
            : 'bg-red-500/10 border border-red-500/20'
        }`}>
          <PremiumTypography 
            variant="body" 
            className={getStatusColor()}
          >
            {getGeofenceStatusMessage(geofenceResult)}
          </PremiumTypography>
          
          {geofenceResult.nearestVenue && (
            <div className="mt-2 text-sm text-oneshot-text-muted">
              <div className="flex items-center">
                <MapPin size={14} className="mr-1" />
                {geofenceResult.nearestVenue.name}
              </div>
              <div className="flex items-center">
                <Navigation size={14} className="mr-1" />
                {formatDistance(geofenceResult.distance || 0)} away
              </div>
            </div>
          )}
        </div>
      )}
      
      {geofenceError && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
          <PremiumTypography variant="body" className="text-red-400">
            {geofenceError}
          </PremiumTypography>
        </div>
      )}
    </div>
  );

  const renderNearbyVenues = () => {
    if (!showVenues) return null;

    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <PremiumTypography variant="body" className="font-medium">
            Nearby OneShot Venues
          </PremiumTypography>
          <AnimatedButton
            onClick={() => setIsExpanded(!isExpanded)}
            variant="outline"
            size="sm"
          >
            {isExpanded ? <EyeSlash size={16} /> : <Eye size={16} />}
          </AnimatedButton>
        </div>
        
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              {isVenuesLoading ? (
                <div className="flex items-center justify-center py-4">
                  <PremiumLoadingSpinner size="sm" />
                  <span className="ml-2 text-oneshot-text-muted">Loading venues...</span>
                </div>
              ) : venuesError ? (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                  <PremiumTypography variant="body" className="text-red-400">
                    {venuesError}
                  </PremiumTypography>
                </div>
              ) : nearbyVenues.length > 0 ? (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {nearbyVenues.map((venue) => (
                    <GlassCard key={venue.id} className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <PremiumTypography variant="body" className="font-medium">
                            {venue.name}
                          </PremiumTypography>
                          <PremiumTypography variant="caption" color="muted">
                            {venue.address}, {venue.city}
                          </PremiumTypography>
                        </div>
                        <div className="text-right">
                          <PremiumBadge 
                            variant={venue.status === 'active' ? 'success' : 'warning'}
                            size="sm"
                          >
                            {venue.status}
                          </PremiumBadge>
                          <div className="text-xs text-oneshot-text-muted mt-1">
                            {formatDistance(
                              currentLocation ? 
                                Math.sqrt(
                                  Math.pow(venue.coordinates.latitude - currentLocation.latitude, 2) +
                                  Math.pow(venue.coordinates.longitude - currentLocation.longitude, 2)
                                ) * 111000 : 0
                            )}
                          </div>
                        </div>
                      </div>
                    </GlassCard>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-oneshot-text-muted">
                  <MapPin size={32} className="mx-auto mb-2 opacity-50" />
                  <PremiumTypography variant="body">
                    No OneShot venues found nearby
                  </PremiumTypography>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <GlassCard className={`p-6 ${className}`}>
      <div className="space-y-4">
        {showDetails && renderLocationStatus()}
        {renderGeofenceStatus()}
        {renderNearbyVenues()}
      </div>
    </GlassCard>
  );
};

export default GeofenceValidator;
