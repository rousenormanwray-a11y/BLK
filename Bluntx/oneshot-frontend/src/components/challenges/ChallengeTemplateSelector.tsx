import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useFeedback } from '../../contexts/FeedbackContext';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard,
  PremiumBadge,
  PremiumLoadingSpinner
} from '../ui';
import { motion } from 'framer-motion';
import { Gear } from 'phosphor-react';;

interface ChallengeTemplate {
  id: string;
  name: string;
  stake_amount: number;
  game_type: string;
  best_of: number;
  is_default: boolean;
  settings?: Record<string, any>;
}

interface ChallengeTemplateSelectorProps {
  onSelect: (template: ChallengeTemplate) => void;
  onClose: () => void;
  onManageTemplates?: () => void;
}

const ChallengeTemplateSelector: React.FC<ChallengeTemplateSelectorProps> = ({ onSelect, onClose, onManageTemplates }) => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    stake_amount: '',
    game_type: '8-ball',
    best_of: 1,
    is_default: false
  });
  const { showSuccess, showError } = useFeedback();
  const queryClient = useQueryClient();

  // Fetch user templates
  const { data: templatesData, isLoading } = useQuery({
    queryKey: ['challenge-templates'],
    queryFn: () => apiService.getChallengeTemplates(),
    retry: 2,
  });

  const templates: ChallengeTemplate[] = templatesData?.data || [];

  // Create template mutation
  const createTemplateMutation = useMutation({
    mutationFn: (templateData: any) => apiService.saveChallengeTemplate(templateData),
    onSuccess: () => {
      showSuccess('Template saved successfully!');
      queryClient.invalidateQueries({ queryKey: ['challenge-templates'] });
      setShowCreateForm(false);
      setNewTemplate({
        name: '',
        stake_amount: '',
        game_type: '8-ball',
        best_of: 1,
        is_default: false
      });
    },
    onError: (error: any) => {
      showError(error instanceof Error ? error.message : 'Failed to save template');
    }
  });

  const handleCreateTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    createTemplateMutation.mutate({
      ...newTemplate,
      stake_amount: parseFloat(newTemplate.stake_amount),
    });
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

  if (showCreateForm) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-oneshot-card rounded-xl p-6 w-full max-w-md">
          <h3 className="text-lg font-bold text-oneshot-text mb-4">Create Template</h3>
          
          <form onSubmit={handleCreateTemplate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-oneshot-text mb-2">
                Template Name
              </label>
              <input
                type="text"
                value={newTemplate.name}
                onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
                className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                placeholder="e.g., Weekend Grind"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-oneshot-text mb-2">
                Stake Amount (₦)
              </label>
              <input
                type="number"
                value={newTemplate.stake_amount}
                onChange={(e) => setNewTemplate({ ...newTemplate, stake_amount: e.target.value })}
                className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                placeholder="1000"
                min="100"
                max="100000"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-oneshot-text mb-2">
                Game Type
              </label>
              <select
                value={newTemplate.game_type}
                onChange={(e) => setNewTemplate({ ...newTemplate, game_type: e.target.value })}
                className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
              >
                <option value="8-ball">8-Ball</option>
                <option value="9-ball">9-Ball</option>
                <option value="10-ball">10-Ball</option>
                <option value="straight_pool">Straight Pool</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-oneshot-text mb-2">
                Best of (Sets)
              </label>
              <select
                value={newTemplate.best_of}
                onChange={(e) => setNewTemplate({ ...newTemplate, best_of: parseInt(e.target.value) })}
                className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
              >
                <option value={1}>1 Set</option>
                <option value={3}>3 Sets</option>
                <option value={5}>5 Sets</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="is_default"
                checked={newTemplate.is_default}
                onChange={(e) => setNewTemplate({ ...newTemplate, is_default: e.target.checked })}
                className="w-4 h-4 text-oneshot-primary bg-oneshot-bg border-oneshot-border rounded focus:ring-oneshot-primary"
              />
              <label htmlFor="is_default" className="text-sm text-oneshot-text">
                Set as default template
              </label>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg font-medium hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createTemplateMutation.isPending}
                className="flex-1 px-4 py-2 bg-oneshot-primary text-black rounded-lg font-medium hover:bg-oneshot-primary/90 transition-colors disabled:opacity-50"
              >
                {createTemplateMutation.isPending ? 'Saving...' : 'Save Template'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-oneshot-card rounded-xl p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-oneshot-text">Select Template</h3>
          <div className="flex items-center gap-2">
            {onManageTemplates && (
              <AnimatedButton
                onClick={onManageTemplates}
                variant="secondary"
                className="text-sm"
              >
                <Gear className="w-4 h-4 mr-1" />
                Manage
              </AnimatedButton>
            )}
            <button
              onClick={onClose}
              className="text-oneshot-text-muted hover:text-oneshot-text transition-colors"
            >
              ✕
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="bg-oneshot-bg rounded-lg p-4 animate-pulse">
                <div className="h-4 bg-gray-700 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-700 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : templates.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-oneshot-text-muted text-lg mb-2">No templates found</div>
            <p className="text-sm text-oneshot-text-muted mb-4">
              Create your first template to quickly set up challenges
            </p>
            <button
              onClick={() => setShowCreateForm(true)}
              className="px-4 py-2 bg-oneshot-primary text-black rounded-lg font-medium hover:bg-oneshot-primary/90 transition-colors"
            >
              Create Template
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {templates.map((template) => (
              <div
                key={template.id}
                className="bg-oneshot-bg rounded-lg p-4 hover:bg-oneshot-bg/80 transition-colors cursor-pointer border border-oneshot-border"
                onClick={() => onSelect(template)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium text-oneshot-text">{template.name}</h4>
                      {template.is_default && (
                        <span className="px-2 py-1 bg-oneshot-primary text-black text-xs font-medium rounded-full">
                          Default
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-oneshot-text-muted">
                      ₦{template.stake_amount.toLocaleString()} • {getGameTypeDisplay(template.game_type)} • Best of {template.best_of}
                    </div>
                  </div>
                  <button className="text-oneshot-primary hover:text-oneshot-primary/80 transition-colors">
                    Use →
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex gap-3 pt-4 border-t border-oneshot-border">
          <button
            onClick={() => setShowCreateForm(true)}
            className="flex-1 px-4 py-2 bg-oneshot-bg border border-oneshot-border text-oneshot-text rounded-lg font-medium hover:bg-oneshot-bg/80 transition-colors"
          >
            + New Template
          </button>
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg font-medium hover:bg-gray-700 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChallengeTemplateSelector;
