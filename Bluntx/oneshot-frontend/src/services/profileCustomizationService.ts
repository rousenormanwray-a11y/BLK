import { apiService } from './api';

export interface ProfileCustomization {
  id: string;
  userId: string;
  flexGallery: FlexGalleryItem[];
  statusSong: StatusSong | null;
  profileTheme: ProfileTheme;
  avatarFrame: AvatarFrame | null;
  title: string;
  bio: string;
  location: string;
  socialLinks: SocialLink[];
  premiumFeatures: PremiumFeature[];
  customizationSettings: CustomizationSettings;
  isPublic: boolean;
  lastUpdated: string;
}

export interface FlexGalleryItem {
  id: string;
  type: 'image' | 'video' | 'gif';
  url: string;
  thumbnailUrl?: string;
  caption?: string;
  position: number;
  isPublic: boolean;
  uploadedAt: string;
  metadata?: {
    width?: number;
    height?: number;
    duration?: number;
    fileSize?: number;
  };
}

export interface StatusSong {
  id: string;
  title: string;
  artist: string;
  duration: number;
  audioUrl: string;
  previewUrl: string;
  albumArt?: string;
  genre?: string;
  mood?: string;
  isCustom: boolean;
  uploadedAt: string;
}

export interface ProfileTheme {
  id: string;
  name: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
  layout: 'default' | 'minimal' | 'gaming' | 'music' | 'sports' | 'nigerian';
  animations: boolean;
  effects: string[];
  isPremium: boolean;
}

export interface AvatarFrame {
  id: string;
  name: string;
  description: string;
  frameUrl: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  unlockRequirements?: {
    level?: number;
    achievement?: string;
    purchase?: boolean;
  };
  isUnlocked: boolean;
}

export interface SocialLink {
  platform: 'instagram' | 'twitter' | 'tiktok' | 'youtube' | 'spotify' | 'soundcloud' | 'custom';
  url: string;
  displayName?: string;
  isVerified: boolean;
}

export interface PremiumFeature {
  id: string;
  name: string;
  description: string;
  type: 'gallery' | 'music' | 'theme' | 'frame' | 'animation' | 'analytics';
  isActive: boolean;
  expiresAt?: string;
  usageLimit?: number;
  usageCount: number;
}

export interface CustomizationSettings {
  showOnlineStatus: boolean;
  showLastSeen: boolean;
  allowMessages: boolean;
  allowChallenges: boolean;
  showAchievements: boolean;
  showStatistics: boolean;
  showSocialLinks: boolean;
  autoPlayMusic: boolean;
  musicVolume: number;
  animationSpeed: 'slow' | 'normal' | 'fast';
  themeMode: 'light' | 'dark' | 'auto';
}

export interface ProfileAnalytics {
  profileViews: number;
  uniqueVisitors: number;
  galleryViews: number;
  musicPlays: number;
  socialClicks: number;
  lastViewed: string;
  topVisitors: Array<{
    userId: string;
    username: string;
    viewCount: number;
    lastVisit: string;
  }>;
  popularContent: Array<{
    id: string;
    type: string;
    views: number;
    interactions: number;
  }>;
}

export interface ProfileTemplate {
  id: string;
  name: string;
  description: string;
  category: 'gaming' | 'music' | 'sports' | 'lifestyle' | 'nigerian' | 'minimal';
  previewImage: string;
  theme: ProfileTheme;
  layout: any;
  isPremium: boolean;
  isPopular: boolean;
  usageCount: number;
}

class ProfileCustomizationService {
  private baseUrl = '/api/profile-customization';

  // Get user's profile customization
  async getProfileCustomization(userId?: string): Promise<ProfileCustomization> {
    try {
      const url = userId ? `${this.baseUrl}/user/${userId}` : `${this.baseUrl}/my-profile`;
      const response = await apiService.get(url);
      return response.data;
    } catch (error) {
      console.error('Get profile customization error:', error);
      throw error;
    }
  }

  // Update profile customization
  async updateProfileCustomization(updates: Partial<ProfileCustomization>): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const response = await apiService.put(`${this.baseUrl}/my-profile`, updates);
      return response.data;
    } catch (error) {
      console.error('Update profile customization error:', error);
      throw error;
    }
  }

  // Upload flex gallery item
  async uploadFlexGalleryItem(itemData: {
    type: 'image' | 'video' | 'gif';
    file: File;
    caption?: string;
    isPublic?: boolean;
  }): Promise<{
    success: boolean;
    message: string;
    item: FlexGalleryItem;
  }> {
    try {
      const formData = new FormData();
      formData.append('type', itemData.type);
      formData.append('file', itemData.file);
      if (itemData.caption) formData.append('caption', itemData.caption);
      if (itemData.isPublic !== undefined) formData.append('isPublic', itemData.isPublic.toString());

      const response = await apiService.post(`${this.baseUrl}/flex-gallery/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Upload flex gallery item error:', error);
      throw error;
    }
  }

  // Update flex gallery item
  async updateFlexGalleryItem(itemId: string, updates: Partial<FlexGalleryItem>): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const response = await apiService.put(`${this.baseUrl}/flex-gallery/${itemId}`, updates);
      return response.data;
    } catch (error) {
      console.error('Update flex gallery item error:', error);
      throw error;
    }
  }

  // Delete flex gallery item
  async deleteFlexGalleryItem(itemId: string): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const response = await apiService.delete(`${this.baseUrl}/flex-gallery/${itemId}`);
      return response.data;
    } catch (error) {
      console.error('Delete flex gallery item error:', error);
      throw error;
    }
  }

  // Reorder flex gallery items
  async reorderFlexGalleryItems(itemIds: string[]): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const response = await apiService.post(`${this.baseUrl}/flex-gallery/reorder`, {
        itemIds
      });
      return response.data;
    } catch (error) {
      console.error('Reorder flex gallery items error:', error);
      throw error;
    }
  }

  // Set status song
  async setStatusSong(songData: {
    title: string;
    artist: string;
    audioFile?: File;
    audioUrl?: string;
    albumArt?: File;
    genre?: string;
    mood?: string;
  }): Promise<{
    success: boolean;
    message: string;
    song: StatusSong;
  }> {
    try {
      const formData = new FormData();
      formData.append('title', songData.title);
      formData.append('artist', songData.artist);
      if (songData.audioFile) formData.append('audioFile', songData.audioFile);
      if (songData.audioUrl) formData.append('audioUrl', songData.audioUrl);
      if (songData.albumArt) formData.append('albumArt', songData.albumArt);
      if (songData.genre) formData.append('genre', songData.genre);
      if (songData.mood) formData.append('mood', songData.mood);

      const response = await apiService.post(`${this.baseUrl}/status-song`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Set status song error:', error);
      throw error;
    }
  }

  // Remove status song
  async removeStatusSong(): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const response = await apiService.delete(`${this.baseUrl}/status-song`);
      return response.data;
    } catch (error) {
      console.error('Remove status song error:', error);
      throw error;
    }
  }

  // Get available profile themes
  async getProfileThemes(): Promise<ProfileTheme[]> {
    try {
      const response = await apiService.get(`${this.baseUrl}/themes`);
      return response.data;
    } catch (error) {
      console.error('Get profile themes error:', error);
      throw error;
    }
  }

  // Set profile theme
  async setProfileTheme(themeId: string): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const response = await apiService.post(`${this.baseUrl}/theme`, {
        themeId
      });
      return response.data;
    } catch (error) {
      console.error('Set profile theme error:', error);
      throw error;
    }
  }

  // Get available avatar frames
  async getAvatarFrames(): Promise<AvatarFrame[]> {
    try {
      const response = await apiService.get(`${this.baseUrl}/avatar-frames`);
      return response.data;
    } catch (error) {
      console.error('Get avatar frames error:', error);
      throw error;
    }
  }

  // Set avatar frame
  async setAvatarFrame(frameId: string): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const response = await apiService.post(`${this.baseUrl}/avatar-frame`, {
        frameId
      });
      return response.data;
    } catch (error) {
      console.error('Set avatar frame error:', error);
      throw error;
    }
  }

  // Add social link
  async addSocialLink(linkData: {
    platform: string;
    url: string;
    displayName?: string;
  }): Promise<{
    success: boolean;
    message: string;
    link: SocialLink;
  }> {
    try {
      const response = await apiService.post(`${this.baseUrl}/social-links`, linkData);
      return response.data;
    } catch (error) {
      console.error('Add social link error:', error);
      throw error;
    }
  }

  // Update social link
  async updateSocialLink(linkId: string, updates: Partial<SocialLink>): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const response = await apiService.put(`${this.baseUrl}/social-links/${linkId}`, updates);
      return response.data;
    } catch (error) {
      console.error('Update social link error:', error);
      throw error;
    }
  }

  // Delete social link
  async deleteSocialLink(linkId: string): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const response = await apiService.delete(`${this.baseUrl}/social-links/${linkId}`);
      return response.data;
    } catch (error) {
      console.error('Delete social link error:', error);
      throw error;
    }
  }

  // Get premium features
  async getPremiumFeatures(): Promise<PremiumFeature[]> {
    try {
      const response = await apiService.get(`${this.baseUrl}/premium-features`);
      return response.data;
    } catch (error) {
      console.error('Get premium features error:', error);
      throw error;
    }
  }

  // Purchase premium feature
  async purchasePremiumFeature(featureId: string, paymentData: {
    paymentMethod: string;
    paymentReference: string;
  }): Promise<{
    success: boolean;
    message: string;
    feature: PremiumFeature;
  }> {
    try {
      const response = await apiService.post(`${this.baseUrl}/premium-features/${featureId}/purchase`, paymentData);
      return response.data;
    } catch (error) {
      console.error('Purchase premium feature error:', error);
      throw error;
    }
  }

  // Get profile templates
  async getProfileTemplates(): Promise<ProfileTemplate[]> {
    try {
      const response = await apiService.get(`${this.baseUrl}/templates`);
      return response.data;
    } catch (error) {
      console.error('Get profile templates error:', error);
      throw error;
    }
  }

  // Apply profile template
  async applyProfileTemplate(templateId: string): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const response = await apiService.post(`${this.baseUrl}/templates/${templateId}/apply`);
      return response.data;
    } catch (error) {
      console.error('Apply profile template error:', error);
      throw error;
    }
  }

  // Get profile analytics
  async getProfileAnalytics(): Promise<ProfileAnalytics> {
    try {
      const response = await apiService.get(`${this.baseUrl}/analytics`);
      return response.data;
    } catch (error) {
      console.error('Get profile analytics error:', error);
      throw error;
    }
  }

  // Update customization settings
  async updateCustomizationSettings(settings: Partial<CustomizationSettings>): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const response = await apiService.put(`${this.baseUrl}/settings`, settings);
      return response.data;
    } catch (error) {
      console.error('Update customization settings error:', error);
      throw error;
    }
  }

  // Search profiles
  async searchProfiles(query: string, filters?: {
    location?: string;
    interests?: string[];
    hasMusic?: boolean;
    hasGallery?: boolean;
    limit?: number;
    offset?: number;
  }): Promise<{
    profiles: Array<{
      userId: string;
      username: string;
      avatar?: string;
      title: string;
      bio: string;
      location: string;
      hasMusic: boolean;
      hasGallery: boolean;
      isOnline: boolean;
      lastSeen: string;
    }>;
    total: number;
    hasMore: boolean;
  }> {
    try {
      const response = await apiService.get(`${this.baseUrl}/search`, {
        params: { query, ...filters }
      });
      return response.data;
    } catch (error) {
      console.error('Search profiles error:', error);
      throw error;
    }
  }

  // Get trending profiles
  async getTrendingProfiles(limit = 20): Promise<Array<{
    userId: string;
    username: string;
    avatar?: string;
    title: string;
    profileViews: number;
    isOnline: boolean;
    hasMusic: boolean;
    hasGallery: boolean;
  }>> {
    try {
      const response = await apiService.get(`${this.baseUrl}/trending`, {
        params: { limit }
      });
      return response.data;
    } catch (error) {
      console.error('Get trending profiles error:', error);
      throw error;
    }
  }

  // Utility functions
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  formatDuration(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }

  getRarityColor(rarity: string): string {
    switch (rarity) {
      case 'common': return 'text-gray-500';
      case 'rare': return 'text-blue-500';
      case 'epic': return 'text-purple-500';
      case 'legendary': return 'text-gold-500';
      default: return 'text-gray-500';
    }
  }

  getRarityBadge(rarity: string): string {
    switch (rarity) {
      case 'common': return '⚪';
      case 'rare': return '🔵';
      case 'epic': return '🟣';
      case 'legendary': return '🟡';
      default: return '⚪';
    }
  }

  getPlatformIcon(platform: string): string {
    switch (platform) {
      case 'instagram': return '📷';
      case 'twitter': return '🐦';
      case 'tiktok': return '🎵';
      case 'youtube': return '📺';
      case 'spotify': return '🎧';
      case 'soundcloud': return '🎶';
      case 'custom': return '🔗';
      default: return '🔗';
    }
  }

  getPlatformColor(platform: string): string {
    switch (platform) {
      case 'instagram': return 'text-pink-500';
      case 'twitter': return 'text-blue-400';
      case 'tiktok': return 'text-black';
      case 'youtube': return 'text-red-500';
      case 'spotify': return 'text-green-500';
      case 'soundcloud': return 'text-orange-500';
      case 'custom': return 'text-gray-500';
      default: return 'text-gray-500';
    }
  }

  validateFileType(file: File, allowedTypes: string[]): boolean {
    return allowedTypes.includes(file.type);
  }

  validateFileSize(file: File, maxSize: number): boolean {
    return file.size <= maxSize;
  }

  getMaxFileSize(type: string): number {
    switch (type) {
      case 'image': return 10 * 1024 * 1024; // 10MB
      case 'video': return 100 * 1024 * 1024; // 100MB
      case 'gif': return 25 * 1024 * 1024; // 25MB
      case 'audio': return 50 * 1024 * 1024; // 50MB
      default: return 10 * 1024 * 1024; // 10MB
    }
  }

  getAllowedFileTypes(type: string): string[] {
    switch (type) {
      case 'image': return ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
      case 'video': return ['video/mp4', 'video/webm', 'video/quicktime'];
      case 'gif': return ['image/gif', 'video/mp4'];
      case 'audio': return ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp3'];
      default: return ['image/jpeg', 'image/png'];
    }
  }

  generateThumbnail(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      } else if (file.type.startsWith('video/')) {
        const video = document.createElement('video');
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        video.onloadedmetadata = () => {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          video.currentTime = 1; // Get frame at 1 second
        };
        
        video.onseeked = () => {
          if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL());
          }
        };
        
        video.onerror = reject;
        video.src = URL.createObjectURL(file);
      } else {
        reject(new Error('Unsupported file type for thumbnail generation'));
      }
    });
  }
}

export const profileCustomizationService = new ProfileCustomizationService();

