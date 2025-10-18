import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  PencilSimple, 
  Trash, 
  Users, 
  MagnifyingGlass,
  Funnel,
  SortAscending,
  SortDescending,
  ArrowClockwise,
  Eye,
  Target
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
import { UserSegment } from '../../types/notification';

const UserSegmentationManager: React.FC = () => {
  const {
    segments,
    createSegment,
    updateSegment,
    deleteSegment,
    refreshSegmentCount,
    isLoading
  } = useNotificationManagement();

  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'created_at' | 'updated_at' | 'user_count'>('updated_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [selectedSegment, setSelectedSegment] = useState<UserSegment | null>(null);

  // Filter and sort segments
  const filteredSegments = segments
    .filter(segment => {
      const matchesSearch = segment.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           segment.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSearch;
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

  const handleCreateSegment = () => {
    setSelectedSegment(null);
    setShowCreateModal(true);
  };

  const handleEditSegment = (segment: UserSegment) => {
    setSelectedSegment(segment);
    setShowEditModal(true);
  };

  const handlePreviewSegment = (segment: UserSegment) => {
    setSelectedSegment(segment);
    setShowPreviewModal(true);
  };

  const handleDeleteSegment = async (segment: UserSegment) => {
    if (window.confirm(`Are you sure you want to delete "${segment.name}"?`)) {
      await deleteSegment(segment.id);
    }
  };

  const handleArrowClockwiseCount = async (segment: UserSegment) => {
    await refreshSegmentCount(segment.id);
  };

  const getSegmentIcon = (criteria: any) => {
    if (criteria.user_roles?.length > 0) return '👑';
    if (criteria.locations?.length > 0) return '📍';
    if (criteria.behavior?.has_subscription) return '💎';
    if (criteria.behavior?.last_active_days) return '⏰';
    return '👥';
  };

  const getSegmentColor = (userCount: number) => {
    if (userCount === 0) return 'bg-gray-500/10 text-gray-500';
    if (userCount < 100) return 'bg-yellow-500/10 text-yellow-500';
    if (userCount < 1000) return 'bg-blue-500/10 text-blue-500';
    if (userCount < 10000) return 'bg-green-500/10 text-green-500';
    return 'bg-purple-500/10 text-purple-500';
  };

  const formatCriteria = (criteria: any) => {
    const conditions = [];
    
    if (criteria.user_roles?.length > 0) {
      conditions.push(`Roles: ${criteria.user_roles.join(', ')}`);
    }
    
    if (criteria.locations?.length > 0) {
      conditions.push(`Locations: ${criteria.locations.join(', ')}`);
    }
    
    if (criteria.behavior?.last_active_days) {
      conditions.push(`Active in last ${criteria.behavior.last_active_days} days`);
    }
    
    if (criteria.behavior?.has_subscription) {
      conditions.push('Has subscription');
    }
    
    if (criteria.behavior?.min_level) {
      conditions.push(`Level ${criteria.behavior.min_level}+`);
    }
    
    if (criteria.demographics?.age_range) {
      conditions.push(`Age: ${criteria.demographics.age_range[0]}-${criteria.demographics.age_range[1]}`);
    }
    
    return conditions.slice(0, 3).join(' • ');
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
          <h1 className="text-3xl font-bold text-oneshot-text">User Segments</h1>
          <p className="text-oneshot-text-muted mt-2">
            Create and manage user segments for targeted notifications
          </p>
        </div>
        <AnimatedButton
          onClick={handleCreateSegment}
          className="flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Create Segment
        </AnimatedButton>
      </div>

      {/* Filters */}
      <GlassCard className="p-6">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2 flex-1 min-w-64">
            <MagnifyingGlass className="w-5 h-5 text-oneshot-text-muted" />
            <input
              type="text"
              placeholder="Search segments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
            >
              <option value="name">Sort by Name</option>
              <option value="user_count">Sort by User Count</option>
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

      {/* Segments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {filteredSegments.map((segment) => (
            <motion.div
              key={segment.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <PremiumCard className="p-6 h-full flex flex-col">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">{getSegmentIcon(segment.criteria)}</span>
                      <h3 className="text-lg font-bold text-oneshot-text">{segment.name}</h3>
                    </div>
                    <p className="text-sm text-oneshot-text-muted mb-3">{segment.description}</p>
                  </div>
                  <PremiumBadge className={getSegmentColor(segment.user_count)}>
                    {segment.user_count.toLocaleString()} users
                  </PremiumBadge>
                </div>

                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-oneshot-text mb-2">Criteria:</h4>
                  <p className="text-sm text-oneshot-text-muted">{formatCriteria(segment.criteria)}</p>
                </div>

                <div className="mt-auto">
                  <div className="flex items-center justify-between text-xs text-oneshot-text-muted mb-4">
                    <span>Created: {new Date(segment.created_at).toLocaleDateString()}</span>
                    <span>Updated: {new Date(segment.updated_at).toLocaleDateString()}</span>
                  </div>
                  
                  <div className="flex gap-2">
                    <AnimatedButton
                      onClick={() => handlePreviewSegment(segment)}
                      size="sm"
                      variant="secondary"
                      className="flex-1"
                    >
                      <Eye className="w-4 h-4" />
                    </AnimatedButton>
                    <AnimatedButton
                      onClick={() => handleEditSegment(segment)}
                      size="sm"
                      variant="secondary"
                      className="flex-1"
                    >
                      <PencilSimple className="w-4 h-4" />
                    </AnimatedButton>
                    <AnimatedButton
                      onClick={() => handleArrowClockwiseCount(segment)}
                      size="sm"
                      variant="secondary"
                      className="flex-1"
                    >
                      <ArrowClockwise className="w-4 h-4" />
                    </AnimatedButton>
                    <AnimatedButton
                      onClick={() => handleDeleteSegment(segment)}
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

      {filteredSegments.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">👥</div>
          <h3 className="text-xl font-semibold text-oneshot-text mb-2">No segments found</h3>
          <p className="text-oneshot-text-muted mb-6">
            {searchQuery
              ? 'Try adjusting your search to see more segments.'
              : 'Create your first user segment to start targeting specific user groups.'}
          </p>
          <AnimatedButton onClick={handleCreateSegment}>
            <Plus className="w-5 h-5 mr-2" />
            Create Segment
          </AnimatedButton>
        </div>
      )}

      {/* Modals */}
      {showCreateModal && (
        <UserSegmentForm
          segment={null}
          onClose={() => setShowCreateModal(false)}
          onSave={createSegment}
        />
      )}

      {showEditModal && selectedSegment && (
        <UserSegmentForm
          segment={selectedSegment}
          onClose={() => setShowEditModal(false)}
          onSave={(segment) => updateSegment(selectedSegment.id, segment)}
        />
      )}

      {showPreviewModal && selectedSegment && (
        <UserSegmentPreview
          segment={selectedSegment}
          onClose={() => setShowPreviewModal(false)}
        />
      )}
    </div>
  );
};

// Placeholder components - these would be implemented separately
const UserSegmentForm: React.FC<{
  segment: UserSegment | null;
  onClose: () => void;
  onSave: (segment: any) => void;
}> = ({ segment, onClose, onSave }) => {
  return (
    <PremiumModal isOpen onClose={onClose} title={segment ? 'Edit Segment' : 'Create Segment'}>
      <div className="p-6">
        <p className="text-oneshot-text-muted">Segment form will be implemented here...</p>
      </div>
    </PremiumModal>
  );
};

const UserSegmentPreview: React.FC<{
  segment: UserSegment;
  onClose: () => void;
}> = ({ segment, onClose }) => {
  return (
    <PremiumModal isOpen onClose={onClose} title="Segment Preview">
      <div className="p-6">
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-oneshot-text">{segment.name}</h3>
            <p className="text-oneshot-text-muted">{segment.description}</p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-oneshot-text mb-2">User Count:</h4>
            <p className="text-2xl font-bold text-oneshot-primary">{segment.user_count.toLocaleString()}</p>
          </div>
        </div>
      </div>
    </PremiumModal>
  );
};

export default UserSegmentationManager;
