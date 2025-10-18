import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Trash, 
  Eye, 
  FloppyDisk, 
  PaperPlaneTilt, 
  Image, 
  VideoCamera, 
  Link, 
  Smiley
} from 'phosphor-react';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard,
  PremiumBadge,
  PremiumModal
} from '../ui';
import { NotificationTemplate, NotificationType, NotificationCategory } from '../../types/notification';

interface NotificationBuilderProps {
  template?: NotificationTemplate | null;
  onSave: (template: Omit<NotificationTemplate, 'id' | 'created_at' | 'updated_at'>) => void;
  onClose: () => void;
}

const NotificationBuilder: React.FC<NotificationBuilderProps> = ({ 
  template, 
  onSave, 
  onClose 
}) => {
  const [formData, setFormData] = useState({
    name: template?.name || '',
    description: template?.description || '',
    type: template?.type || 'push' as NotificationType,
    category: template?.category || 'game' as NotificationCategory,
    title: template?.title || '',
    content: template?.content || '',
    media: {
      image: template?.media?.image || '',
      video: template?.media?.video || '',
      gif: template?.media?.gif || ''
    },
    actions: template?.actions || [],
    targeting: template?.targeting || {
      user_segments: [],
      user_roles: [],
      locations: [],
      devices: ['mobile', 'tablet', 'desktop'],
      behavior: {
        last_active_days: undefined,
        min_level: undefined,
        has_subscription: undefined,
        custom_filters: {}
      },
      frequency_cap: {
        max_per_day: 3,
        max_per_week: 10,
        max_per_month: 30
      }
    },
    scheduling: template?.scheduling || {
      type: 'immediate',
      timezone: 'UTC',
      recurring: undefined
    },
    analytics: template?.analytics || {
      track_opens: true,
      track_clicks: true,
      track_conversions: true,
      conversion_events: [],
      a_b_test: {
        enabled: false,
        variants: [],
        traffic_split: []
      }
    },
    status: template?.status || 'draft'
  });

  const [showPreview, setShowPreview] = useState(false);
  const [activeTab, setActiveTab] = useState<'content' | 'targeting' | 'scheduling' | 'analytics'>('content');

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleNestedInputChange = (parent: string, field: string, value: any) => {
    setFormData(prev => {
      const parentData = prev[parent as keyof typeof prev] as any;
      return {
        ...prev,
        [parent]: {
          ...(parentData || {}),
          [field]: value
        }
      };
    });
  };

  const handleMediaChange = (type: 'image' | 'video' | 'gif', value: string) => {
    setFormData(prev => ({
      ...prev,
      media: {
        ...prev.media,
        [type]: value
      }
    }));
  };

  const addAction = () => {
    const newAction = {
      id: Date.now().toString(),
      label: '',
      action: 'navigate' as const,
      value: '',
      style: 'primary' as const
    };
    setFormData(prev => ({
      ...prev,
      actions: [...prev.actions, newAction]
    }));
  };

  const removeAction = (index: number) => {
    setFormData(prev => ({
      ...prev,
      actions: prev.actions.filter((_, i) => i !== index)
    }));
  };

  const updateAction = (index: number, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      actions: prev.actions.map((action, i) => 
        i === index ? { ...action, [field]: value } : action
      )
    }));
  };

  const handleSave = () => {
    const dataToSave = {
      ...formData,
      created_by: 'current_user' // This should be replaced with actual user ID
    };
    onSave(dataToSave);
    onClose();
  };

  const formatText = (text: string, format: 'bold' | 'italic' | 'underline') => {
    const formats = {
      bold: '**',
      italic: '*',
      underline: '__'
    };
    
    const selectedText = window.getSelection()?.toString() || '';
    if (selectedText) {
      const newText = text.replace(selectedText, `${formats[format]}${selectedText}${formats[format]}`);
      handleInputChange('content', newText);
    }
  };

  const insertEmoji = (emoji: string) => {
    const textarea = document.getElementById('content-textarea') as HTMLTextAreaElement;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const newContent = formData.content.substring(0, start) + emoji + formData.content.substring(end);
      handleInputChange('content', newContent);
    }
  };

  const tabs = [
    { key: 'content', label: 'Content', icon: '📝' },
    { key: 'targeting', label: 'Targeting', icon: '🎯' },
    { key: 'scheduling', label: 'Scheduling', icon: '⏰' },
    { key: 'analytics', label: 'Analytics', icon: '📊' }
  ];

  return (
    <PremiumModal isOpen onClose={onClose} title={template ? 'Edit Template' : 'Create Template'}>
      <div className="p-6 max-w-4xl mx-auto">
        {/* Basic Information */}
        <GlassCard className="p-6 mb-6">
          <h3 className="text-lg font-semibold text-oneshot-text mb-4">Basic Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-oneshot-text mb-2">Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                placeholder="Template name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-oneshot-text mb-2">Description</label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                placeholder="Template description"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-oneshot-text mb-2">Type</label>
              <select
                value={formData.type}
                onChange={(e) => handleInputChange('type', e.target.value)}
                className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
              >
                <option value="push">Push Notification</option>
                <option value="in-app">In-App Notification</option>
                <option value="email">Email</option>
                <option value="sms">SMS</option>
                <option value="webhook">Webhook</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-oneshot-text mb-2">Category</label>
              <select
                value={formData.category}
                onChange={(e) => handleInputChange('category', e.target.value)}
                className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
              >
                <option value="game">Game</option>
                <option value="social">Social</option>
                <option value="business">Business</option>
                <option value="system">System</option>
                <option value="promotional">Promotional</option>
              </select>
            </div>
          </div>
        </GlassCard>

        {/* Tabs */}
        <div className="flex space-x-1 mb-6 bg-oneshot-bg p-1 rounded-lg">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md transition-colors ${
                activeTab === tab.key
                  ? 'bg-oneshot-primary text-white'
                  : 'text-oneshot-text-muted hover:text-oneshot-text hover:bg-oneshot-hover'
              }`}
            >
              <span>{tab.icon}</span>
              <span className="text-sm font-medium">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'content' && (
            <motion.div
              key="content"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <GlassCard className="p-6">
                <h3 className="text-lg font-semibold text-oneshot-text mb-4">Notification Content</h3>
                
                {/* Title */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-oneshot-text mb-2">Title</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                    placeholder="Notification title"
                  />
                </div>

                {/* Content Editor */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-oneshot-text mb-2">Content</label>
                  
                  {/* Emoji Toolbar */}
                  <div className="flex items-center gap-2 mb-2 p-2 bg-oneshot-bg border border-oneshot-border rounded-lg">
                    <button
                      onClick={() => insertEmoji('🎉')}
                      className="p-2 hover:bg-oneshot-hover rounded transition-colors"
                      title="Add emoji"
                    >
                      <Smiley className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => insertEmoji('🏆')}
                      className="p-2 hover:bg-oneshot-hover rounded transition-colors"
                      title="Trophy"
                    >
                      🏆
                    </button>
                    <button
                      onClick={() => insertEmoji('💰')}
                      className="p-2 hover:bg-oneshot-hover rounded transition-colors"
                      title="Money"
                    >
                      💰
                    </button>
                    <button
                      onClick={() => insertEmoji('🎯')}
                      className="p-2 hover:bg-oneshot-hover rounded transition-colors"
                      title="Target"
                    >
                      🎯
                    </button>
                    <button
                      onClick={() => insertEmoji('⚡')}
                      className="p-2 hover:bg-oneshot-hover rounded transition-colors"
                      title="Lightning"
                    >
                      ⚡
                    </button>
                  </div>
                  
                  <textarea
                    id="content-textarea"
                    value={formData.content}
                    onChange={(e) => handleInputChange('content', e.target.value)}
                    className="w-full h-32 px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary resize-none"
                    placeholder="Notification content..."
                  />
                </div>

                {/* Media */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-oneshot-text mb-2">Media</label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs text-oneshot-text-muted mb-1">Image URL</label>
                      <input
                        type="url"
                        value={formData.media.image}
                        onChange={(e) => handleMediaChange('image', e.target.value)}
                        className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                        placeholder="https://..."
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-oneshot-text-muted mb-1">Video URL</label>
                      <input
                        type="url"
                        value={formData.media.video}
                        onChange={(e) => handleMediaChange('video', e.target.value)}
                        className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                        placeholder="https://..."
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-oneshot-text-muted mb-1">GIF URL</label>
                      <input
                        type="url"
                        value={formData.media.gif}
                        onChange={(e) => handleMediaChange('gif', e.target.value)}
                        className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                        placeholder="https://..."
                      />
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-oneshot-text">Actions</label>
                    <AnimatedButton onClick={addAction} size="sm" variant="secondary">
                      <Plus className="w-4 h-4 mr-1" />
                      Add Action
                    </AnimatedButton>
                  </div>
                  
                  <div className="space-y-3">
                    {formData.actions.map((action, index) => (
                      <div key={action.id} className="flex items-center gap-3 p-3 bg-oneshot-bg border border-oneshot-border rounded-lg">
                        <input
                          type="text"
                          value={action.label}
                          onChange={(e) => updateAction(index, 'label', e.target.value)}
                          className="flex-1 px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                          placeholder="Action label"
                        />
                        <select
                          value={action.action}
                          onChange={(e) => updateAction(index, 'action', e.target.value)}
                          className="px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                        >
                          <option value="navigate">Navigate</option>
                          <option value="open_url">Open URL</option>
                          <option value="dismiss">Dismiss</option>
                          <option value="custom">Custom</option>
                        </select>
                        <input
                          type="text"
                          value={action.value}
                          onChange={(e) => updateAction(index, 'value', e.target.value)}
                          className="flex-1 px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                          placeholder="Action value"
                        />
                        <select
                          value={action.style}
                          onChange={(e) => updateAction(index, 'style', e.target.value)}
                          className="px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                        >
                          <option value="primary">Primary</option>
                          <option value="secondary">Secondary</option>
                          <option value="danger">Danger</option>
                        </select>
                        <AnimatedButton
                          onClick={() => removeAction(index)}
                          size="sm"
                          variant="secondary"
                          className="text-red-400 hover:text-red-300"
                        >
                          <Trash className="w-4 h-4" />
                        </AnimatedButton>
                      </div>
                    ))}
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          )}

          {activeTab === 'targeting' && (
            <motion.div
              key="targeting"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <GlassCard className="p-6">
                <h3 className="text-lg font-semibold text-oneshot-text mb-4">Targeting & Segmentation</h3>
                <p className="text-oneshot-text-muted mb-4">Configure who will receive this notification</p>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-oneshot-text mb-2">User Roles</label>
                    <div className="flex flex-wrap gap-2">
                      {['user', 'premium', 'admin', 'agent', 'attendant', 'venue_owner'].map((role) => (
                        <label key={role} className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={formData.targeting.user_roles.includes(role)}
                            onChange={(e) => {
                              const roles = e.target.checked
                                ? [...formData.targeting.user_roles, role]
                                : formData.targeting.user_roles.filter(r => r !== role);
                              handleNestedInputChange('targeting', 'user_roles', roles);
                            }}
                            className="rounded border-oneshot-border"
                          />
                          <span className="text-sm text-oneshot-text capitalize">{role.replace('_', ' ')}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-oneshot-text mb-2">Devices</label>
                    <div className="flex flex-wrap gap-2">
                      {['mobile', 'tablet', 'desktop'].map((device) => (
                        <label key={device} className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={formData.targeting.devices.includes(device as any)}
                            onChange={(e) => {
                              const devices = e.target.checked
                                ? [...formData.targeting.devices, device as any]
                                : formData.targeting.devices.filter(d => d !== device);
                              handleNestedInputChange('targeting', 'devices', devices);
                            }}
                            className="rounded border-oneshot-border"
                          />
                          <span className="text-sm text-oneshot-text capitalize">{device}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-oneshot-text mb-2">Last Active (days)</label>
                      <input
                        type="number"
                        value={formData.targeting.behavior.last_active_days || ''}
                        onChange={(e) => handleNestedInputChange('targeting', 'behavior', {
                          ...formData.targeting.behavior,
                          last_active_days: e.target.value ? parseInt(e.target.value) : undefined
                        })}
                        className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                        placeholder="e.g., 7"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-oneshot-text mb-2">Minimum Level</label>
                      <input
                        type="number"
                        value={formData.targeting.behavior.min_level || ''}
                        onChange={(e) => handleNestedInputChange('targeting', 'behavior', {
                          ...formData.targeting.behavior,
                          min_level: e.target.value ? parseInt(e.target.value) : undefined
                        })}
                        className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                        placeholder="e.g., 5"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={formData.targeting.behavior.has_subscription || false}
                        onChange={(e) => handleNestedInputChange('targeting', 'behavior', {
                          ...formData.targeting.behavior,
                          has_subscription: e.target.checked
                        })}
                        className="rounded border-oneshot-border"
                      />
                      <span className="text-sm text-oneshot-text">Has subscription</span>
                    </label>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          )}

          {activeTab === 'scheduling' && (
            <motion.div
              key="scheduling"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <GlassCard className="p-6">
                <h3 className="text-lg font-semibold text-oneshot-text mb-4">Scheduling & Timing</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-oneshot-text mb-2">Schedule Type</label>
                    <select
                      value={formData.scheduling.type}
                      onChange={(e) => handleNestedInputChange('scheduling', 'type', e.target.value)}
                      className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                    >
                      <option value="immediate">Send Immediately</option>
                      <option value="scheduled">Schedule for Later</option>
                      <option value="recurring">Recurring</option>
                    </select>
                  </div>

                  {formData.scheduling.type === 'scheduled' && (
                    <div>
                      <label className="block text-sm font-medium text-oneshot-text mb-2">Scheduled Date & Time</label>
                      <input
                        type="datetime-local"
                        value={formData.scheduling.scheduled_at || ''}
                        onChange={(e) => handleNestedInputChange('scheduling', 'scheduled_at', e.target.value)}
                        className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-oneshot-text mb-2">Timezone</label>
                    <select
                      value={formData.scheduling.timezone}
                      onChange={(e) => handleNestedInputChange('scheduling', 'timezone', e.target.value)}
                      className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                    >
                      <option value="UTC">UTC</option>
                      <option value="America/New_York">Eastern Time</option>
                      <option value="America/Chicago">Central Time</option>
                      <option value="America/Denver">Mountain Time</option>
                      <option value="America/Los_Angeles">Pacific Time</option>
                      <option value="Europe/London">London</option>
                      <option value="Europe/Paris">Paris</option>
                      <option value="Asia/Tokyo">Tokyo</option>
                    </select>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          )}

          {activeTab === 'analytics' && (
            <motion.div
              key="analytics"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <GlassCard className="p-6">
                <h3 className="text-lg font-semibold text-oneshot-text mb-4">Analytics & Tracking</h3>
                
                <div className="space-y-4">
                  <div className="space-y-3">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={formData.analytics.track_opens}
                        onChange={(e) => handleNestedInputChange('analytics', 'track_opens', e.target.checked)}
                        className="rounded border-oneshot-border"
                      />
                      <span className="text-sm text-oneshot-text">Track opens</span>
                    </label>
                    
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={formData.analytics.track_clicks}
                        onChange={(e) => handleNestedInputChange('analytics', 'track_clicks', e.target.checked)}
                        className="rounded border-oneshot-border"
                      />
                      <span className="text-sm text-oneshot-text">Track clicks</span>
                    </label>
                    
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={formData.analytics.track_conversions}
                        onChange={(e) => handleNestedInputChange('analytics', 'track_conversions', e.target.checked)}
                        className="rounded border-oneshot-border"
                      />
                      <span className="text-sm text-oneshot-text">Track conversions</span>
                    </label>
                  </div>

                  <div>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={formData.analytics.a_b_test?.enabled || false}
                        onChange={(e) => handleNestedInputChange('analytics', 'a_b_test', {
                          ...formData.analytics.a_b_test,
                          enabled: e.target.checked
                        })}
                        className="rounded border-oneshot-border"
                      />
                      <span className="text-sm text-oneshot-text">Enable A/B Testing</span>
                    </label>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Actions */}
        <div className="flex items-center justify-between mt-6 pt-6 border-t border-oneshot-border">
          <AnimatedButton
            onClick={() => setShowPreview(true)}
            variant="secondary"
            className="flex items-center gap-2"
          >
            <Eye className="w-4 h-4" />
            Preview
          </AnimatedButton>
          
          <div className="flex gap-3">
            <AnimatedButton onClick={onClose} variant="secondary">
              Cancel
            </AnimatedButton>
            <AnimatedButton onClick={handleSave} className="flex items-center gap-2">
              <FloppyDisk className="w-4 h-4" />
              Save Template
            </AnimatedButton>
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {showPreview && (
        <PremiumModal isOpen onClose={() => setShowPreview(false)} title="Notification Preview">
          <div className="p-6">
            <div className="max-w-sm mx-auto">
              <div className="bg-oneshot-bg border border-oneshot-border rounded-lg p-4 shadow-lg">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-oneshot-primary rounded-full flex items-center justify-center">
                    <span className="text-white text-lg">🔔</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-oneshot-text mb-1">{formData.title || 'Notification Title'}</h4>
                    <p className="text-sm text-oneshot-text-muted mb-3">{formData.content || 'Notification content...'}</p>
                    {formData.actions.length > 0 && (
                      <div className="flex gap-2">
                        {formData.actions.map((action, index) => (
                          <button
                            key={index}
                            className={`px-3 py-1 text-xs rounded ${
                              action.style === 'primary' 
                                ? 'bg-oneshot-primary text-white' 
                                : action.style === 'danger'
                                ? 'bg-red-500 text-white'
                                : 'bg-oneshot-bg border border-oneshot-border text-oneshot-text'
                            }`}
                          >
                            {action.label || 'Action'}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </PremiumModal>
      )}
    </PremiumModal>
  );
};

export default NotificationBuilder;
