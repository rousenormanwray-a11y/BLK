import { useState, useEffect, useCallback, useRef } from 'react';
import { geofencingService, Location, GeofenceResult, Venue } from '../services/geofencingService';

interface UseGeofencingOptions {
  watchLocation?: boolean;
  watchInterval?: number;
  autoCheck?: boolean;
}

interface UseGeofencingReturn {
  // Location state
  currentLocation: Location | null;
  locationError: string | null;
  isLocationLoading: boolean;
  
  // Geofence state
  geofenceResult: GeofenceResult | null;
  isGeofenceLoading: boolean;
  geofenceError: string | null;
  
  // Venues
  nearbyVenues: Venue[];
  isVenuesLoading: boolean;
  venuesError: string | null;
  
  // Actions
  checkGeofence: (location?: Location) => Promise<GeofenceResult>;
  getCurrentLocation: () => Promise<Location>;
  getNearbyVenues: (radius?: number) => Promise<Venue[]>;
  requestLocationPermission: () => Promise<boolean>;
  
  // Utilities
  formatDistance: (distance: number) => string;
  getGeofenceStatusMessage: (result: GeofenceResult) => string;
}

export const useGeofencing = (options: UseGeofencingOptions = {}): UseGeofencingReturn => {
  const {
    watchLocation = false,
    watchInterval = 30000, // 30 seconds
    autoCheck = true
  } = options;

  // Location state
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isLocationLoading, setIsLocationLoading] = useState(false);

  // Geofence state
  const [geofenceResult, setGeofenceResult] = useState<GeofenceResult | null>(null);
  const [isGeofenceLoading, setIsGeofenceLoading] = useState(false);
  const [geofenceError, setGeofenceError] = useState<string | null>(null);

  // Venues state
  const [nearbyVenues, setNearbyVenues] = useState<Venue[]>([]);
  const [isVenuesLoading, setIsVenuesLoading] = useState(false);
  const [venuesError, setVenuesError] = useState<string | null>(null);

  // Refs for cleanup
  const watchIdRef = useRef<number | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Get current location
  const getCurrentLocation = useCallback(async (): Promise<Location> => {
    setIsLocationLoading(true);
    setLocationError(null);

    try {
      const location = await geofencingService.getCurrentLocation();
      setCurrentLocation(location);
      return location;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to get location';
      setLocationError(errorMessage);
      throw error;
    } finally {
      setIsLocationLoading(false);
    }
  }, []);

  // Check geofence
  const checkGeofence = useCallback(async (location?: Location): Promise<GeofenceResult> => {
    setIsGeofenceLoading(true);
    setGeofenceError(null);

    try {
      const result = await geofencingService.checkGeofence(location);
      setGeofenceResult(result);
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to check geofence';
      setGeofenceError(errorMessage);
      throw error;
    } finally {
      setIsGeofenceLoading(false);
    }
  }, []);

  // Get nearby venues
  const getNearbyVenues = useCallback(async (radius: number = 2000): Promise<Venue[]> => {
    setIsVenuesLoading(true);
    setVenuesError(null);

    try {
      const venues = await geofencingService.getNearbyVenues(radius);
      setNearbyVenues(venues);
      return venues;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to get nearby venues';
      setVenuesError(errorMessage);
      throw error;
    } finally {
      setIsVenuesLoading(false);
    }
  }, []);

  // Request location permission
  const requestLocationPermission = useCallback(async (): Promise<boolean> => {
    try {
      const granted = await geofencingService.requestLocationPermission();
      if (granted && autoCheck) {
        await getCurrentLocation();
        await checkGeofence();
      }
      return granted;
    } catch (error) {
      console.error('Permission request error:', error);
      return false;
    }
  }, [autoCheck, getCurrentLocation, checkGeofence]);

  // Auto-check geofence when location changes
  useEffect(() => {
    if (currentLocation && autoCheck) {
      checkGeofence(currentLocation);
    }
  }, [currentLocation, autoCheck, checkGeofence]);

  // Watch location if enabled
  useEffect(() => {
    if (watchLocation) {
      const startWatching = async () => {
        try {
          const watchId = geofencingService.watchLocation(
            (location) => {
              setCurrentLocation(location);
              setLocationError(null);
            },
            (error) => {
              setLocationError(error.message);
            }
          );

          if (watchId) {
            watchIdRef.current = watchId;
          }
        } catch (error) {
          console.error('Error starting location watch:', error);
        }
      };

      startWatching();
    }

    return () => {
      if (watchIdRef.current) {
        geofencingService.stopWatching(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, [watchLocation]);

  // Periodic geofence check
  useEffect(() => {
    if (watchLocation && watchInterval > 0) {
      intervalRef.current = setInterval(() => {
        if (currentLocation) {
          checkGeofence(currentLocation);
        }
      }, watchInterval);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [watchLocation, watchInterval, currentLocation, checkGeofence]);

  // Initial location and geofence check
  useEffect(() => {
    const initialize = async () => {
      try {
        await getCurrentLocation();
        if (autoCheck) {
          await checkGeofence();
        }
      } catch (error) {
        console.error('Initialization error:', error);
      }
    };

    initialize();
  }, [getCurrentLocation, checkGeofence, autoCheck]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current) {
        geofencingService.stopWatching(watchIdRef.current);
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return {
    // Location state
    currentLocation,
    locationError,
    isLocationLoading,
    
    // Geofence state
    geofenceResult,
    isGeofenceLoading,
    geofenceError,
    
    // Venues
    nearbyVenues,
    isVenuesLoading,
    venuesError,
    
    // Actions
    checkGeofence,
    getCurrentLocation,
    getNearbyVenues,
    requestLocationPermission,
    
    // Utilities
    formatDistance: geofencingService.formatDistance,
    getGeofenceStatusMessage: geofencingService.getGeofenceStatusMessage
  };
};

export default useGeofencing;
