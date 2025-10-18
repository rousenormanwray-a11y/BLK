import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MapPin, 
  Navigation, 
  Shield, 
  Warning, 
  CheckCircle, 
  XCircle,
  Target,
  Users,
  Clock
} from 'lucide-react';
import { apiService } from '../../services/api';

interface LocationData {
  latitude: number;
  longitude: number;
  accuracy?: number;
  timestamp: number;
}

interface GeofencingStatus {
  isWithinVenue: boolean;
  distance: number;
  venueName?: string;
  lastUpdate: number;
}

interface NearbyVenue {
  venue: {
    id: string;
    name: string;
    address: string;
    rating: number;
    hourly_rate: number;
    amenities: string[];
  };
  distance: number;
  distance_meters: number;
}

const GeofencingSystem: React.FC = () => {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [geofencingStatus, setGeofencingStatus] = useState<GeofencingStatus | null>(null);
  const [nearbyVenues, setNearbyVenues] = useState<NearbyVenue[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [permissionStatus, setPermissionStatus] = useState<string>('prompt');
  const [isTracking, setIsTracking] = useState(false);
  const watchIdRef = useRef<number | null>(null);

  useEffect(() => {
    checkLocationPermission();
    return () => {
      if (watchIdRef.current) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  const checkLocationPermission = async () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser');
      return;
    }

    try {
      const permission = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
      setPermissionStatus(permission.state);
    } catch (error) {
      console.log('Permission API not supported');
    }
  };

  const requestLocationPermission = () => {
    setIsLoading(true);
    setError('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const locationData: LocationData = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: Date.now()
        };
        
        setLocation(locationData);
        setPermissionStatus('granted');
        setIsLoading(false);
        
        // Update location on server
        updateLocationOnServer(locationData);
      },
      (error) => {
        setError(getLocationErrorMessage(error.code));
        setPermissionStatus('denied');
        setIsLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes
      }
    );
  };

  const startLocationTracking = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported');
      return;
    }

    setIsTracking(true);
    
    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const locationData: LocationData = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: Date.now()
        };
        
        setLocation(locationData);
        updateLocationOnServer(locationData);
      },
      (error) => {
        setError(getLocationErrorMessage(error.code));
        setIsTracking(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000 // 1 minute
      }
    );
  };

  const stopLocationTracking = () => {
    if (watchIdRef.current) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTracking(false);
  };

  const updateLocationOnServer = async (locationData: LocationData) => {
    try {
      await apiService.request('/geofencing/location', {
        method: 'POST',
        body: JSON.stringify({
          latitude: locationData.latitude,
          longitude: locationData.longitude,
          accuracy: locationData.accuracy
        })
      });
    } catch (error) {
      console.error('Failed to update location on server:', error);
    }
  };

  const getNearbyVenues = async () => {
    if (!location) return;

    try {
      setIsLoading(true);
      const response = await apiService.request(`/geofencing/nearby-venues?latitude=${location.latitude}&longitude=${location.longitude}&radius=5000`);
      
      if (response.success) {
        setNearbyVenues(response.data);
      }
    } catch (error) {
      setError('Failed to fetch nearby venues');
    } finally {
      setIsLoading(false);
    }
  };

  const checkChallengeEligibility = async (challengeId: string) => {
    try {
      const response = await apiService.request(`/geofencing/challenge-eligibility/${challengeId}`);
      
      if (response.success) {
        setGeofencingStatus({
          isWithinVenue: response.data.can_accept,
          distance: response.data.distance,
          venueName: response.data.venue_name,
          lastUpdate: Date.now()
        });
      }
    } catch (error) {
      setError('Failed to check challenge eligibility');
    }
  };

  const getLocationErrorMessage = (code: number): string => {
    switch (code) {
      case 1:
        return 'Location access denied. Please enable location permissions.';
      case 2:
        return 'Location unavailable. Please check your connection.';
      case 3:
        return 'Location request timed out. Please try again.';
      default:
        return 'An error occurred while getting your location.';
    }
  };

  const formatDistance = (meters: number): string => {
    if (meters < 1000) {
      return `${Math.round(meters)}m`;
    }
    return `${(meters / 1000).toFixed(1)}km`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-center gap-3 mb-4"
          >
            <Navigation className="w-8 h-8 text-green-400" />
            <h1 className="text-3xl font-bold text-white">Geofencing System</h1>
          </motion.div>
          <p className="text-gray-400">Location-based venue verification and challenge eligibility</p>
        </div>

        {/* Location Status Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 mb-6 border border-gray-700"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-white flex items-center gap-2">
              <MapPin className="w-5 h-5 text-green-400" />
              Location Status
            </h2>
            <div className="flex items-center gap-2">
              {permissionStatus === 'granted' && (
                <CheckCircle className="w-5 h-5 text-green-400" />
              )}
              {permissionStatus === 'denied' && (
                <XCircle className="w-5 h-5 text-red-400" />
              )}
              <span className="text-sm text-gray-400 capitalize">{permissionStatus}</span>
            </div>
          </div>

          {location ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-700/50 rounded-lg p-3">
                  <p className="text-sm text-gray-400">Latitude</p>
                  <p className="text-white font-mono">{location.latitude.toFixed(6)}</p>
                </div>
                <div className="bg-gray-700/50 rounded-lg p-3">
                  <p className="text-sm text-gray-400">Longitude</p>
                  <p className="text-white font-mono">{location.longitude.toFixed(6)}</p>
                </div>
              </div>
              
              {location.accuracy && (
                <div className="bg-gray-700/50 rounded-lg p-3">
                  <p className="text-sm text-gray-400">Accuracy</p>
                  <p className="text-white">±{Math.round(location.accuracy)}m</p>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={startLocationTracking}
                  disabled={isTracking}
                  className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Navigation className="w-4 h-4" />
                  {isTracking ? 'Tracking...' : 'Start Tracking'}
                </button>
                
                {isTracking && (
                  <button
                    onClick={stopLocationTracking}
                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors"
                  >
                    Stop
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <MapPin className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 mb-4">Location not available</p>
              <button
                onClick={requestLocationPermission}
                disabled={isLoading}
                className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white px-6 py-3 rounded-lg transition-colors flex items-center gap-2 mx-auto"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Getting Location...
                  </>
                ) : (
                  <>
                    <Navigation className="w-4 h-4" />
                    Get My Location
                  </>
                )}
              </button>
            </div>
          )}

          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 bg-red-900/20 border border-red-500/30 rounded-lg p-3"
            >
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-400" />
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Geofencing Status */}
        {geofencingStatus && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 mb-6 border border-gray-700"
          >
            <h2 className="text-xl font-semibold text-white flex items-center gap-2 mb-4">
              <Shield className="w-5 h-5 text-blue-400" />
              Challenge Eligibility
            </h2>
            
            <div className="flex items-center gap-3">
              {geofencingStatus.isWithinVenue ? (
                <CheckCircle className="w-6 h-6 text-green-400" />
              ) : (
                <XCircle className="w-6 h-6 text-red-400" />
              )}
              <div>
                <p className={`font-semibold ${geofencingStatus.isWithinVenue ? 'text-green-400' : 'text-red-400'}`}>
                  {geofencingStatus.isWithinVenue ? 'Eligible' : 'Not Eligible'}
                </p>
                <p className="text-gray-400 text-sm">
                  Distance: {formatDistance(geofencingStatus.distance * 1000)}
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Nearby Venues */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-white flex items-center gap-2">
              <Target className="w-5 h-5 text-purple-400" />
              Nearby Venues
            </h2>
            <button
              onClick={getNearbyVenues}
              disabled={!location || isLoading}
              className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors text-sm"
            >
              {isLoading ? 'Loading...' : 'Refresh'}
            </button>
          </div>

          {nearbyVenues.length > 0 ? (
            <div className="space-y-3">
              {nearbyVenues.map((venueData, index) => (
                <motion.div
                  key={venueData.venue.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-gray-700/50 rounded-lg p-4 hover:bg-gray-700/70 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="text-white font-semibold">{venueData.venue.name}</h3>
                      <p className="text-gray-400 text-sm">{venueData.venue.address}</p>
                      <div className="flex items-center gap-4 mt-2">
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-gray-400" />
                          <span className="text-xs text-gray-400">
                            {formatDistance(venueData.distance_meters)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="w-3 h-3 text-gray-400" />
                          <span className="text-xs text-gray-400">
                            ₦{venueData.venue.hourly_rate}/hr
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1 mb-1">
                        <Clock className="w-3 h-3 text-yellow-400" />
                        <span className="text-xs text-yellow-400">
                          {venueData.venue.rating.toFixed(1)}
                        </span>
                      </div>
                      <button className="text-green-400 text-xs hover:text-green-300 transition-colors">
                        View Details
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Target className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">No nearby venues found</p>
              <p className="text-gray-500 text-sm">Make sure location is enabled and try again</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default GeofencingSystem;
