// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle, Gear, Money, Plus, Warning, Wrench } from 'phosphor-react';
import { apiService } from '../../services/api';
import { GlassCard, AnimatedButton, PremiumCard, PremiumBadge, PremiumLoadingSpinner } from '../ui';

interface Equipment {
  id: string;
  name: string;
  type: 'pool_table' | 'cue_stick' | 'chalk' | 'rack' | 'lighting' | 'sound_system' | 'furniture' | 'other';
  brand: string;
  model: string;
  serial_number: string;
  purchase_date: string;
  warranty_expiry: string;
  current_status: 'operational' | 'maintenance_required' | 'out_of_order' | 'retired';
  condition_score: number; // 1-10
  location: string;
  assigned_to: string;
  last_maintenance: string;
  next_maintenance: string;
  maintenance_frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'annually';
  total_usage_hours: number;
  maintenance_cost: number;
  replacement_cost: number;
  notes: string;
}

interface MaintenanceRecord {
  id: string;
  equipment_id: string;
  equipment_name: string;
  maintenance_type: 'routine' | 'repair' | 'inspection' | 'cleaning' | 'replacement';
  description: string;
  performed_by: string;
  start_date: string;
  end_date: string;
  duration_hours: number;
  cost: number;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  parts_used: Array<{ part_name: string; quantity: number; cost: number }>;
  notes: string;
  photos: string[];
  next_maintenance_due: string;
}

interface MaintenanceSchedule {
  id: string;
  equipment_id: string;
  equipment_name: string;
  maintenance_type: string;
  scheduled_date: string;
  frequency: string;
  estimated_duration: number;
  estimated_cost: number;
  assigned_technician: string;
  priority: string;
  status: 'scheduled' | 'overdue' | 'completed';
  notes: string;
}

interface EquipmentAnalytics {
  total_equipment: number;
  operational_equipment: number;
  maintenance_required: number;
  out_of_order: number;
  total_maintenance_cost: number;
  average_condition_score: number;
  maintenance_efficiency: number;
  equipment_utilization: number;
  cost_per_hour: number;
  replacement_forecast: Array<{
    equipment_id: string;
    equipment_name: string;
    replacement_date: string;
    estimated_cost: number;
    reason: string;
  }>;
}

const EquipmentMaintenanceSystem: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'equipment' | 'maintenance' | 'schedule' | 'analytics'>('overview');
  const [selectedVenue, setSelectedVenue] = useState<string | null>(null);
  const [showEquipmentModal, setShowEquipmentModal] = useState(false);
  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);
  const [newEquipment, setNewEquipment] = useState({
    name: '',
    type: 'pool_table' as any,
    brand: '',
    model: '',
    serial_number: '',
    purchase_date: '',
    warranty_expiry: '',
    location: '',
    assigned_to: '',
    maintenance_frequency: 'monthly' as any,
    replacement_cost: 0,
    notes: ''
  });
  const [newMaintenance, setNewMaintenance] = useState({
    equipment_id: '',
    maintenance_type: 'routine' as any,
    description: '',
    performed_by: '',
    start_date: '',
    end_date: '',
    cost: 0,
    priority: 'medium' as any,
    notes: ''
  });
  const queryClient = useQueryClient();

  // Fetch equipment data
  const { data: equipment, isLoading } = useQuery({
    queryKey: ['venue-equipment', selectedVenue],
    queryFn: async () => {
      const response = await apiService.get('/venues/equipment', {
        params: { venue_id: selectedVenue }
      });
      return response.data || [];
    }
  });

  // Fetch maintenance records
  const { data: maintenanceRecords } = useQuery({
    queryKey: ['maintenance-records', selectedVenue],
    queryFn: async () => {
      const response = await apiService.get('/venues/maintenance-records', {
        params: { venue_id: selectedVenue }
      });
      return response.data || [];
    }
  });

  // Fetch maintenance schedule
  const { data: maintenanceSchedule } = useQuery({
    queryKey: ['maintenance-schedule', selectedVenue],
    queryFn: async () => {
      const response = await apiService.get('/venues/maintenance-schedule', {
        params: { venue_id: selectedVenue }
      });
      return response.data || [];
    }
  });

  // Fetch equipment analytics
  const { data: analytics } = useQuery({
    queryKey: ['equipment-analytics', selectedVenue],
    queryFn: async () => {
      const response = await apiService.get('/venues/equipment-analytics', {
        params: { venue_id: selectedVenue }
      });
      return response.data || [];
    }
  });

  // Fetch venues for selection
  const { data: venues } = useQuery({
    queryKey: ['venues-list'],
    queryFn: async () => {
      const response = await apiService.get('/venues');
      return response.data || [];
    }
  });

  // Add equipment mutation
  const addEquipmentMutation = useMutation({
    mutationFn: ({ venueId, equipment }: { venueId: string, equipment: any }) => 
      apiService.post(`/venues/${venueId}/equipment`, equipment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['venue-equipment'] });
      setShowEquipmentModal(false);
      setNewEquipment({
        name: '', type: 'pool_table', brand: '', model: '', serial_number: '',
        purchase_date: '', warranty_expiry: '', location: '', assigned_to: '',
        maintenance_frequency: 'monthly', replacement_cost: 0, notes: ''
      });
    }
  });

  // Add maintenance record mutation
  const addMaintenanceMutation = useMutation({
    mutationFn: ({ venueId, maintenance }: { venueId: string, maintenance: any }) => 
      apiService.post(`/venues/${venueId}/maintenance-records`, maintenance),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-records'] });
      setShowMaintenanceModal(false);
      setNewMaintenance({
        equipment_id: '', maintenance_type: 'routine', description: '', performed_by: '',
        start_date: '', end_date: '', cost: 0, priority: 'medium', notes: ''
      });
    }
  });

  const handleAddEquipment = () => {
    if (selectedVenue) {
      addEquipmentMutation.mutate({ venueId: selectedVenue, equipment: newEquipment });
    }
  };

  const handleAddMaintenance = () => {
    if (selectedVenue) {
      addMaintenanceMutation.mutate({ venueId: selectedVenue, maintenance: newMaintenance });
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'operational': return 'bg-green-500/20 text-green-400';
      case 'maintenance_required': return 'bg-yellow-500/20 text-yellow-400';
      case 'out_of_order': return 'bg-red-500/20 text-red-400';
      case 'retired': return 'bg-gray-500/20 text-gray-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-500/20 text-red-400';
      case 'high': return 'bg-orange-500/20 text-orange-400';
      case 'medium': return 'bg-yellow-500/20 text-yellow-400';
      case 'low': return 'bg-green-500/20 text-green-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const getConditionColor = (score: number) => {
    if (score >= 8) return 'text-green-400';
    if (score >= 6) return 'text-yellow-400';
    if (score >= 4) return 'text-orange-400';
    return 'text-red-400';
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Equipment</p>
              <p className="text-2xl font-bold text-white">{analytics?.total_equipment || 0}</p>
            </div>
            <Gear className="w-8 h-8 text-blue-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Operational</p>
              <p className="text-2xl font-bold text-white">{analytics?.operational_equipment || 0}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Maintenance Required</p>
              <p className="text-2xl font-bold text-white">{analytics?.maintenance_required || 0}</p>
            </div>
            <Warning className="w-8 h-8 text-yellow-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Maintenance Cost</p>
              <p className="text-2xl font-bold text-white">{formatCurrency(analytics?.total_maintenance_cost || 0)}</p>
            </div>
            <Money className="w-8 h-8 text-purple-400" />
          </div>
        </GlassCard>
      </div>

      {/* Performance Metrics */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Performance Metrics</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Average Condition Score</span>
              <span className="text-white font-semibold">
                {analytics?.average_condition_score.toFixed(1) || '0.0'}/10
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Maintenance Efficiency</span>
              <span className="text-white font-semibold">{formatPercentage(analytics?.maintenance_efficiency || 0)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Equipment Utilization</span>
              <span className="text-white font-semibold">{formatPercentage(analytics?.equipment_utilization || 0)}</span>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Cost per Hour</span>
              <span className="text-white font-semibold">{formatCurrency(analytics?.cost_per_hour || 0)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Out of Order</span>
              <span className="text-white font-semibold">{analytics?.out_of_order || 0}</span>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Quick Actions */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          <AnimatedButton
            onClick={() => setShowEquipmentModal(true)}
            className="flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add Equipment</span>
          </AnimatedButton>
          <AnimatedButton
            onClick={() => setShowMaintenanceModal(true)}
            variant="secondary"
            className="flex items-center space-x-2"
          >
            <Wrench className="w-4 h-4" />
            <span>Schedule Maintenance</span>
          </AnimatedButton>
          <AnimatedButton
            onClick={() => setActiveTab('equipment')}
            variant="secondary"
            className="flex items-center space-x-2"
          >
            <Gear className="w-4 h-4" />
            <span>View Equipment</span>
          </AnimatedButton>
          <AnimatedButton
            onClick={() => setActiveTab('maintenance')}
            variant="secondary"
            className="flex items-center space-x-2"
          >
            <Wrench className="w-4 h-4" />
            <span>Maintenance Records</span>
          </AnimatedButton>
        </div>
      </GlassCard>
    </div>
  );

  const renderEquipment = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Equipment Inventory</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {equipment?.map((item: Equipment) => (
          <GlassCard key={item.id} className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-white font-medium">{item.name}</h4>
              <PremiumBadge className={getStatusColor(item.current_status)}>
                {item.current_status.replace('_', ' ')}
              </PremiumBadge>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Type</span>
                <span className="text-white font-semibold">{item.type.replace('_', ' ')}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Brand</span>
                <span className="text-white font-semibold">{item.brand}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Condition</span>
                <span className={`font-semibold ${getConditionColor(item.condition_score)}`}>
                  {item.condition_score}/10
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Location</span>
                <span className="text-white font-semibold">{item.location}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Usage Hours</span>
                <span className="text-white font-semibold">{item.total_usage_hours}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Maintenance Cost</span>
                <span className="text-white font-semibold">{formatCurrency(item.maintenance_cost)}</span>
              </div>
            </div>
            
            <div className="mt-4">
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-oneshot-primary h-2 rounded-full" 
                  style={{ width: `${(item.condition_score / 10) * 100}%` }}
                />
              </div>
              <p className="text-gray-400 text-sm mt-1">Condition Score</p>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderMaintenance = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Maintenance Records</h3>
      
      <div className="space-y-4">
        {maintenanceRecords?.map((record: MaintenanceRecord) => (
          <GlassCard key={record.id} className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-white font-medium">{record.equipment_name}</h4>
              <div className="flex items-center space-x-2">
                <PremiumBadge className={getPriorityColor(record.priority)}>
                  {record.priority}
                </PremiumBadge>
                <PremiumBadge className="bg-blue-500/20 text-blue-400">
                  {record.maintenance_type}
                </PremiumBadge>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <p className="text-gray-400 text-sm">Description</p>
                <p className="text-white font-medium">{record.description}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Performed By</p>
                <p className="text-white font-medium">{record.performed_by}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Duration</p>
                <p className="text-white font-medium">{record.duration_hours} hours</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Cost</p>
                <p className="text-white font-medium">{formatCurrency(record.cost)}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Start Date</p>
                <p className="text-white font-medium">{record.start_date}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">End Date</p>
                <p className="text-white font-medium">{record.end_date}</p>
              </div>
            </div>
            
            {record.notes && (
              <div className="mt-4 p-3 bg-gray-800/50 rounded-lg">
                <p className="text-gray-400 text-sm mb-1">Notes</p>
                <p className="text-white text-sm">{record.notes}</p>
              </div>
            )}
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderSchedule = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Maintenance Schedule</h3>
      
      <div className="space-y-4">
        {maintenanceSchedule?.map((schedule: MaintenanceSchedule) => (
          <GlassCard key={schedule.id} className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-white font-medium">{schedule.equipment_name}</h4>
              <div className="flex items-center space-x-2">
                <PremiumBadge className={getPriorityColor(schedule.priority)}>
                  {schedule.priority}
                </PremiumBadge>
                <PremiumBadge className="bg-blue-500/20 text-blue-400">
                  {schedule.status}
                </PremiumBadge>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <p className="text-gray-400 text-sm">Scheduled Date</p>
                <p className="text-white font-medium">{schedule.scheduled_date}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Type</p>
                <p className="text-white font-medium">{schedule.maintenance_type}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Assigned Technician</p>
                <p className="text-white font-medium">{schedule.assigned_technician}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Estimated Cost</p>
                <p className="text-white font-medium">{formatCurrency(schedule.estimated_cost)}</p>
              </div>
            </div>
            
            {schedule.notes && (
              <div className="mt-4 p-3 bg-gray-800/50 rounded-lg">
                <p className="text-gray-400 text-sm mb-1">Notes</p>
                <p className="text-white text-sm">{schedule.notes}</p>
              </div>
            )}
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderAnalytics = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Equipment Analytics</h3>
      
      {/* Replacement Forecast */}
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Replacement Forecast</h4>
        <div className="space-y-3">
          {analytics?.replacement_forecast.map((item) => (
            <div key={item.equipment_id} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">
                    {item.equipment_name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="text-white font-medium">{item.equipment_name}</p>
                  <p className="text-gray-400 text-sm">Reason: {item.reason}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-white font-semibold">{formatCurrency(item.estimated_cost)}</p>
                <p className="text-gray-400 text-sm">{item.replacement_date}</p>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-center py-12">
            <PremiumLoadingSpinner />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Equipment & Maintenance System</h1>
            <p className="text-gray-400">Comprehensive equipment tracking and maintenance management</p>
          </div>
          
          <div className="flex space-x-3">
            <AnimatedButton
              onClick={() => setShowEquipmentModal(true)}
              className="flex items-center space-x-2"
            >
              <Plus className="w-5 h-5" />
              <span>Add Equipment</span>
            </AnimatedButton>
            
            <AnimatedButton
              onClick={() => setShowMaintenanceModal(true)}
              variant="secondary"
              className="flex items-center space-x-2"
            >
              <Wrench className="w-5 h-5" />
              <span>Schedule Maintenance</span>
            </AnimatedButton>
          </div>
        </div>

        {/* Venue Selection */}
        <GlassCard className="p-4 mb-6">
          <div className="flex items-center space-x-4">
            <label className="text-white font-medium">Select Venue:</label>
            <select
              value={selectedVenue || ''}
              onChange={(e) => setSelectedVenue(e.target.value || null)}
              className="flex-1 p-2 bg-gray-800 border border-gray-600 rounded-lg text-white"
            >
              <option value="">Select Venue</option>
              {venues?.map((venue: any) => (
                <option key={venue.id} value={venue.id}>
                  {venue.name}
                </option>
              ))}
            </select>
          </div>
        </GlassCard>

        {/* Tabs */}
        <div className="flex space-x-1 mb-6 bg-gray-800/30 p-1 rounded-lg">
          {[
            { id: 'overview', label: 'Overview', icon: Eye },
            { id: 'equipment', label: 'Equipment', icon: Gear },
            { id: 'maintenance', label: 'Maintenance', icon: Wrench },
            { id: 'schedule', label: 'Schedule', icon: Calendar },
            { id: 'analytics', label: 'Analytics', icon: Target }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-md transition-colors ${
                activeTab === tab.id
                  ? 'bg-oneshot-primary text-black font-medium'
                  : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="space-y-6">
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'equipment' && renderEquipment()}
          {activeTab === 'maintenance' && renderMaintenance()}
          {activeTab === 'schedule' && renderSchedule()}
          {activeTab === 'analytics' && renderAnalytics()}
        </div>

        {/* Add Equipment Modal */}
        {showEquipmentModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <GlassCard className="p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <h3 className="text-xl font-bold text-white mb-4">Add Equipment</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Name</label>
                    <input
                      type="text"
                      value={newEquipment.name}
                      onChange={(e) => setNewEquipment({...newEquipment, name: e.target.value})}
                      className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Type</label>
                    <select
                      value={newEquipment.type}
                      onChange={(e) => setNewEquipment({...newEquipment, type: e.target.value})}
                      className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                    >
                      <option value="pool_table">Pool Table</option>
                      <option value="cue_stick">Cue Stick</option>
                      <option value="chalk">Chalk</option>
                      <option value="rack">Rack</option>
                      <option value="lighting">Lighting</option>
                      <option value="sound_system">Sound System</option>
                      <option value="furniture">Furniture</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Brand</label>
                    <input
                      type="text"
                      value={newEquipment.brand}
                      onChange={(e) => setNewEquipment({...newEquipment, brand: e.target.value})}
                      className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Model</label>
                    <input
                      type="text"
                      value={newEquipment.model}
                      onChange={(e) => setNewEquipment({...newEquipment, model: e.target.value})}
                      className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Serial Number</label>
                    <input
                      type="text"
                      value={newEquipment.serial_number}
                      onChange={(e) => setNewEquipment({...newEquipment, serial_number: e.target.value})}
                      className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Purchase Date</label>
                    <input
                      type="date"
                      value={newEquipment.purchase_date}
                      onChange={(e) => setNewEquipment({...newEquipment, purchase_date: e.target.value})}
                      className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Warranty Expiry</label>
                    <input
                      type="date"
                      value={newEquipment.warranty_expiry}
                      onChange={(e) => setNewEquipment({...newEquipment, warranty_expiry: e.target.value})}
                      className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Location</label>
                    <input
                      type="text"
                      value={newEquipment.location}
                      onChange={(e) => setNewEquipment({...newEquipment, location: e.target.value})}
                      className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Assigned To</label>
                    <input
                      type="text"
                      value={newEquipment.assigned_to}
                      onChange={(e) => setNewEquipment({...newEquipment, assigned_to: e.target.value})}
                      className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Maintenance Frequency</label>
                    <select
                      value={newEquipment.maintenance_frequency}
                      onChange={(e) => setNewEquipment({...newEquipment, maintenance_frequency: e.target.value})}
                      className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                    >
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                      <option value="quarterly">Quarterly</option>
                      <option value="annually">Annually</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Replacement Cost</label>
                    <input
                      type="number"
                      min="0"
                      value={newEquipment.replacement_cost}
                      onChange={(e) => setNewEquipment({...newEquipment, replacement_cost: parseInt(e.target.value)})}
                      className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Notes</label>
                  <textarea
                    value={newEquipment.notes}
                    onChange={(e) => setNewEquipment({...newEquipment, notes: e.target.value})}
                    rows={3}
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                  />
                </div>
                <div className="flex space-x-3">
                  <AnimatedButton
                    variant="secondary"
                    onClick={() => setShowEquipmentModal(false)}
                    className="flex-1"
                  >
                    Cancel
                  </AnimatedButton>
                  <AnimatedButton
                    onClick={handleAddEquipment}
                    disabled={addEquipmentMutation.isPending || !newEquipment.name}
                    className="flex-1"
                  >
                    {addEquipmentMutation.isPending ? 'Adding...' : 'Add Equipment'}
                  </AnimatedButton>
                </div>
              </div>
            </GlassCard>
          </div>
        )}

        {/* Add Maintenance Modal */}
        {showMaintenanceModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <GlassCard className="p-6 w-full max-w-2xl">
              <h3 className="text-xl font-bold text-white mb-4">Schedule Maintenance</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Equipment</label>
                  <select
                    value={newMaintenance.equipment_id}
                    onChange={(e) => setNewMaintenance({...newMaintenance, equipment_id: e.target.value})}
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                  >
                    <option value="">Select Equipment</option>
                    {equipment?.map((item: Equipment) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Maintenance Type</label>
                    <select
                      value={newMaintenance.maintenance_type}
                      onChange={(e) => setNewMaintenance({...newMaintenance, maintenance_type: e.target.value})}
                      className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                    >
                      <option value="routine">Routine</option>
                      <option value="repair">Repair</option>
                      <option value="inspection">Inspection</option>
                      <option value="cleaning">Cleaning</option>
                      <option value="replacement">Replacement</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Priority</label>
                    <select
                      value={newMaintenance.priority}
                      onChange={(e) => setNewMaintenance({...newMaintenance, priority: e.target.value})}
                      className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Description</label>
                  <textarea
                    value={newMaintenance.description}
                    onChange={(e) => setNewMaintenance({...newMaintenance, description: e.target.value})}
                    rows={3}
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Performed By</label>
                    <input
                      type="text"
                      value={newMaintenance.performed_by}
                      onChange={(e) => setNewMaintenance({...newMaintenance, performed_by: e.target.value})}
                      className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Cost</label>
                    <input
                      type="number"
                      min="0"
                      value={newMaintenance.cost}
                      onChange={(e) => setNewMaintenance({...newMaintenance, cost: parseInt(e.target.value)})}
                      className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Start Date</label>
                    <input
                      type="date"
                      value={newMaintenance.start_date}
                      onChange={(e) => setNewMaintenance({...newMaintenance, start_date: e.target.value})}
                      className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">End Date</label>
                    <input
                      type="date"
                      value={newMaintenance.end_date}
                      onChange={(e) => setNewMaintenance({...newMaintenance, end_date: e.target.value})}
                      className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Notes</label>
                  <textarea
                    value={newMaintenance.notes}
                    onChange={(e) => setNewMaintenance({...newMaintenance, notes: e.target.value})}
                    rows={3}
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                  />
                </div>
                <div className="flex space-x-3">
                  <AnimatedButton
                    variant="secondary"
                    onClick={() => setShowMaintenanceModal(false)}
                    className="flex-1"
                  >
                    Cancel
                  </AnimatedButton>
                  <AnimatedButton
                    onClick={handleAddMaintenance}
                    disabled={addMaintenanceMutation.isPending || !newMaintenance.equipment_id}
                    className="flex-1"
                  >
                    {addMaintenanceMutation.isPending ? 'Scheduling...' : 'Schedule Maintenance'}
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

export default EquipmentMaintenanceSystem;
