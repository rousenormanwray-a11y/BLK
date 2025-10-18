import React, { useState } from 'react';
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
import { motion } from 'framer-motion';
import { FloppyDisk, PencilSimple, Plus, Star, Trash, X, Target } from 'phosphor-react';

interface ChallengeTemplate {
  id: string;
  name: string;
  description: string;
  stake_amount: number;
  game_type: string;
  best_of: number;
  is_default: boolean;
  is_public: boolean;
  settings: {
    allow_counter_offers: boolean;
    require_verification: boolean;
    auto_accept: boolean;
    time_limit: number; // in minutes
    insurance_default: boolean;
  };
  created_at: string;
  updated_at: string;
  usage_count: number;
  success_rate: number;
}

const ChallengeTemplateManager: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'templates' | 'create' | 'edit'>('templates');
  const [selectedTemplate, setSelectedTemplate] = useState<ChallengeTemplate | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState<ChallengeTemplate | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    stake_amount: '',
    game_type: '8-ball',
    best_of: 1,
    is_default: false,
    is_public: false,
    settings: {
      allow_counter_offers: true,
      require_verification: true,
      auto_accept: false,
      time_limit: 30,
      insurance_default: false,
    }
  });
  
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useFeedback();

  // Fetch templates
  const { data: templates, isLoading: templatesLoading } = useQuery({
    queryKey: ['challenge-templates'],
    queryFn: () => apiService.get('/challenge/templates'),
    select: (response) => response.data?.templates || [],
  });

  // Create template mutation
  const createTemplateMutation = useMutation({
    mutationFn: (templateData: any) => apiService.post('/challenge/templates', templateData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['challenge-templates'] });
      showSuccess('Template created successfully');
      setActiveTab('templates');
      resetForm();
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to create template');
    },
  });

  // Update template mutation
  const updateTemplateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      apiService.put(`/challenge/templates/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['challenge-templates'] });
      showSuccess('Template updated successfully');
      setActiveTab('templates');
      setSelectedTemplate(null);
      resetForm();
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to update template');
    },
  });

  // Delete template mutation
  const deleteTemplateMutation = useMutation({
    mutationFn: (id: string) => apiService.delete(`/challenge/templates/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['challenge-templates'] });
      showSuccess('Template deleted successfully');
      setShowDeleteModal(false);
      setTemplateToDelete(null);
    },
    onError: (error: any) => {
      showError(error.message || 'Failed to delete template');
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      stake_amount: '',
      game_type: '8-ball',
      best_of: 1,
      is_default: false,
      is_public: false,
      settings: {
        allow_counter_offers: true,
        require_verification: true,
        auto_accept: false,
        time_limit: 30,
        insurance_default: false,
      }
    });
  };

  const handleEdit = (template: ChallengeTemplate) => {
    setSelectedTemplate(template);
    setFormData({
      name: template.name,
      description: template.description,
      stake_amount: template.stake_amount.toString(),
      game_type: template.game_type,
      best_of: template.best_of,
      is_default: template.is_default,
      is_public: template.is_public,
      settings: template.settings,
    });
    setActiveTab('edit');
  };

  const handleDelete = (template: ChallengeTemplate) => {
    setTemplateToDelete(template);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (templateToDelete) {
      deleteTemplateMutation.mutate(templateToDelete.id);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const templateData = {
      ...formData,
      stake_amount: parseFloat(formData.stake_amount),
    };

    if (activeTab === 'create') {
      createTemplateMutation.mutate(templateData);
    } else if (activeTab === 'edit' && selectedTemplate) {
      updateTemplateMutation.mutate({
        id: selectedTemplate.id,
        data: templateData,
      });
    }
  };

  const getGameTypeIcon = (gameType: string) => {
    switch (gameType) {
      case '8-ball': return '🎱';
      case '9-ball': return '🎯';
      case '10-ball': return '🎲';
      case 'straight_pool': return '🎪';
      default: return '🎱';
    }
  };

  const getGameTypeDisplay = (gameType: string) => {
    switch (gameType) {
      case '8-ball': return '8-Ball';
      case '9-ball': return '9-Ball';
      case '10-ball': return '10-Ball';
      case 'straight_pool': return 'Straight Pool';
      default: return gameType;
    }
  };

  const renderTemplates = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-oneshot-text mb-2">Challenge Templates</h2>
          <p className="text-oneshot-text-muted">
            Manage your challenge templates for quick setup
          </p>
        </div>
        <AnimatedButton
          onClick={() => {
            resetForm();
            setActiveTab('create');
          }}
          className="flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Create Template
        </AnimatedButton>
      </div>

      {templatesLoading ? (
        <div className="flex justify-center py-12">
          <PremiumLoadingSpinner />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {templates?.map((template: any) => (
            <motion.div
              key={template.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <PremiumCard className="p-6 h-full">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-oneshot-text">{template.name}</h3>
                      {template.is_default && (
                        <PremiumBadge className="bg-blue-500/10 text-blue-500">
                          <Star className="w-3 h-3 mr-1" />
                          Default
                        </PremiumBadge>
                      )}
                    </div>
                    <p className="text-sm text-oneshot-text-muted mb-3">
                      {template.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-oneshot-text-muted">Stake Amount</span>
                    <span className="font-medium text-oneshot-text">
                      ₦{template.stake_amount.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-oneshot-text-muted">Game Type</span>
                    <div className="flex items-center gap-1">
                      <span>{getGameTypeIcon(template.game_type)}</span>
                      <span className="font-medium text-oneshot-text">
                        {getGameTypeDisplay(template.game_type)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-oneshot-text-muted">Best of</span>
                    <span className="font-medium text-oneshot-text">{template.best_of}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-oneshot-text-muted">Usage</span>
                    <span className="font-medium text-oneshot-text">{template.usage_count} times</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-oneshot-border">
                  <div className="flex items-center gap-2">
                    <AnimatedButton
                      onClick={() => handleEdit(template)}
                      className="text-sm"
                      variant="secondary"
                    >
                      <PencilSimple className="w-4 h-4 mr-1" />
                      Edit
                    </AnimatedButton>
                    <AnimatedButton
                      onClick={() => handleDelete(template)}
                      className="text-sm"
                      variant="secondary"
                    >
                      <Trash className="w-4 h-4 mr-1" />
                      Delete
                    </AnimatedButton>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-oneshot-text-muted">Success Rate</div>
                    <div className="text-sm font-medium text-green-500">
                      {template.success_rate}%
                    </div>
                  </div>
                </div>
              </PremiumCard>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );

  const renderForm = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-oneshot-text mb-2">
            {activeTab === 'create' ? 'Create Template' : 'Edit Template'}
          </h2>
          <p className="text-oneshot-text-muted">
            {activeTab === 'create' 
              ? 'Create a new challenge template for quick setup'
              : 'Edit your challenge template'
            }
          </p>
        </div>
        <AnimatedButton
          onClick={() => {
            setActiveTab('templates');
            setSelectedTemplate(null);
            resetForm();
          }}
          variant="secondary"
        >
          <X className="w-4 h-4 mr-2" />
          Cancel
        </AnimatedButton>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <GlassCard className="p-6">
          <h3 className="text-lg font-semibold text-oneshot-text mb-4">Basic Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-oneshot-text mb-2">
                Template Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 bg-oneshot-card border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                placeholder="e.g., Quick 8-Ball Match"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-oneshot-text mb-2">
                Stake Amount (₦)
              </label>
              <input
                type="number"
                value={formData.stake_amount}
                onChange={(e) => setFormData({ ...formData, stake_amount: e.target.value })}
                className="w-full px-3 py-2 bg-oneshot-card border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                placeholder="5000"
                min="1000"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-oneshot-text mb-2">
                Game Type
              </label>
              <select
                value={formData.game_type}
                onChange={(e) => setFormData({ ...formData, game_type: e.target.value })}
                className="w-full px-3 py-2 bg-oneshot-card border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
              >
                <option value="8-ball">8-Ball</option>
                <option value="9-ball">9-Ball</option>
                <option value="10-ball">10-Ball</option>
                <option value="straight_pool">Straight Pool</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-oneshot-text mb-2">
                Best of (Frames)
              </label>
              <select
                value={formData.best_of}
                onChange={(e) => setFormData({ ...formData, best_of: parseInt(e.target.value) })}
                className="w-full px-3 py-2 bg-oneshot-card border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
              >
                <option value={1}>1 Frame</option>
                <option value={3}>3 Frames</option>
                <option value={5}>5 Frames</option>
                <option value={7}>7 Frames</option>
              </select>
            </div>
          </div>
          <div className="mt-4">
            <label className="block text-sm font-medium text-oneshot-text mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 bg-oneshot-card border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
              placeholder="Describe this template..."
            />
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <h3 className="text-lg font-semibold text-oneshot-text mb-4">Gear</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-oneshot-text">Allow Counter Offers</h4>
                <p className="text-sm text-oneshot-text-muted">Let opponents make counter offers</p>
              </div>
              <input
                type="checkbox"
                checked={formData.settings.allow_counter_offers}
                onChange={(e) => setFormData({
                  ...formData,
                  settings: { ...formData.settings, allow_counter_offers: e.target.checked }
                })}
                className="w-5 h-5 text-oneshot-primary bg-oneshot-card border-oneshot-border rounded focus:ring-oneshot-primary"
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-oneshot-text">Require Verification</h4>
                <p className="text-sm text-oneshot-text-muted">Require attendant or photo verification</p>
              </div>
              <input
                type="checkbox"
                checked={formData.settings.require_verification}
                onChange={(e) => setFormData({
                  ...formData,
                  settings: { ...formData.settings, require_verification: e.target.checked }
                })}
                className="w-5 h-5 text-oneshot-primary bg-oneshot-card border-oneshot-border rounded focus:ring-oneshot-primary"
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-oneshot-text">Auto Accept</h4>
                <p className="text-sm text-oneshot-text-muted">Automatically accept challenges with this template</p>
              </div>
              <input
                type="checkbox"
                checked={formData.settings.auto_accept}
                onChange={(e) => setFormData({
                  ...formData,
                  settings: { ...formData.settings, auto_accept: e.target.checked }
                })}
                className="w-5 h-5 text-oneshot-primary bg-oneshot-card border-oneshot-border rounded focus:ring-oneshot-primary"
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-oneshot-text">Default Insurance</h4>
                <p className="text-sm text-oneshot-text-muted">Enable MatchGuard insurance by default</p>
              </div>
              <input
                type="checkbox"
                checked={formData.settings.insurance_default}
                onChange={(e) => setFormData({
                  ...formData,
                  settings: { ...formData.settings, insurance_default: e.target.checked }
                })}
                className="w-5 h-5 text-oneshot-primary bg-oneshot-card border-oneshot-border rounded focus:ring-oneshot-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-oneshot-text mb-2">
                Time Limit (minutes)
              </label>
              <input
                type="number"
                value={formData.settings.time_limit}
                onChange={(e) => setFormData({
                  ...formData,
                  settings: { ...formData.settings, time_limit: parseInt(e.target.value) }
                })}
                className="w-full px-3 py-2 bg-oneshot-card border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                min="5"
                max="120"
              />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <h3 className="text-lg font-semibold text-oneshot-text mb-4">Visibility</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-oneshot-text">Set as Default</h4>
                <p className="text-sm text-oneshot-text-muted">Use this template as your default challenge template</p>
              </div>
              <input
                type="checkbox"
                checked={formData.is_default}
                onChange={(e) => setFormData({ ...formData, is_default: e.target.checked })}
                className="w-5 h-5 text-oneshot-primary bg-oneshot-card border-oneshot-border rounded focus:ring-oneshot-primary"
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-oneshot-text">Public Template</h4>
                <p className="text-sm text-oneshot-text-muted">Allow other players to use this template</p>
              </div>
              <input
                type="checkbox"
                checked={formData.is_public}
                onChange={(e) => setFormData({ ...formData, is_public: e.target.checked })}
                className="w-5 h-5 text-oneshot-primary bg-oneshot-card border-oneshot-border rounded focus:ring-oneshot-primary"
              />
            </div>
          </div>
        </GlassCard>

        <div className="flex gap-4">
          <AnimatedButton
            type="submit"
            disabled={createTemplateMutation.isPending || updateTemplateMutation.isPending}
            className="flex-1"
          >
            <FloppyDisk className="w-4 h-4 mr-2" />
            {createTemplateMutation.isPending || updateTemplateMutation.isPending
              ? 'Saving...'
              : activeTab === 'create'
              ? 'Create Template'
              : 'Update Template'
            }
          </AnimatedButton>
        </div>
      </form>
    </div>
  );

  return (
    <div className="min-h-screen bg-oneshot-bg">
      <div className="container mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="flex gap-1 mb-8 bg-oneshot-card p-1 rounded-lg w-fit">
          {[
            { key: 'templates', label: 'Templates', icon: Target },
            { key: 'create', label: 'Create', icon: Plus },
            { key: 'edit', label: 'Edit', icon: PencilSimple },
          ].map(({ key, label, icon: IconComponent }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
                activeTab === key
                  ? 'bg-oneshot-primary text-white'
                  : 'text-oneshot-text hover:bg-oneshot-hover'
              }`}
            >
              <IconComponent className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        {activeTab === 'templates' && renderTemplates()}
        {(activeTab === 'create' || activeTab === 'edit') && renderForm()}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && templateToDelete && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <GlassCard className="p-6 w-full max-w-md">
              <div className="text-center">
                <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Trash className="w-8 h-8 text-red-500" />
                </div>
                <h3 className="text-lg font-semibold text-oneshot-text mb-2">Delete Template</h3>
                <p className="text-oneshot-text-muted mb-6">
                  Are you sure you want to delete "{templateToDelete.name}"? This action cannot be undone.
                </p>
                <div className="flex gap-3">
                  <AnimatedButton
                    onClick={confirmDelete}
                    disabled={deleteTemplateMutation.isPending}
                    className="flex-1 bg-red-500 hover:bg-red-600"
                  >
                    {deleteTemplateMutation.isPending ? 'Deleting...' : 'Delete'}
                  </AnimatedButton>
                  <AnimatedButton
                    onClick={() => {
                      setShowDeleteModal(false);
                      setTemplateToDelete(null);
                    }}
                    variant="secondary"
                    className="flex-1"
                  >
                    Cancel
                  </AnimatedButton>
                </div>
              </div>
            </GlassCard>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChallengeTemplateManager;
