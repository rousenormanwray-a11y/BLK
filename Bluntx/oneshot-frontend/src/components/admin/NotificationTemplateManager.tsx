import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  PencilSimple, 
  Trash, 
  Copy, 
  Eye, 
  Play, 
  Pause, 
  Archive,
  MagnifyingGlass,
  Funnel,
  SortAscending,
  SortDescending
} from 'phosphor-react';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumCard,
  PremiumBadge,
  PremiumLoadingSpinner,
  PremiumModal
} from '../ui';
import { useNotificationManagement } from '../../contexts/NotificationManagementContext';
import { NotificationTemplate, NotificationType, NotificationCategory } from '../../types/notification';
import NotificationBuilder from './NotificationBuilder';

const NotificationTemplateManager: React.FC = () => {
  const {
    templates,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    duplicateTemplate,
    isLoading
  } = useNotificationManagement();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<NotificationCategory | 'all'>('all');
  const [selectedType, setSelectedType] = useState<NotificationType | 'all'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'created_at' | 'updated_at'>('updated_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<NotificationTemplate | null>(null);

  // Filter and sort templates
  const filteredTemplates = templates
    .filter(template => {
      const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           template.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
      const matchesType = selectedType === 'all' || template.type === selectedType;
      return matchesSearch && matchesCategory && matchesType;
    })
    .sort((a, b) => {
      const aValue = a[sortBy];
      const bValue = b[sortBy];
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

  const handleCreateTemplate = () => {
    setSelectedTemplate(null);
    setShowCreateModal(true);
  };

  const handleEditTemplate = (template: NotificationTemplate) => {
    setSelectedTemplate(template);
    setShowEditModal(true);
  };

  const handlePreviewTemplate = (template: NotificationTemplate) => {
    setSelectedTemplate(template);
    setShowPreviewModal(true);
  };

  const handleDuplicateTemplate = async (template: NotificationTemplate) => {
    await duplicateTemplate(template.id);
  };

  const handleDeleteTemplate = async (template: NotificationTemplate) => {
    if (window.confirm(`Are you sure you want to delete "${template.name}"?`)) {
      await deleteTemplate(template.id);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500/10 text-green-500';
      case 'draft': return 'bg-yellow-500/10 text-yellow-500';
      case 'paused': return 'bg-orange-500/10 text-orange-500';
      case 'archived': return 'bg-gray-500/10 text-gray-500';
      default: return 'bg-gray-500/10 text-gray-500';
    }
  };

  const getTypeIcon = (type: NotificationType) => {
    switch (type) {
      case 'push': return '📱';
      case 'in-app': return '🔔';
      case 'email': return '📧';
      case 'sms': return '💬';
      case 'webhook': return '🔗';
      default: return '📢';
    }
  };

  const getCategoryColor = (category: NotificationCategory) => {
    switch (category) {
      case 'game': return 'bg-blue-500/10 text-blue-500';
      case 'social': return 'bg-purple-500/10 text-purple-500';
      case 'business': return 'bg-green-500/10 text-green-500';
      case 'system': return 'bg-orange-500/10 text-orange-500';
      case 'promotional': return 'bg-pink-500/10 text-pink-500';
      default: return 'bg-gray-500/10 text-gray-500';
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <PremiumLoadingSpinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-oneshot-text">Notification Templates</h1>
          <p className="text-oneshot-text-muted mt-2">
            Manage notification templates for campaigns and automated messages
          </p>
        </div>
        <AnimatedButton
          onClick={handleCreateTemplate}
          className="flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Create Template
        </AnimatedButton>
      </div>

      {/* Filters */}
      <GlassCard className="p-6">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2 flex-1 min-w-64">
            <MagnifyingGlass className="w-5 h-5 text-oneshot-text-muted" />
            <input
              type="text"
              placeholder="Search templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
            />
          </div>
          
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value as NotificationCategory | 'all')}
            className="px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
          >
            <option value="all">All Categories</option>
            <option value="game">Game</option>
            <option value="social">Social</option>
            <option value="business">Business</option>
            <option value="system">System</option>
            <option value="promotional">Promotional</option>
          </select>
          
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value as NotificationType | 'all')}
            className="px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
          >
            <option value="all">All Types</option>
            <option value="push">Push</option>
            <option value="in-app">In-App</option>
            <option value="email">Email</option>
            <option value="sms">SMS</option>
            <option value="webhook">Webhook</option>
          </select>
          
          <div className="flex items-center gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
            >
              <option value="name">Sort by Name</option>
              <option value="created_at">Sort by Created</option>
              <option value="updated_at">Sort by Updated</option>
            </select>
            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="p-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text hover:bg-oneshot-hover transition-colors"
            >
              {sortOrder === 'asc' ? <SortAscending className="w-4 h-4" /> : <SortDescending className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </GlassCard>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {filteredTemplates.map((template) => (
            <motion.div
              key={template.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <PremiumCard className="p-6 h-full flex flex-col">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">{getTypeIcon(template.type)}</span>
                      <h3 className="text-lg font-bold text-oneshot-text">{template.name}</h3>
                    </div>
                    <p className="text-sm text-oneshot-text-muted mb-3">{template.description}</p>
                  </div>
                  <PremiumBadge className={getStatusColor(template.status)}>
                    {template.status}
                  </PremiumBadge>
                </div>

                <div className="flex items-center gap-2 mb-4">
                  <PremiumBadge className={getCategoryColor(template.category)}>
                    {template.category}
                  </PremiumBadge>
                  <PremiumBadge className="bg-blue-500/10 text-blue-500">
                    {template.type}
                  </PremiumBadge>
                </div>

                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-oneshot-text mb-1">Title:</h4>
                  <p className="text-sm text-oneshot-text-muted">{template.title}</p>
                </div>

                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-oneshot-text mb-1">Content:</h4>
                  <p className="text-sm text-oneshot-text-muted line-clamp-2">{template.content}</p>
                </div>

                <div className="mt-auto">
                  <div className="flex items-center justify-between text-xs text-oneshot-text-muted mb-4">
                    <span>Created: {new Date(template.created_at).toLocaleDateString()}</span>
                    <span>Updated: {new Date(template.updated_at).toLocaleDateString()}</span>
                  </div>
                  
                  <div className="flex gap-2">
                    <AnimatedButton
                      onClick={() => handlePreviewTemplate(template)}
                      size="sm"
                      variant="secondary"
                      className="flex-1"
                    >
                      <Eye className="w-4 h-4" />
                    </AnimatedButton>
                    <AnimatedButton
                      onClick={() => handleEditTemplate(template)}
                      size="sm"
                      variant="secondary"
                      className="flex-1"
                    >
                      <PencilSimple className="w-4 h-4" />
                    </AnimatedButton>
                    <AnimatedButton
                      onClick={() => handleDuplicateTemplate(template)}
                      size="sm"
                      variant="secondary"
                      className="flex-1"
                    >
                      <Copy className="w-4 h-4" />
                    </AnimatedButton>
                    <AnimatedButton
                      onClick={() => handleDeleteTemplate(template)}
                      size="sm"
                      variant="secondary"
                      className="text-red-400 hover:text-red-300"
                    >
                      <Trash className="w-4 h-4" />
                    </AnimatedButton>
                  </div>
                </div>
              </PremiumCard>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filteredTemplates.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📢</div>
          <h3 className="text-xl font-semibold text-oneshot-text mb-2">No templates found</h3>
          <p className="text-oneshot-text-muted mb-6">
            {searchQuery || selectedCategory !== 'all' || selectedType !== 'all'
              ? 'Try adjusting your filters to see more templates.'
              : 'Create your first notification template to get started.'}
          </p>
          <AnimatedButton onClick={handleCreateTemplate}>
            <Plus className="w-5 h-5 mr-2" />
            Create Template
          </AnimatedButton>
        </div>
      )}

      {/* Modals */}
      {showCreateModal && (
        <NotificationBuilder
          template={null}
          onClose={() => setShowCreateModal(false)}
          onSave={createTemplate}
        />
      )}

      {showEditModal && selectedTemplate && (
        <NotificationBuilder
          template={selectedTemplate}
          onClose={() => setShowEditModal(false)}
          onSave={(template) => updateTemplate(selectedTemplate.id, template)}
        />
      )}

      {showPreviewModal && selectedTemplate && (
        <NotificationTemplatePreview
          template={selectedTemplate}
          onClose={() => setShowPreviewModal(false)}
        />
      )}
    </div>
  );
};


const NotificationTemplatePreview: React.FC<{
  template: NotificationTemplate;
  onClose: () => void;
}> = ({ template, onClose }) => {
  return (
    <PremiumModal isOpen onClose={onClose} title="Template Preview">
      <div className="p-6">
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-oneshot-text">{template.title}</h3>
            <p className="text-oneshot-text-muted">{template.content}</p>
          </div>
          {template.media?.image && (
            <div>
              <img src={template.media.image} alt="Template media" className="w-full rounded-lg" />
            </div>
          )}
        </div>
      </div>
    </PremiumModal>
  );
};

export default NotificationTemplateManager;
