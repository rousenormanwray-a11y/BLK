// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, Money, Star, UserCircle, UserPlus, Users, Eye, Clock, Target } from 'phosphor-react';
import { apiService } from '../../services/api';
import { GlassCard, AnimatedButton, PremiumCard, PremiumBadge, PremiumLoadingSpinner } from '../ui';

interface StaffMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'manager' | 'attendant' | 'technician' | 'cleaner' | 'security' | 'bartender' | 'other';
  position: string;
  hire_date: string;
  status: 'active' | 'inactive' | 'on_leave' | 'terminated';
  hourly_rate: number;
  weekly_hours: number;
  performance_score: number;
  customer_rating: number;
  attendance_rate: number;
  skills: string[];
  certifications: string[];
  emergency_contact: {
    name: string;
    phone: string;
    relationship: string;
  };
  address: string;
  notes: string;
}

interface Shift {
  id: string;
  staff_id: string;
  staff_name: string;
  date: string;
  start_time: string;
  end_time: string;
  role: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled' | 'no_show';
  hours_worked: number;
  overtime_hours: number;
  notes: string;
}

interface Schedule {
  id: string;
  venue_id: string;
  week_start: string;
  week_end: string;
  shifts: Shift[];
  total_hours: number;
  total_cost: number;
  coverage_percentage: number;
}

interface StaffAnalytics {
  total_staff: number;
  active_staff: number;
  average_performance: number;
  average_attendance: number;
  total_payroll_cost: number;
  overtime_cost: number;
  turnover_rate: number;
  satisfaction_score: number;
  productivity_metrics: {
    revenue_per_staff_hour: number;
    customer_served_per_hour: number;
    efficiency_score: number;
  };
}

const VenueStaffManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'staff' | 'schedule' | 'shifts' | 'analytics'>('overview');
  const [selectedVenue, setSelectedVenue] = useState<string | null>(null);
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [showShiftModal, setShowShiftModal] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);
  const [newStaff, setNewStaff] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'attendant' as any,
    position: '',
    hire_date: '',
    hourly_rate: 0,
    weekly_hours: 40,
    skills: [] as string[],
    certifications: [] as string[],
    emergency_contact: { name: '', phone: '', relationship: '' },
    address: '',
    notes: ''
  });
  const [newShift, setNewShift] = useState({
    staff_id: '',
    date: '',
    start_time: '',
    end_time: '',
    role: '',
    notes: ''
  });
  const queryClient = useQueryClient();

  // Fetch staff data
  const { data: staff, isLoading } = useQuery({
    queryKey: ['venue-staff', selectedVenue],
    queryFn: async () => {
      const response = await apiService.get('/venues/staff', {
        params: { venue_id: selectedVenue }
      });
      return response.data || [];
    }
  });

  // Fetch schedule data
  const { data: schedule } = useQuery({
    queryKey: ['venue-schedule', selectedVenue],
    queryFn: async () => {
      const response = await apiService.get('/venues/schedule', {
        params: { venue_id: selectedVenue }
      });
      return response.data || [];
    }
  });

  // Fetch staff analytics
  const { data: analytics } = useQuery({
    queryKey: ['staff-analytics', selectedVenue],
    queryFn: async () => {
      const response = await apiService.get('/venues/staff-analytics', {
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

  // Add staff mutation
  const addStaffMutation = useMutation({
    mutationFn: ({ venueId, staff }: { venueId: string, staff: any }) => 
      apiService.post(`/venues/${venueId}/staff`, staff),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['venue-staff'] });
      setShowStaffModal(false);
      setNewStaff({
        name: '', email: '', phone: '', role: 'attendant', position: '', hire_date: '',
        hourly_rate: 0, weekly_hours: 40, skills: [], certifications: [],
        emergency_contact: { name: '', phone: '', relationship: '' }, address: '', notes: ''
      });
    }
  });

  // Add shift mutation
  const addShiftMutation = useMutation({
    mutationFn: ({ venueId, shift }: { venueId: string, shift: any }) => 
      apiService.post(`/venues/${venueId}/shifts`, shift),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['venue-schedule'] });
      setShowShiftModal(false);
      setNewShift({ staff_id: '', date: '', start_time: '', end_time: '', role: '', notes: '' });
    }
  });

  const handleAddStaff = () => {
    if (selectedVenue) {
      addStaffMutation.mutate({ venueId: selectedVenue, staff: newStaff });
    }
  };

  const handleAddShift = () => {
    if (selectedVenue) {
      addShiftMutation.mutate({ venueId: selectedVenue, shift: newShift });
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
      case 'active': return 'bg-green-500/20 text-green-400';
      case 'inactive': return 'bg-gray-500/20 text-gray-400';
      case 'on_leave': return 'bg-yellow-500/20 text-yellow-400';
      case 'terminated': return 'bg-red-500/20 text-red-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'manager': return 'bg-purple-500/20 text-purple-400';
      case 'attendant': return 'bg-blue-500/20 text-blue-400';
      case 'technician': return 'bg-orange-500/20 text-orange-400';
      case 'cleaner': return 'bg-green-500/20 text-green-400';
      case 'security': return 'bg-red-500/20 text-red-400';
      case 'bartender': return 'bg-yellow-500/20 text-yellow-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Staff</p>
              <p className="text-2xl font-bold text-white">{analytics?.total_staff || 0}</p>
            </div>
            <Users className="w-8 h-8 text-blue-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Active Staff</p>
              <p className="text-2xl font-bold text-white">{analytics?.active_staff || 0}</p>
            </div>
            <UserCircle className="w-8 h-8 text-green-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Payroll</p>
              <p className="text-2xl font-bold text-white">{formatCurrency(analytics?.total_payroll_cost || 0)}</p>
            </div>
            <Money className="w-8 h-8 text-purple-400" />
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Average Performance</p>
              <p className="text-2xl font-bold text-white">{analytics?.average_performance.toFixed(1) || '0.0'}/10</p>
            </div>
            <Star className="w-8 h-8 text-yellow-400" />
          </div>
        </GlassCard>
      </div>

      {/* Performance Metrics */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Performance Metrics</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Average Attendance</span>
              <span className="text-white font-semibold">{formatPercentage(analytics?.average_attendance || 0)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Turnover Rate</span>
              <span className="text-white font-semibold">{formatPercentage(analytics?.turnover_rate || 0)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Satisfaction Score</span>
              <span className="text-white font-semibold">{analytics?.satisfaction_score.toFixed(1) || '0.0'}/10</span>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Revenue per Staff Hour</span>
              <span className="text-white font-semibold">{formatCurrency(analytics?.productivity_metrics.revenue_per_staff_hour || 0)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Customers per Hour</span>
              <span className="text-white font-semibold">{analytics?.productivity_metrics.customer_served_per_hour.toFixed(1) || '0.0'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Efficiency Score</span>
              <span className="text-white font-semibold">{analytics?.productivity_metrics.efficiency_score.toFixed(1) || '0.0'}/100</span>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Quick Actions */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          <AnimatedButton
            onClick={() => setShowStaffModal(true)}
            className="flex items-center space-x-2"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Staff</span>
          </AnimatedButton>
          <AnimatedButton
            onClick={() => setShowShiftModal(true)}
            variant="secondary"
            className="flex items-center space-x-2"
          >
            <Calendar className="w-4 h-4" />
            <span>Schedule Shift</span>
          </AnimatedButton>
          <AnimatedButton
            onClick={() => setActiveTab('staff')}
            variant="secondary"
            className="flex items-center space-x-2"
          >
            <Users className="w-4 h-4" />
            <span>View Staff</span>
          </AnimatedButton>
          <AnimatedButton
            onClick={() => setActiveTab('schedule')}
            variant="secondary"
            className="flex items-center space-x-2"
          >
            <Calendar className="w-4 h-4" />
            <span>View Schedule</span>
          </AnimatedButton>
        </div>
      </GlassCard>
    </div>
  );

  const renderStaff = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Staff Members</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {staff?.map((member: StaffMember) => (
          <GlassCard key={member.id} className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-white font-medium">{member.name}</h4>
              <div className="flex items-center space-x-2">
                <PremiumBadge className={getStatusColor(member.status)}>
                  {member.status.replace('_', ' ')}
                </PremiumBadge>
                <PremiumBadge className={getRoleColor(member.role)}>
                  {member.role}
                </PremiumBadge>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Position</span>
                <span className="text-white font-semibold">{member.position}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Hourly Rate</span>
                <span className="text-white font-semibold">{formatCurrency(member.hourly_rate)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Weekly Hours</span>
                <span className="text-white font-semibold">{member.weekly_hours}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Performance</span>
                <span className="text-white font-semibold">{member.performance_score}/10</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Customer Rating</span>
                <span className="text-white font-semibold">{member.customer_rating.toFixed(1)}/5.0</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Attendance</span>
                <span className="text-white font-semibold">{formatPercentage(member.attendance_rate)}</span>
              </div>
            </div>
            
            <div className="mt-4">
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-oneshot-primary h-2 rounded-full" 
                  style={{ width: `${(member.performance_score / 10) * 100}%` }}
                />
              </div>
              <p className="text-gray-400 text-sm mt-1">Performance Score</p>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderSchedule = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Weekly Schedule</h3>
      
      <div className="space-y-4">
        {schedule?.map((week: Schedule) => (
          <GlassCard key={week.id} className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-white font-medium">
                Week of {week.week_start} - {week.week_end}
              </h4>
              <div className="flex items-center space-x-4">
                <span className="text-gray-400">Total Hours: {week.total_hours}</span>
                <span className="text-gray-400">Cost: {formatCurrency(week.total_cost)}</span>
                <span className="text-gray-400">Coverage: {formatPercentage(week.coverage_percentage)}</span>
              </div>
            </div>
            
            <div className="space-y-3">
              {week.shifts.map((shift: Shift) => (
                <div key={shift.id} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center">
                      <span className="text-white font-semibold text-sm">
                        {shift.staff_name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="text-white font-medium">{shift.staff_name}</p>
                      <p className="text-gray-400 text-sm">{shift.role}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-center">
                      <p className="text-white font-semibold">{shift.start_time}</p>
                      <p className="text-gray-400 text-xs">Start</p>
                    </div>
                    <div className="text-center">
                      <p className="text-white font-semibold">{shift.end_time}</p>
                      <p className="text-gray-400 text-xs">End</p>
                    </div>
                    <div className="text-center">
                      <p className="text-white font-semibold">{shift.hours_worked}h</p>
                      <p className="text-gray-400 text-xs">Hours</p>
                    </div>
                    <PremiumBadge className="bg-blue-500/20 text-blue-400">
                      {shift.status.replace('_', ' ')}
                    </PremiumBadge>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderShifts = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Shift Management</h3>
      
      <div className="space-y-4">
        {schedule?.flatMap((week: Schedule) => week.shifts).map((shift: Shift) => (
          <GlassCard key={shift.id} className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-white font-medium">{shift.staff_name}</h4>
              <div className="flex items-center space-x-2">
                <PremiumBadge className="bg-blue-500/20 text-blue-400">
                  {shift.role}
                </PremiumBadge>
                <PremiumBadge className="bg-green-500/20 text-green-400">
                  {shift.status.replace('_', ' ')}
                </PremiumBadge>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <p className="text-gray-400 text-sm">Date</p>
                <p className="text-white font-medium">{shift.date}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Start Time</p>
                <p className="text-white font-medium">{shift.start_time}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">End Time</p>
                <p className="text-white font-medium">{shift.end_time}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Hours Worked</p>
                <p className="text-white font-medium">{shift.hours_worked}</p>
              </div>
            </div>
            
            {shift.notes && (
              <div className="mt-4 p-3 bg-gray-800/50 rounded-lg">
                <p className="text-gray-400 text-sm mb-1">Notes</p>
                <p className="text-white text-sm">{shift.notes}</p>
              </div>
            )}
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderAnalytics = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Staff Analytics</h3>
      
      <GlassCard className="p-6">
        <h4 className="text-white font-medium mb-4">Productivity Metrics</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <p className="text-3xl font-bold text-white mb-2">
              {formatCurrency(analytics?.productivity_metrics.revenue_per_staff_hour || 0)}
            </p>
            <p className="text-gray-400">Revenue per Staff Hour</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-white mb-2">
              {analytics?.productivity_metrics.customer_served_per_hour.toFixed(1) || '0.0'}
            </p>
            <p className="text-gray-400">Customers per Hour</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-white mb-2">
              {analytics?.productivity_metrics.efficiency_score.toFixed(1) || '0.0'}/100
            </p>
            <p className="text-gray-400">Efficiency Score</p>
          </div>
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
            <h1 className="text-3xl font-bold text-white mb-2">Venue Staff Management</h1>
            <p className="text-gray-400">Comprehensive staff scheduling and management</p>
          </div>
          
          <div className="flex space-x-3">
            <AnimatedButton
              onClick={() => setShowStaffModal(true)}
              className="flex items-center space-x-2"
            >
              <UserPlus className="w-5 h-5" />
              <span>Add Staff</span>
            </AnimatedButton>
            
            <AnimatedButton
              onClick={() => setShowShiftModal(true)}
              variant="secondary"
              className="flex items-center space-x-2"
            >
              <Calendar className="w-5 h-5" />
              <span>Schedule Shift</span>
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
            { id: 'staff', label: 'Staff', icon: Users },
            { id: 'schedule', label: 'Schedule', icon: Calendar },
            { id: 'shifts', label: 'Shifts', icon: Clock },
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
          {activeTab === 'staff' && renderStaff()}
          {activeTab === 'schedule' && renderSchedule()}
          {activeTab === 'shifts' && renderShifts()}
          {activeTab === 'analytics' && renderAnalytics()}
        </div>

        {/* Add Staff Modal */}
        {showStaffModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <GlassCard className="p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <h3 className="text-xl font-bold text-white mb-4">Add Staff Member</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Name</label>
                    <input
                      type="text"
                      value={newStaff.name}
                      onChange={(e) => setNewStaff({...newStaff, name: e.target.value})}
                      className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Email</label>
                    <input
                      type="email"
                      value={newStaff.email}
                      onChange={(e) => setNewStaff({...newStaff, email: e.target.value})}
                      className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Phone</label>
                    <input
                      type="tel"
                      value={newStaff.phone}
                      onChange={(e) => setNewStaff({...newStaff, phone: e.target.value})}
                      className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Role</label>
                    <select
                      value={newStaff.role}
                      onChange={(e) => setNewStaff({...newStaff, role: e.target.value})}
                      className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                    >
                      <option value="manager">Manager</option>
                      <option value="attendant">Attendant</option>
                      <option value="technician">Technician</option>
                      <option value="cleaner">Cleaner</option>
                      <option value="security">Security</option>
                      <option value="bartender">Bartender</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Position</label>
                    <input
                      type="text"
                      value={newStaff.position}
                      onChange={(e) => setNewStaff({...newStaff, position: e.target.value})}
                      className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Hire Date</label>
                    <input
                      type="date"
                      value={newStaff.hire_date}
                      onChange={(e) => setNewStaff({...newStaff, hire_date: e.target.value})}
                      className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Hourly Rate</label>
                    <input
                      type="number"
                      min="0"
                      value={newStaff.hourly_rate}
                      onChange={(e) => setNewStaff({...newStaff, hourly_rate: parseInt(e.target.value)})}
                      className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Weekly Hours</label>
                    <input
                      type="number"
                      min="0"
                      max="80"
                      value={newStaff.weekly_hours}
                      onChange={(e) => setNewStaff({...newStaff, weekly_hours: parseInt(e.target.value)})}
                      className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Address</label>
                  <textarea
                    value={newStaff.address}
                    onChange={(e) => setNewStaff({...newStaff, address: e.target.value})}
                    rows={2}
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Notes</label>
                  <textarea
                    value={newStaff.notes}
                    onChange={(e) => setNewStaff({...newStaff, notes: e.target.value})}
                    rows={3}
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                  />
                </div>
                <div className="flex space-x-3">
                  <AnimatedButton
                    variant="secondary"
                    onClick={() => setShowStaffModal(false)}
                    className="flex-1"
                  >
                    Cancel
                  </AnimatedButton>
                  <AnimatedButton
                    onClick={handleAddStaff}
                    disabled={addStaffMutation.isPending || !newStaff.name}
                    className="flex-1"
                  >
                    {addStaffMutation.isPending ? 'Adding...' : 'Add Staff'}
                  </AnimatedButton>
                </div>
              </div>
            </GlassCard>
          </div>
        )}

        {/* Add Shift Modal */}
        {showShiftModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <GlassCard className="p-6 w-full max-w-md">
              <h3 className="text-xl font-bold text-white mb-4">Schedule Shift</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Staff Member</label>
                  <select
                    value={newShift.staff_id}
                    onChange={(e) => setNewShift({...newShift, staff_id: e.target.value})}
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                  >
                    <option value="">Select Staff</option>
                    {staff?.map((member: StaffMember) => (
                      <option key={member.id} value={member.id}>
                        {member.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Date</label>
                  <input
                    type="date"
                    value={newShift.date}
                    onChange={(e) => setNewShift({...newShift, date: e.target.value})}
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Start Time</label>
                    <input
                      type="time"
                      value={newShift.start_time}
                      onChange={(e) => setNewShift({...newShift, start_time: e.target.value})}
                      className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">End Time</label>
                    <input
                      type="time"
                      value={newShift.end_time}
                      onChange={(e) => setNewShift({...newShift, end_time: e.target.value})}
                      className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Role</label>
                  <input
                    type="text"
                    value={newShift.role}
                    onChange={(e) => setNewShift({...newShift, role: e.target.value})}
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Notes</label>
                  <textarea
                    value={newShift.notes}
                    onChange={(e) => setNewShift({...newShift, notes: e.target.value})}
                    rows={3}
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white"
                  />
                </div>
                <div className="flex space-x-3">
                  <AnimatedButton
                    variant="secondary"
                    onClick={() => setShowShiftModal(false)}
                    className="flex-1"
                  >
                    Cancel
                  </AnimatedButton>
                  <AnimatedButton
                    onClick={handleAddShift}
                    disabled={addShiftMutation.isPending || !newShift.staff_id}
                    className="flex-1"
                  >
                    {addShiftMutation.isPending ? 'Scheduling...' : 'Schedule Shift'}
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

export default VenueStaffManagement;
