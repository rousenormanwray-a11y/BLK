import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FloppyDisk, Image, PencilSimple, Plus, Target, Trash, XCircle, CheckCircle, Warning, Question, Buildings, Clock, Star } from 'phosphor-react';
import { apiService } from '../../services/api';
import { GlassCard, AnimatedButton, PremiumBadge, PremiumLoadingSpinner } from '../ui';

interface VenueDetails {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  phone: string;
  email: string;
  website?: string;
  description: string;
  total_tables: number;
  hourly_rate: number;
  amenities: string[];
  images: string[];
  operating_hours: {
    [key: string]: {
      open: string;
      close: string;
      is_closed: boolean;
    };
  };
  status: 'active' | 'inactive' | 'pending_approval';
  created_at: string;
  updated_at: string;
}

interface Table {
  id: string;
  number: number;
  status: 'available' | 'occupied' | 'maintenance';
  last_used?: string;
  notes?: string;
}

const VenueManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'details' | 'tables' | 'hours' | 'amenities' | 'images'>('details');
  const [isEditing, setIsEditing] = useState(false);
  const [showAddTable, setShowAddTable] = useState(false);
  const [showAddAmenity, setShowAddAmenity] = useState(false);
  const [newAmenity, setNewAmenity] = useState('');
  const [newTableNumber, setNewTableNumber] = useState('');
  const queryClient = useQueryClient();

  // Form state
  const [venueForm, setVenueForm] = useState<Partial<VenueDetails>>({});

  // Fetch venue details
  const { data: venue, isLoading: venueLoading } = useQuery({
    queryKey: ['venue-owner-venue-details'],
    queryFn: () => apiService.get('/venue-owner/venue'),
    select: (response) => response.data?.venue
  });

  // Fetch tables
  const { data: tables, isLoading: tablesLoading } = useQuery({
    queryKey: ['venue-owner-tables'],
    queryFn: () => apiService.get('/venue-owner/tables'),
    select: (response) => response.data?.tables || []
  });

  // Update venue details
  const updateVenueMutation = useMutation({
    mutationFn: (venueData: Partial<VenueDetails>) => apiService.put('/venue-owner/venue', venueData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['venue-owner-venue-details'] });
      setIsEditing(false);
    }
  });

  // Add table
  const addTableMutation = useMutation({
    mutationFn: (tableData: { number: number; notes?: string }) => apiService.post('/venue-owner/tables', tableData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['venue-owner-tables'] });
      setNewTableNumber('');
      setShowAddTable(false);
    }
  });

  // Update table status
  const updateTableStatusMutation = useMutation({
    mutationFn: (data: { tableId: string; status: string; notes?: string }) => 
      apiService.put(`/venue-owner/tables/${data.tableId}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['venue-owner-tables'] });
    }
  });

  // Add amenity
  const addAmenityMutation = useMutation({
    mutationFn: (amenity: string) => apiService.post('/venue-owner/amenities', { amenity }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['venue-owner-venue-details'] });
      setNewAmenity('');
      setShowAddAmenity(false);
    }
  });

  // Remove amenity
  const removeAmenityMutation = useMutation({
    mutationFn: (amenity: string) => apiService.delete(`/venue-owner/amenities/${amenity}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['venue-owner-venue-details'] });
    }
  });

  // Update operating hours
  const updateHoursMutation = useMutation({
    mutationFn: (hours: any) => apiService.put('/venue-owner/operating-hours', hours),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['venue-owner-venue-details'] });
    }
  });

  const handleInputChange = (field: keyof VenueDetails, value: any) => {
    setVenueForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    updateVenueMutation.mutate(venueForm);
  };

  const handleEdit = () => {
    setVenueForm(venue || {});
    setIsEditing(true);
  };

  const handleCancel = () => {
    setVenueForm({});
    setIsEditing(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'text-green-400';
      case 'occupied': return 'text-red-400';
      case 'maintenance': return 'text-yellow-400';
      default: return 'text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'available': return CheckCircle;
      case 'occupied': return XCircle;
      case 'maintenance': return Warning;
      default: return Question;
    }
  };

  const renderTableCard = (table: Table) => {
    const StatusIcon = getStatusIcon(table.status);
    const statusColor = getStatusColor(table.status);
    
    return (
      <GlassCard key={table.id} className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <StatusIcon className={`w-6 h-6 ${statusColor}`} />
            <div>
              <h4 className="font-semibold text-white">Table {table.number}</h4>
              <p className="text-sm text-oneshot-text-muted capitalize">{table.status}</p>
              {table.last_used && (
                <p className="text-xs text-oneshot-text-muted">
                  Last used: {new Date(table.last_used).toLocaleDateString()}
                </p>
              )}
              {table.notes && (
                <p className="text-xs text-oneshot-text-muted">{table.notes}</p>
              )}
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <PremiumBadge 
              variant={table.status === 'available' ? 'success' : table.status === 'occupied' ? 'danger' : 'warning'}
              className="text-xs"
            >
              {table.status}
            </PremiumBadge>
            
            <select
              value={table.status}
              onChange={(e) => updateTableStatusMutation.mutate({
                tableId: table.id,
                status: e.target.value
              })}
              className="px-2 py-1 bg-oneshot-card border border-oneshot-border rounded text-white text-xs"
            >
              <option value="available">Available</option>
              <option value="occupied">Occupied</option>
              <option value="maintenance">Maintenance</option>
            </select>
          </div>
        </div>
      </GlassCard>
    );
  };

  if (venueLoading) {
    return (
      <div className="min-h-screen bg-oneshot-bg p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-center py-8">
            <PremiumLoadingSpinner />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-oneshot-bg p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Venue Management</h1>
              <p className="text-oneshot-text-muted">Manage your venue details and settings</p>
            </div>
            
            <div className="flex items-center space-x-2">
              {isEditing ? (
                <>
                  <AnimatedButton
                    variant="secondary"
                    onClick={handleCancel}
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Cancel
                  </AnimatedButton>
                  
                  <AnimatedButton
                    variant="primary"
                    onClick={handleSave}
                    disabled={updateVenueMutation.isPending}
                  >
                    <FloppyDisk className="w-4 h-4 mr-2" />
                    Save Changes
                  </AnimatedButton>
                </>
              ) : (
                <AnimatedButton
                  variant="primary"
                  onClick={handleEdit}
                >
                  <PencilSimple className="w-4 h-4 mr-2" />
                  Edit Venue
                </AnimatedButton>
              )}
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 mb-6 bg-oneshot-card rounded-lg p-1">
          {[
            { key: 'details', label: 'Details', icon: Buildings },
            { key: 'tables', label: 'Tables', icon: Target },
            { key: 'hours', label: 'Hours', icon: Clock },
            { key: 'amenities', label: 'Amenities', icon: Star },
            { key: 'images', label: 'Images', icon: Image }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all ${
                activeTab === tab.key
                  ? 'bg-oneshot-primary text-black font-semibold'
                  : 'text-oneshot-text-muted hover:text-white hover:bg-oneshot-card-light'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="space-y-6">
          {activeTab === 'details' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Venue Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <GlassCard className="p-6">
                  <h4 className="font-semibold text-white mb-4">Basic Information</h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">Venue Name</label>
                      <input
                        type="text"
                        value={isEditing ? (venueForm.name || '') : (venue?.name || '')}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        disabled={!isEditing}
                        className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary disabled:opacity-50"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">Description</label>
                      <textarea
                        value={isEditing ? (venueForm.description || '') : (venue?.description || '')}
                        onChange={(e) => handleInputChange('description', e.target.value)}
                        disabled={!isEditing}
                        rows={4}
                        className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary resize-none disabled:opacity-50"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">Total Tables</label>
                      <input
                        type="number"
                        value={isEditing ? (venueForm.total_tables || '') : (venue?.total_tables || '')}
                        onChange={(e) => handleInputChange('total_tables', parseInt(e.target.value))}
                        disabled={!isEditing}
                        className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary disabled:opacity-50"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">Hourly Rate (NGN)</label>
                      <input
                        type="number"
                        value={isEditing ? (venueForm.hourly_rate || '') : (venue?.hourly_rate || '')}
                        onChange={(e) => handleInputChange('hourly_rate', parseFloat(e.target.value))}
                        disabled={!isEditing}
                        className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary disabled:opacity-50"
                      />
                    </div>
                  </div>
                </GlassCard>

                <GlassCard className="p-6">
                  <h4 className="font-semibold text-white mb-4">Contact Information</h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">Address</label>
                      <input
                        type="text"
                        value={isEditing ? (venueForm.address || '') : (venue?.address || '')}
                        onChange={(e) => handleInputChange('address', e.target.value)}
                        disabled={!isEditing}
                        className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary disabled:opacity-50"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-white mb-2">City</label>
                        <input
                          type="text"
                          value={isEditing ? (venueForm.city || '') : (venue?.city || '')}
                          onChange={(e) => handleInputChange('city', e.target.value)}
                          disabled={!isEditing}
                          className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary disabled:opacity-50"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-white mb-2">State</label>
                        <input
                          type="text"
                          value={isEditing ? (venueForm.state || '') : (venue?.state || '')}
                          onChange={(e) => handleInputChange('state', e.target.value)}
                          disabled={!isEditing}
                          className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary disabled:opacity-50"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">Phone</label>
                      <input
                        type="tel"
                        value={isEditing ? (venueForm.phone || '') : (venue?.phone || '')}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        disabled={!isEditing}
                        className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary disabled:opacity-50"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">Email</label>
                      <input
                        type="email"
                        value={isEditing ? (venueForm.email || '') : (venue?.email || '')}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        disabled={!isEditing}
                        className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary disabled:opacity-50"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">Website</label>
                      <input
                        type="url"
                        value={isEditing ? (venueForm.website || '') : (venue?.website || '')}
                        onChange={(e) => handleInputChange('website', e.target.value)}
                        disabled={!isEditing}
                        className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary disabled:opacity-50"
                      />
                    </div>
                  </div>
                </GlassCard>
              </div>
            </div>
          )}

          {activeTab === 'tables' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">Table Management</h3>
                <AnimatedButton
                  variant="primary"
                  onClick={() => setShowAddTable(true)}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Table
                </AnimatedButton>
              </div>
              
              {tablesLoading ? (
                <div className="flex justify-center py-8">
                  <PremiumLoadingSpinner />
                </div>
              ) : tables && tables.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {tables.map(renderTableCard)}
                </div>
              ) : (
                <GlassCard className="p-8 text-center">
                  <Target className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-white mb-2">No Tables Found</h4>
                  <p className="text-oneshot-text-muted">Add tables to start managing your venue.</p>
                </GlassCard>
              )}
            </div>
          )}

          {activeTab === 'hours' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Operating Hours</h3>
              <GlassCard className="p-6">
                <div className="space-y-4">
                  {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((day) => (
                    <div key={day} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          checked={venue?.operating_hours?.[day]?.is_closed === false}
                          onChange={(e) => updateHoursMutation.mutate({
                            [day]: {
                              ...venue?.operating_hours?.[day],
                              is_closed: !e.target.checked
                            }
                          })}
                          className="w-4 h-4 text-oneshot-primary bg-oneshot-card border-oneshot-border rounded focus:ring-oneshot-primary"
                        />
                        <span className="text-white capitalize w-20">{day}</span>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <input
                          type="time"
                          value={venue?.operating_hours?.[day]?.open || '09:00'}
                          onChange={(e) => updateHoursMutation.mutate({
                            [day]: {
                              ...venue?.operating_hours?.[day],
                              open: e.target.value
                            }
                          })}
                          className="px-3 py-2 bg-oneshot-card border border-oneshot-border rounded text-white"
                        />
                        <span className="text-oneshot-text-muted">to</span>
                        <input
                          type="time"
                          value={venue?.operating_hours?.[day]?.close || '22:00'}
                          onChange={(e) => updateHoursMutation.mutate({
                            [day]: {
                              ...venue?.operating_hours?.[day],
                              close: e.target.value
                            }
                          })}
                          className="px-3 py-2 bg-oneshot-card border border-oneshot-border rounded text-white"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>
          )}

          {activeTab === 'amenities' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">Amenities</h3>
                <AnimatedButton
                  variant="primary"
                  onClick={() => setShowAddAmenity(true)}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Amenity
                </AnimatedButton>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {venue?.amenities?.map((amenity: any, index: number) => (
                  <GlassCard key={index} className="p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-white">{amenity}</span>
                      <AnimatedButton
                        variant="danger"
                        onClick={() => removeAmenityMutation.mutate(amenity)}
                        className="px-2 py-1 text-xs"
                        disabled={removeAmenityMutation.isPending}
                      >
                        <Trash className="w-3 h-3" />
                      </AnimatedButton>
                    </div>
                  </GlassCard>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'images' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Venue Images</h3>
              <GlassCard className="p-8 text-center">
                <Image className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                <h4 className="text-lg font-semibold text-white mb-2">Image Management Coming Soon</h4>
                <p className="text-oneshot-text-muted">Upload and manage venue images will be available in a future update.</p>
              </GlassCard>
            </div>
          )}
        </div>

        {/* Add Table Modal */}
        {showAddTable && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <GlassCard className="max-w-md w-full">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold text-white">Add New Table</h3>
                  <AnimatedButton
                    variant="secondary"
                    onClick={() => setShowAddTable(false)}
                  >
                    <XCircle className="w-4 h-4" />
                  </AnimatedButton>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">Table Number</label>
                    <input
                      type="number"
                      value={newTableNumber}
                      onChange={(e) => setNewTableNumber(e.target.value)}
                      className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                    />
                  </div>
                  
                  <div className="flex items-center justify-end space-x-3">
                    <AnimatedButton
                      variant="secondary"
                      onClick={() => setShowAddTable(false)}
                    >
                      Cancel
                    </AnimatedButton>
                    
                    <AnimatedButton
                      variant="primary"
                      onClick={() => addTableMutation.mutate({ number: parseInt(newTableNumber) })}
                      disabled={!newTableNumber || addTableMutation.isPending}
                    >
                      {addTableMutation.isPending ? 'Adding...' : 'Add Table'}
                    </AnimatedButton>
                  </div>
                </div>
              </div>
            </GlassCard>
          </div>
        )}

        {/* Add Amenity Modal */}
        {showAddAmenity && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <GlassCard className="max-w-md w-full">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold text-white">Add New Amenity</h3>
                  <AnimatedButton
                    variant="secondary"
                    onClick={() => setShowAddAmenity(false)}
                  >
                    <XCircle className="w-4 h-4" />
                  </AnimatedButton>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">Amenity Name</label>
                    <input
                      type="text"
                      value={newAmenity}
                      onChange={(e) => setNewAmenity(e.target.value)}
                      placeholder="e.g., WiFi, Parking, Food Service"
                      className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                    />
                  </div>
                  
                  <div className="flex items-center justify-end space-x-3">
                    <AnimatedButton
                      variant="secondary"
                      onClick={() => setShowAddAmenity(false)}
                    >
                      Cancel
                    </AnimatedButton>
                    
                    <AnimatedButton
                      variant="primary"
                      onClick={() => addAmenityMutation.mutate(newAmenity)}
                      disabled={!newAmenity.trim() || addAmenityMutation.isPending}
                    >
                      {addAmenityMutation.isPending ? 'Adding...' : 'Add Amenity'}
                    </AnimatedButton>
                  </div>
                </div>
              </div>
            </GlassCard>
          </div>
        )}
      </div>
    </div>
  );
};

export default VenueManagement;

