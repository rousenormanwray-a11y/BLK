import { apiService } from './api';

export interface Location {
  latitude: number;
  longitude: number;
  accuracy?: number;
  timestamp?: number;
}

export interface Venue {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  radius: number; // in meters
  status: 'active' | 'inactive' | 'maintenance';
  commissionRate: number;
}

export interface GeofenceResult {
  isWithinGeofence: boolean;
  nearestVenue?: Venue;
  distance?: number; // in meters
  message?: string;
}

class GeofencingService {
  private readonly GEOFENCE_RADIUS = 500; // 500 meters as per specification
  private readonly EARTH_RADIUS = 6371000; // Earth's radius in meters

  /**
   * Calculate distance between two points using Haversine formula
   */
  private calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return this.EARTH_RADIUS * c;
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  /**
   * Get user's current location
   */
  async getCurrentLocation(): Promise<Location> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser'));
        return;
      }

      const options: PositionOptions = {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes
      };

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: position.timestamp
          });
        },
        (error) => {
          let message = 'Unable to get location';
          switch (error.code) {
            case error.PERMISSION_DENIED:
              message = 'Location access denied by user';
              break;
            case error.POSITION_UNAVAILABLE:
              message = 'Location information unavailable';
              break;
            case error.TIMEOUT:
              message = 'Location request timed out';
              break;
          }
          reject(new Error(message));
        },
        options
      );
    });
  }

  /**
   * Get all active OneShot venues
   */
  async getActiveVenues(): Promise<Venue[]> {
    try {
      const response = await apiService.request('/venues/active');
      return response.data || [];
    } catch (error) {
      console.error('Error fetching venues:', error);
      return [];
    }
  }

  /**
   * Check if user is within geofence of any OneShot venue
   */
  async checkGeofence(userLocation?: Location): Promise<GeofenceResult> {
    try {
      // Get user location if not provided
      const location = userLocation || await this.getCurrentLocation();
      
      // Get active venues
      const venues = await this.getActiveVenues();
      
      if (venues.length === 0) {
        return {
          isWithinGeofence: false,
          message: 'No OneShot venues available in your area'
        };
      }

      // Find nearest venue and check distance
      let nearestVenue: Venue | undefined;
      let minDistance = Infinity;

      for (const venue of venues) {
        const distance = this.calculateDistance(
          location.latitude,
          location.longitude,
          venue.coordinates.latitude,
          venue.coordinates.longitude
        );

        if (distance < minDistance) {
          minDistance = distance;
          nearestVenue = venue;
        }
      }

      const isWithinGeofence = minDistance <= this.GEOFENCE_RADIUS;

      return {
        isWithinGeofence,
        nearestVenue,
        distance: Math.round(minDistance),
        message: isWithinGeofence 
          ? `You're at ${nearestVenue?.name} (${Math.round(minDistance)}m away)`
          : `You must be within 500m of a OneShot venue. Nearest: ${nearestVenue?.name} (${Math.round(minDistance)}m away)`
      };
    } catch (error) {
      console.error('Geofence check error:', error);
      return {
        isWithinGeofence: false,
        message: 'Unable to verify location. Please check your GPS settings.'
      };
    }
  }

  /**
   * Validate challenge acceptance with geofencing
   */
  async validateChallengeAcceptance(challengeId: string): Promise<GeofenceResult> {
    try {
      const geofenceResult = await this.checkGeofence();
      
      if (geofenceResult.isWithinGeofence && geofenceResult.nearestVenue) {
        // Log the geofence verification
        await apiService.request('/challenges/geofence-verify', {
          method: 'POST',
          body: JSON.stringify({
            challengeId,
            venueId: geofenceResult.nearestVenue.id,
            distance: geofenceResult.distance,
            verified: true
          })
        });
      }

      return geofenceResult;
    } catch (error) {
      console.error('Challenge geofence validation error:', error);
      return {
        isWithinGeofence: false,
        message: 'Unable to verify location for challenge acceptance'
      };
    }
  }

  /**
   * Get nearby venues within a specified radius
   */
  async getNearbyVenues(radius: number = 2000): Promise<Venue[]> {
    try {
      const location = await this.getCurrentLocation();
      const venues = await this.getActiveVenues();
      
      return venues.filter(venue => {
        const distance = this.calculateDistance(
          location.latitude,
          location.longitude,
          venue.coordinates.latitude,
          venue.coordinates.longitude
        );
        return distance <= radius;
      }).sort((a, b) => {
        const distanceA = this.calculateDistance(
          location.latitude,
          location.longitude,
          a.coordinates.latitude,
          a.coordinates.longitude
        );
        const distanceB = this.calculateDistance(
          location.latitude,
          location.longitude,
          b.coordinates.latitude,
          b.coordinates.longitude
        );
        return distanceA - distanceB;
      });
    } catch (error) {
      console.error('Error getting nearby venues:', error);
      return [];
    }
  }

  /**
   * Watch user's location for geofence changes
   */
  watchLocation(
    onLocationChange: (location: Location) => void,
    onError: (error: Error) => void
  ): number | null {
    if (!navigator.geolocation) {
      onError(new Error('Geolocation is not supported'));
      return null;
    }

    const options: PositionOptions = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 60000 // 1 minute
    };

    return navigator.geolocation.watchPosition(
      (position) => {
        onLocationChange({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp
        });
      },
      (error) => {
        let message = 'Location watch error';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            message = 'Location access denied';
            break;
          case error.POSITION_UNAVAILABLE:
            message = 'Location unavailable';
            break;
          case error.TIMEOUT:
            message = 'Location timeout';
            break;
        }
        onError(new Error(message));
      },
      options
    );
  }

  /**
   * Stop watching location
   */
  stopWatching(watchId: number): void {
    navigator.geolocation.clearWatch(watchId);
  }

  /**
   * Request location permissions
   */
  async requestLocationPermission(): Promise<boolean> {
    if (!navigator.permissions) {
      // Fallback for browsers that don't support permissions API
      try {
        await this.getCurrentLocation();
        return true;
      } catch {
        return false;
      }
    }

    try {
      const permission = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
      
      if (permission.state === 'granted') {
        return true;
      } else if (permission.state === 'prompt') {
        try {
          await this.getCurrentLocation();
          return true;
        } catch {
          return false;
        }
      } else {
        return false;
      }
    } catch (error) {
      console.error('Permission check error:', error);
      return false;
    }
  }

  /**
   * Format distance for display
   */
  formatDistance(distance: number): string {
    if (distance < 1000) {
      return `${Math.round(distance)}m`;
    } else {
      return `${(distance / 1000).toFixed(1)}km`;
    }
  }

  /**
   * Get geofence status message
   */
  getGeofenceStatusMessage(result: GeofenceResult): string {
    if (result.isWithinGeofence) {
      return `✅ ${result.message}`;
    } else {
      return `❌ ${result.message}`;
    }
  }
}

export const geofencingService = new GeofencingService();
export default geofencingService;
