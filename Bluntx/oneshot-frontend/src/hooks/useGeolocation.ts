import { useState, useEffect, useCallback } from 'react';
import { websocketService } from '../services/websocketService';

interface GeolocationState {
  latitude: number | null;
  longitude: number | null;
  accuracy: number | null;
  error: string | null;
  loading: boolean;
  permission: 'granted' | 'denied' | 'prompt' | 'unknown';
}

interface LocationUpdateOptions {
  enableHighAccuracy?: boolean;
  timeout?: number;
  maximumAge?: number;
  watchPosition?: boolean;
  updateInterval?: number;
}

export const useGeolocation = (options: LocationUpdateOptions = {}) => {
  const {
    enableHighAccuracy = true,
    timeout = 10000,
    maximumAge = 300000, // 5 minutes
    watchPosition = false,
    updateInterval = 30000, // 30 seconds
  } = options;

  const [state, setState] = useState<GeolocationState>({
    latitude: null,
    longitude: null,
    accuracy: null,
    error: null,
    loading: true,
    permission: 'unknown',
  });

  const [watchId, setWatchId] = useState<number | null>(null);

  // Check geolocation permission
  const checkPermission = useCallback(async () => {
    if (!navigator.permissions) {
      setState(prev => ({ ...prev, permission: 'unknown' }));
      return;
    }

    try {
      const permission = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
      setState(prev => ({ ...prev, permission: permission.state as any }));
      
      permission.onchange = () => {
        setState(prev => ({ ...prev, permission: permission.state as any }));
      };
    } catch (error) {
      console.warn('Permission API not supported:', error);
      setState(prev => ({ ...prev, permission: 'unknown' }));
    }
  }, []);

  // Get current position
  const getCurrentPosition = useCallback((forceRefresh = false) => {
    if (!navigator.geolocation) {
      setState(prev => ({
        ...prev,
        error: 'Geolocation is not supported by this browser',
        loading: false,
      }));
      return;
    }

    setState(prev => ({ ...prev, loading: true, error: null }));

    const positionOptions: PositionOptions = {
      enableHighAccuracy,
      timeout,
      maximumAge: forceRefresh ? 0 : maximumAge,
    };

    const success = (position: GeolocationPosition) => {
      const newState = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
        error: null,
        loading: false,
        permission: 'granted' as const,
      };

      setState(newState);

      // Send location update via WebSocket if connected
      if (websocketService.isConnected()) {
        websocketService.updateLocation(position.coords.latitude, position.coords.longitude);
      }

      // Store location in localStorage for offline use
      localStorage.setItem('lastKnownLocation', JSON.stringify({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
        timestamp: Date.now(),
      }));
    };

    const error = (error: GeolocationPositionError) => {
      let errorMessage = 'Unknown error occurred';
      
      switch (error.code) {
        case error.PERMISSION_DENIED:
          errorMessage = 'Location access denied by user';
          setState(prev => ({ ...prev, permission: 'denied' }));
          break;
        case error.POSITION_UNAVAILABLE:
          errorMessage = 'Location information unavailable';
          break;
        case error.TIMEOUT:
          errorMessage = 'Location request timed out';
          break;
      }

      setState(prev => ({
        ...prev,
        error: errorMessage,
        loading: false,
      }));
    };

    navigator.geolocation.getCurrentPosition(success, error, positionOptions);
  }, [enableHighAccuracy, timeout, maximumAge]);

  // Start watching position
  const startWatching = useCallback(() => {
    if (!navigator.geolocation || watchId !== null) return;

    const positionOptions: PositionOptions = {
      enableHighAccuracy,
      timeout,
      maximumAge: 0, // Always get fresh location when watching
    };

    const success = (position: GeolocationPosition) => {
      const newState = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
        error: null,
        loading: false,
        permission: 'granted' as const,
      };

      setState(newState);

      // Send location update via WebSocket
      if (websocketService.isConnected()) {
        websocketService.updateLocation(position.coords.latitude, position.coords.longitude);
      }
    };

    const error = (error: GeolocationPositionError) => {
      console.error('Geolocation watch error:', error);
    };

    const id = navigator.geolocation.watchPosition(success, error, positionOptions);
    setWatchId(id);
  }, [enableHighAccuracy, timeout, watchId]);

  // Stop watching position
  const stopWatching = useCallback(() => {
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
    }
  }, [watchId]);

  // Refresh location
  const refreshLocation = useCallback(() => {
    getCurrentPosition(true);
  }, [getCurrentPosition]);

  // Get last known location from localStorage
  const getLastKnownLocation = useCallback(() => {
    try {
      const stored = localStorage.getItem('lastKnownLocation');
      if (stored) {
        const location = JSON.parse(stored);
        const age = Date.now() - location.timestamp;
        
        // Only use if less than 1 hour old
        if (age < 3600000) {
          setState(prev => ({
            ...prev,
            latitude: location.latitude,
            longitude: location.longitude,
            accuracy: location.accuracy,
            loading: false,
          }));
          return true;
        }
      }
    } catch (error) {
      console.error('Failed to get last known location:', error);
    }
    return false;
  }, []);

  // Initialize geolocation
  useEffect(() => {
    checkPermission();
    
    // Try to get last known location first
    if (!getLastKnownLocation()) {
      getCurrentPosition();
    }

    // Set up periodic updates if watching is enabled
    let updateTimer: NodeJS.Timeout | null = null;
    
    if (watchPosition) {
      startWatching();
      updateTimer = setInterval(() => {
        getCurrentPosition();
      }, updateInterval);
    }

    return () => {
      if (updateTimer) {
        clearInterval(updateTimer);
      }
      stopWatching();
    };
  }, [checkPermission, getLastKnownLocation, getCurrentPosition, watchPosition, startWatching, stopWatching, updateInterval]);

  // Calculate distance between two points (Haversine formula)
  const calculateDistance = useCallback((lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }, []);

  // Get formatted address from coordinates (requires reverse geocoding service)
  const getAddress = useCallback(async (latitude: number, longitude: number): Promise<string | null> => {
    try {
      // This would typically use a geocoding service like Google Maps API
      // For now, return coordinates as a string
      return `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
    } catch (error) {
      console.error('Failed to get address:', error);
      return null;
    }
  }, []);

  return {
    ...state,
    refreshLocation,
    startWatching,
    stopWatching,
    calculateDistance,
    getAddress,
    hasLocation: state.latitude !== null && state.longitude !== null,
    isWatching: watchId !== null,
  };
};
