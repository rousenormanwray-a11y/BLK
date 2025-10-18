import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../contexts/AuthContext';
import { useFeedback } from '../../contexts/FeedbackContext';
import { apiService } from '../../services/api';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user?: any;
}

interface ProfileFormData {
  nickname: string;
  email: string;
  bio: string;
  avatar: string;
  // Role-specific fields
  skill_level?: string;
  preferred_venue?: string;
  commission_rate?: number;
  max_booking_hours?: number;
  admin_permissions?: string[];
  venue_access?: string[];
}

const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose, user }) => {
  const { user: currentUser } = useAuth();
  const { showSuccess, showError } = useFeedback();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState<ProfileFormData>({
    nickname: '',
    email: '',
    bio: '',
    avatar: '',
    skill_level: 'beginner',
    preferred_venue: '',
    commission_rate: 0,
    max_booking_hours: 8,
    admin_permissions: [],
    venue_access: []
  });

  const [isEditing, setIsEditing] = useState(false);

  // Initialize form data when user data loads
  useEffect(() => {
    if (user) {
      setFormData({
        nickname: user.nickname || '',
        email: user.email || '',
        bio: user.profile?.bio || '',
        avatar: user.avatar || '',
        skill_level: user.profile?.skill_level || 'beginner',
        preferred_venue: user.profile?.preferred_venue || '',
        commission_rate: user.profile?.commission_rate || 0,
        max_booking_hours: user.profile?.max_booking_hours || 8,
        admin_permissions: user.profile?.admin_permissions || [],
        venue_access: user.profile?.venue_access || []
      });
    }
  }, [user]);

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: (data: ProfileFormData) => apiService.updateProfile(data),
    onSuccess: () => {
      showSuccess('Profile updated successfully!');
      setIsEditing(false);
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      onClose();
    },
    onError: (error: any) => {
      showError(error instanceof Error ? error.message : 'Failed to update profile');
    }
  });

  const handleSave = () => {
    updateProfileMutation.mutate(formData);
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Reset form data to original values
    if (user) {
      setFormData({
        nickname: user.nickname || '',
        email: user.email || '',
        bio: user.profile?.bio || '',
        avatar: user.avatar || '',
        skill_level: user.profile?.skill_level || 'beginner',
        preferred_venue: user.profile?.preferred_venue || '',
        commission_rate: user.profile?.commission_rate || 0,
        max_booking_hours: user.profile?.max_booking_hours || 8,
        admin_permissions: user.profile?.admin_permissions || [],
        venue_access: user.profile?.venue_access || []
      });
    }
  };

  if (!isOpen) return null;

  const targetUser = user || currentUser;
  const userRole = targetUser?.role || 'user';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-oneshot-card rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-oneshot-text-muted/20">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-oneshot-text">👤 Profile Gear</h2>
              <p className="text-sm text-oneshot-text-muted">
                {userRole === 'admin' ? 'Admin Profile' : 
                 userRole === 'agent' ? 'Agent Profile' :
                 userRole === 'attendant' ? 'Attendant Profile' : 'User Profile'}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-4 py-2 bg-oneshot-primary text-oneshot-bg rounded-lg font-medium hover:bg-green-400 transition-colors"
                >
                  Edit
                </button>
              ) : (
                <div className="flex space-x-2">
                  <button
                    onClick={handleCancel}
                    className="px-4 py-2 bg-oneshot-text-muted text-oneshot-bg rounded-lg font-medium hover:bg-gray-600 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={updateProfileMutation.isPending}
                    className="px-4 py-2 bg-oneshot-primary text-oneshot-bg rounded-lg font-medium hover:bg-green-400 disabled:opacity-50 transition-colors"
                  >
                    {updateProfileMutation.isPending ? 'Saving...' : 'Save'}
                  </button>
                </div>
              )}
              <button
                onClick={onClose}
                className="p-2 text-oneshot-text-muted hover:text-oneshot-text transition-colors"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-oneshot-text">Basic Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-oneshot-text mb-2">
                  Display Name
                </label>
                <input
                  type="text"
                  value={formData.nickname}
                  onChange={(e) => setFormData({...formData, nickname: e.target.value})}
                  disabled={!isEditing}
                  className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none disabled:opacity-50"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-oneshot-text mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  disabled={!isEditing}
                  className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none disabled:opacity-50"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-oneshot-text mb-2">
                Bio
              </label>
              <textarea
                value={formData.bio}
                onChange={(e) => setFormData({...formData, bio: e.target.value})}
                disabled={!isEditing}
                rows={3}
                className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none disabled:opacity-50"
                placeholder="Tell us about yourself..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-oneshot-text mb-2">
                Avatar Emoji
              </label>
              <input
                type="text"
                value={formData.avatar}
                onChange={(e) => setFormData({...formData, avatar: e.target.value})}
                disabled={!isEditing}
                className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none disabled:opacity-50"
                placeholder="🎯"
                maxLength={2}
              />
            </div>
          </div>

          {/* Role-specific fields */}
          {userRole === 'user' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-oneshot-text">Gaming Preferences</h3>
              
              <div>
                <label className="block text-sm font-medium text-oneshot-text mb-2">
                  Skill Level
                </label>
                <select
                  value={formData.skill_level}
                  onChange={(e) => setFormData({...formData, skill_level: e.target.value})}
                  disabled={!isEditing}
                  className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none disabled:opacity-50"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                  <option value="expert">Expert</option>
                  <option value="professional">Professional</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-oneshot-text mb-2">
                  Preferred Venue
                </label>
                <input
                  type="text"
                  value={formData.preferred_venue}
                  onChange={(e) => setFormData({...formData, preferred_venue: e.target.value})}
                  disabled={!isEditing}
                  className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none disabled:opacity-50"
                  placeholder="Enter preferred venue name"
                />
              </div>
            </div>
          )}

          {userRole === 'agent' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-oneshot-text">Agent Gear</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-oneshot-text mb-2">
                    Commission Rate (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={formData.commission_rate}
                    onChange={(e) => setFormData({...formData, commission_rate: parseFloat(e.target.value) || 0})}
                    disabled={!isEditing}
                    className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-oneshot-text mb-2">
                    Max Booking Hours
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="24"
                    value={formData.max_booking_hours}
                    onChange={(e) => setFormData({...formData, max_booking_hours: parseInt(e.target.value) || 8})}
                    disabled={!isEditing}
                    className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none disabled:opacity-50"
                  />
                </div>
              </div>
            </div>
          )}

          {userRole === 'attendant' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-oneshot-text">Attendant Gear</h3>
              
              <div>
                <label className="block text-sm font-medium text-oneshot-text mb-2">
                  Assigned Venues
                </label>
                <input
                  type="text"
                  value={formData.venue_access?.join(', ') || ''}
                  onChange={(e) => setFormData({...formData, venue_access: e.target.value.split(',').map(v => v.trim()).filter(v => v)})}
                  disabled={!isEditing}
                  className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none disabled:opacity-50"
                  placeholder="Enter venue IDs separated by commas"
                />
                <p className="text-xs text-oneshot-text-muted mt-1">
                  Enter venue IDs separated by commas (e.g., venue1, venue2, venue3)
                </p>
              </div>
            </div>
          )}

          {userRole === 'admin' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-oneshot-text">Admin Gear</h3>
              
              <div>
                <label className="block text-sm font-medium text-oneshot-text mb-2">
                  Admin Permissions
                </label>
                <div className="space-y-2">
                  {['user_management', 'venue_management', 'feature_management', 'content_management', 'analytics', 'system_settings'].map((permission) => (
                    <label key={permission} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formData.admin_permissions?.includes(permission) || false}
                        onChange={(e) => {
                          const permissions = formData.admin_permissions || [];
                          if (e.target.checked) {
                            setFormData({...formData, admin_permissions: [...permissions, permission]});
                          } else {
                            setFormData({...formData, admin_permissions: permissions.filter(p => p !== permission)});
                          }
                        }}
                        disabled={!isEditing}
                        className="rounded border-oneshot-text-muted text-oneshot-primary focus:ring-oneshot-primary disabled:opacity-50"
                      />
                      <span className="text-sm text-oneshot-text capitalize">
                        {permission.replace('_', ' ')}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Account Information (Read-only) */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-oneshot-text">Account Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-oneshot-text mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={targetUser?.phone || ''}
                  disabled
                  className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded-lg text-oneshot-text opacity-50"
                />
                <p className="text-xs text-oneshot-text-muted mt-1">Phone number cannot be changed</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-oneshot-text mb-2">
                  User Role
                </label>
                <input
                  type="text"
                  value={userRole.toUpperCase()}
                  disabled
                  className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded-lg text-oneshot-text opacity-50"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-oneshot-text mb-2">
                  Member Since
                </label>
                <input
                  type="text"
                  value={targetUser?.created_at ? new Date(targetUser.created_at).toLocaleDateString() : 'N/A'}
                  disabled
                  className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded-lg text-oneshot-text opacity-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-oneshot-text mb-2">
                  Last Updated
                </label>
                <input
                  type="text"
                  value={targetUser?.updated_at ? new Date(targetUser.updated_at).toLocaleDateString() : 'N/A'}
                  disabled
                  className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded-lg text-oneshot-text opacity-50"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;
