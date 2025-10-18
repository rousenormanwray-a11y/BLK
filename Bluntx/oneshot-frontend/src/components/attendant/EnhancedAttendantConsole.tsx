import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Clock, Users, Wrench, Package, Calendar, Bell, 
  Eye, Heart, Share, Plus, Minus, ArrowRight, 
  ArrowUp, ArrowDown, CheckCircle, XCircle,
  GameController, ChartBar, ChartLine, ChartPie, 
  CreditCard, Receipt, ShoppingBag, Gift, Megaphone,
  User, UserPlus, UserMinus, UserCircle, UserGear, Play,
  Phone, Envelope, Link, ArrowSquareOut, Copy, 
  PencilSimple, Trash, FloppyDisk, Upload, FileText, 
  Image, VideoCamera, MusicNote, Coffee, Car, 
  WifiHigh, BatteryHigh, ForkKnife, Shield, 
  Target, Trophy, Star, Fire, Crown, Lightning
} from 'phosphor-react';
import { useAuth } from '../../contexts/AuthContext';
import { useResponsive } from '../../contexts/ResponsiveContext';
import { apiService } from '../../services/api';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumBadge, 
  PremiumLoadingSpinner,
  PageTransition
} from '../ui';
import { ResponsiveLayout, ResponsiveGrid, ResponsiveText } from '../common/ResponsiveLayout';

interface Table {
  id: string;
  name: string;
  status: 'available' | 'occupied' | 'maintenance' | 'reserved';
  players: number;
  timeRemaining: string | null;
  currentUser: string | null;
  bookingId: string | null;
  startTime: string | null;
  endTime: string | null;
  lastCleaned: string;
  equipmentStatus: 'good' | 'needs_attention' | 'broken';
}

interface CustomerService {
  id: string;
  customer: string;
  table: string;
  request: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'in_progress' | 'resolved';
  timestamp: string;
  assignedTo: string;
}

interface MaintenanceTask {
  id: string;
  table: string;
  task: string;
  type: 'cleaning' | 'repair' | 'inspection' | 'replacement';
  priority: 'low' | 'medium' | 'high';
  status: 'scheduled' | 'in_progress' | 'completed';
  scheduledTime: string;
  estimatedDuration: number;
  assignedTo: string;
}

interface InventoryItem {
  id: string;
  name: string;
  category: 'cue_sticks' | 'balls' | 'chalk' | 'accessories' | 'cleaning';
  currentStock: number;
  minStock: number;
  maxStock: number;
  lastRestocked: string;
  status: 'in_stock' | 'low_stock' | 'out_of_stock';
}

interface Shift {
  id: string;
  attendant: string;
  startTime: string;
  endTime: string;
  status: 'active' | 'completed' | 'break';
  tablesManaged: number;
  customersServed: number;
  issuesResolved: number;
}

const EnhancedAttendantConsole: React.FC = () => {
  const { user } = useAuth();
  const { isMobile, isTablet, isDesktop } = useResponsive();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'overview' | 'tables' | 'customers' | 'maintenance' | 'inventory' | 'shifts' | 'analytics'>('overview');

  // Fetch attendant data
  const { data: attendantStats, isLoading: statsLoading } = useQuery({
    queryKey: ['attendantStats'],
    queryFn: () => apiService.getAttendantStats(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const { data: tables, isLoading: tablesLoading } = useQuery({
    queryKey: ['attendantTables'],
    queryFn: () => apiService.getAttendantTables(),
    staleTime: 1 * 60 * 1000, // 1 minute
  });

  const { data: customerServices, isLoading: servicesLoading } = useQuery({
    queryKey: ['customerServices'],
    queryFn: () => apiService.getCustomerServices(),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Fetch additional attendant data
  const { data: maintenanceTasks, isLoading: maintenanceLoading } = useQuery({
    queryKey: ['maintenanceTasks'],
    queryFn: () => apiService.get('/attendant/maintenance-tasks'),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  const { data: inventory, isLoading: inventoryLoading } = useQuery({
    queryKey: ['inventory'],
    queryFn: () => apiService.get('/attendant/inventory'),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const { data: shifts, isLoading: shiftsLoading } = useQuery({
    queryKey: ['shifts'],
    queryFn: () => apiService.get('/attendant/shifts'),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  // Use real data or fallback to empty arrays
  const tablesData = tables?.data || [];
  const customerServicesData = customerServices?.data || [];
  const maintenanceTasksData = maintenanceTasks?.data || [];
  const inventoryData = inventory?.data || [];
  const shiftsData = shifts?.data || [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
      case 'completed':
      case 'resolved':
      case 'in_stock':
        return 'text-green-400 bg-green-500/20';
      case 'occupied':
      case 'in_progress':
      case 'active':
        return 'text-blue-400 bg-blue-500/20';
      case 'maintenance':
      case 'scheduled':
      case 'low_stock':
        return 'text-yellow-400 bg-yellow-500/20';
      case 'reserved':
      case 'pending':
      case 'break':
        return 'text-orange-400 bg-orange-500/20';
      case 'broken':
      case 'out_of_stock':
        return 'text-red-400 bg-red-500/20';
      default:
        return 'text-gray-400 bg-gray-500/20';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
      case 'high':
        return 'text-red-400 bg-red-500/20';
      case 'medium':
        return 'text-yellow-400 bg-yellow-500/20';
      case 'low':
        return 'text-green-400 bg-green-500/20';
      default:
        return 'text-gray-400 bg-gray-500/20';
    }
  };

  const formatTime = (timeString: string | null) => {
    if (!timeString) return 'N/A';
    return new Date(timeString).toLocaleTimeString('en-NG', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  if (statsLoading || tablesLoading || servicesLoading || maintenanceLoading || inventoryLoading || shiftsLoading) {
    return (
      <PageTransition>
        <div className="min-h-screen bg-oneshot-bg flex items-center justify-center">
          <PremiumLoadingSpinner size="lg" />
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-oneshot-bg text-oneshot-text">
        <ResponsiveLayout 
          maxWidth={isMobile ? 'full' : isTablet ? 'lg' : 'xl'}
          padding={isMobile ? 'sm' : 'md'}
          spacing={isMobile ? 'sm' : 'md'}
        >
          {/* Enhanced Header */}
          <motion.div 
            className="mb-8"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 gradient-primary rounded-full flex items-center justify-center shadow-glow">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <div>
                  <ResponsiveText 
                    size={{ mobile: 'lg', tablet: 'xl', desktop: '2xl' }}
                    weight="bold"
                    className="font-heading text-gradient"
                  >
                    Attendant Console
                  </ResponsiveText>
                  <ResponsiveText 
                    size={{ mobile: 'xs', tablet: 'sm', desktop: 'base' }}
                    className="text-oneshot-text-muted font-body"
                  >
                    Welcome back, {user?.nickname || 'Attendant'}! Manage tables and serve customers.
                  </ResponsiveText>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button className="w-8 h-8 bg-oneshot-primary/20 rounded-full flex items-center justify-center hover:bg-oneshot-primary/30 transition-colors">
                  <Bell className="w-4 h-4 text-oneshot-primary" />
                </button>
                <button className="w-8 h-8 bg-oneshot-primary/20 rounded-full flex items-center justify-center hover:bg-oneshot-primary/30 transition-colors">
                  <UserGear className="w-4 h-4 text-oneshot-primary" />
                </button>
              </div>
            </div>
          </motion.div>

          {/* Quick Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mb-8"
          >
            <ResponsiveGrid 
              cols={{ mobile: 2, tablet: 4, desktop: 4 }}
              gap={isMobile ? 'sm' : 'md'}
            >
              {[
                { label: 'Active Tables', value: 4, icon: '🎱', color: 'text-blue-400' },
                { label: 'Customers Served', value: 24, icon: '👥', color: 'text-green-400' },
                { label: 'Pending Requests', value: 3, icon: '🔔', color: 'text-yellow-400' },
                { label: 'Maintenance Tasks', value: 2, icon: '🔧', color: 'text-orange-400' }
              ].map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: 0.2 + index * 0.1 }}
                >
                  <GlassCard className="p-4 hover-lift">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-2xl">{stat.icon}</span>
                    </div>
                    <div className={`text-2xl font-bold mb-1 ${stat.color}`}>
                      {stat.value}
                    </div>
                    <div className="text-xs text-oneshot-text-muted">
                      {stat.label}
                    </div>
                  </GlassCard>
                </motion.div>
              ))}
            </ResponsiveGrid>
          </motion.div>

          {/* Tab Navigation */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mb-6"
          >
            <div className="flex space-x-1 bg-oneshot-bg/50 p-1 rounded-lg overflow-x-auto">
              {[
                { id: 'overview', label: 'Overview', icon: ChartBar },
                { id: 'tables', label: 'Tables', icon: Clock },
                { id: 'customers', label: 'Customers', icon: Users },
                { id: 'maintenance', label: 'Maintenance', icon: Wrench },
                { id: 'inventory', label: 'Inventory', icon: Package },
                { id: 'shifts', label: 'Shifts', icon: Calendar },
                { id: 'analytics', label: 'Analytics', icon: ChartPie }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center space-x-2 py-2 px-3 rounded-md transition-all duration-200 whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'bg-oneshot-primary text-white shadow-glow'
                      : 'text-oneshot-text-muted hover:text-oneshot-text hover:bg-oneshot-bg/30'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  <span className="text-sm font-medium">{tab.label}</span>
                </button>
              ))}
            </div>
          </motion.div>

          {/* Tab Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {/* Real-time Table Status */}
                  <GlassCard className="p-6">
                    <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
                      <Clock className="w-5 h-5 text-oneshot-accent" />
                      <span>Real-time Table Status</span>
                    </h3>
                    <ResponsiveGrid 
                      cols={{ mobile: 2, tablet: 3, desktop: 3 }}
                      gap={isMobile ? 'sm' : 'md'}
                    >
                      {tablesData.slice(0, 3).map((table) => (
                        <div key={table.id} className="p-4 bg-oneshot-bg/30 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-bold">{table.name}</span>
                            <span className={`px-2 py-1 rounded-full text-xs font-bold ${getStatusColor(table.status)}`}>
                              {table.status.toUpperCase()}
                            </span>
                          </div>
                          <div className="text-sm text-oneshot-text-muted">
                            {table.currentUser ? `User: ${table.currentUser}` : 'Available'}
                          </div>
                          {table.timeRemaining && (
                            <div className="text-sm text-oneshot-accent">
                              Time: {table.timeRemaining}
                            </div>
                          )}
                        </div>
                      ))}
                    </ResponsiveGrid>
                  </GlassCard>

                  {/* Customer Service Requests */}
                  <GlassCard className="p-6">
                    <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
                      <Bell className="w-5 h-5 text-oneshot-accent" />
                      <span>Customer Service Requests</span>
                    </h3>
                    <div className="space-y-3">
                      {customerServicesData.slice(0, 2).map((service) => (
                        <div key={service.id} className="flex items-center justify-between p-3 bg-oneshot-bg/30 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <User className="w-5 h-5 text-oneshot-primary" />
                            <div>
                              <div className="font-medium">{service.customer}</div>
                              <div className="text-sm text-oneshot-text-muted">{service.request}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className={`px-2 py-1 rounded-full text-xs font-bold ${getPriorityColor(service.priority)}`}>
                              {service.priority.toUpperCase()}
                            </span>
                            <div className="text-xs text-oneshot-text-muted mt-1">
                              {formatTime(service.timestamp)}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </GlassCard>
                </div>
              )}

              {activeTab === 'tables' && (
                <GlassCard className="p-6">
                  <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
                    <Clock className="w-5 h-5 text-oneshot-accent" />
                    <span>Table Management</span>
                  </h3>
                  <ResponsiveGrid 
                    cols={{ mobile: 1, tablet: 2, desktop: 3 }}
                    gap={isMobile ? 'sm' : 'md'}
                  >
                    {tablesData.map((table) => (
                      <div key={table.id} className="p-4 bg-oneshot-bg/30 rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <span className="font-bold text-lg">{table.name}</span>
                          <span className={`px-2 py-1 rounded-full text-xs font-bold ${getStatusColor(table.status)}`}>
                            {table.status.toUpperCase()}
                          </span>
                        </div>
                        
                        <div className="space-y-2 mb-3">
                          <div className="flex justify-between text-sm">
                            <span className="text-oneshot-text-muted">Players:</span>
                            <span>{table.players}</span>
                          </div>
                          {table.currentUser && (
                            <div className="flex justify-between text-sm">
                              <span className="text-oneshot-text-muted">User:</span>
                              <span>{table.currentUser}</span>
                            </div>
                          )}
                          {table.timeRemaining && (
                            <div className="flex justify-between text-sm">
                              <span className="text-oneshot-text-muted">Time:</span>
                              <span className="text-oneshot-accent">{table.timeRemaining}</span>
                            </div>
                          )}
                          <div className="flex justify-between text-sm">
                            <span className="text-oneshot-text-muted">Equipment:</span>
                            <span className={table.equipmentStatus === 'good' ? 'text-green-400' : 'text-yellow-400'}>
                              {table.equipmentStatus.replace('_', ' ')}
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex space-x-2">
                          <AnimatedButton variant="secondary" size="sm">
                            <Eye className="w-4 h-4 mr-1" />
                            View
                          </AnimatedButton>
                          {table.status === 'available' && (
                            <AnimatedButton variant="primary" size="sm">
                              <UserPlus className="w-4 h-4 mr-1" />
                              Check-in
                            </AnimatedButton>
                          )}
                        </div>
                      </div>
                    ))}
                  </ResponsiveGrid>
                </GlassCard>
              )}

              {activeTab === 'customers' && (
                <GlassCard className="p-6">
                  <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
                    <Users className="w-5 h-5 text-oneshot-accent" />
                    <span>Customer Service</span>
                  </h3>
                  <div className="space-y-4">
                    {customerServicesData.map((service) => (
                      <div key={service.id} className="p-4 bg-oneshot-bg/30 rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <User className="w-6 h-6 text-oneshot-primary" />
                            <div>
                              <div className="font-bold">{service.customer}</div>
                              <div className="text-sm text-oneshot-text-muted">Table {service.table}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className={`px-2 py-1 rounded-full text-xs font-bold ${getPriorityColor(service.priority)}`}>
                              {service.priority.toUpperCase()}
                            </span>
                            <div className="text-xs text-oneshot-text-muted mt-1">
                              {formatTime(service.timestamp)}
                            </div>
                          </div>
                        </div>
                        
                        <div className="mb-3">
                          <div className="text-sm text-oneshot-text-muted mb-1">Request:</div>
                          <div className="font-medium">{service.request}</div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold ${getStatusColor(service.status)}`}>
                            {service.status.toUpperCase()}
                          </span>
                          <div className="flex space-x-2">
                            <AnimatedButton variant="secondary" size="sm">
                              <Eye className="w-4 h-4 mr-1" />
                              View
                            </AnimatedButton>
                            {service.status === 'pending' && (
                              <AnimatedButton variant="primary" size="sm">
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Resolve
                              </AnimatedButton>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              )}

              {activeTab === 'maintenance' && (
                <GlassCard className="p-6">
                  <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
                    <Wrench className="w-5 h-5 text-oneshot-accent" />
                    <span>Maintenance Tasks</span>
                  </h3>
                  <div className="space-y-4">
                    {maintenanceTasksData.map((task) => (
                      <div key={task.id} className="p-4 bg-oneshot-bg/30 rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <Wrench className="w-6 h-6 text-oneshot-primary" />
                            <div>
                              <div className="font-bold">{task.table}</div>
                              <div className="text-sm text-oneshot-text-muted">{task.task}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className={`px-2 py-1 rounded-full text-xs font-bold ${getPriorityColor(task.priority)}`}>
                              {task.priority.toUpperCase()}
                            </span>
                            <div className="text-xs text-oneshot-text-muted mt-1">
                              {formatTime(task.scheduledTime)}
                            </div>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 mb-3">
                          <div>
                            <div className="text-sm text-oneshot-text-muted">Type</div>
                            <div className="font-medium capitalize">{task.type}</div>
                          </div>
                          <div>
                            <div className="text-sm text-oneshot-text-muted">Duration</div>
                            <div className="font-medium">{task.estimatedDuration} min</div>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold ${getStatusColor(task.status)}`}>
                            {task.status.toUpperCase()}
                          </span>
                          <div className="flex space-x-2">
                            <AnimatedButton variant="secondary" size="sm">
                              <Eye className="w-4 h-4 mr-1" />
                              View
                            </AnimatedButton>
                            {task.status === 'scheduled' && (
                              <AnimatedButton variant="primary" size="sm">
                                <Play className="w-4 h-4 mr-1" />
                                Start
                              </AnimatedButton>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              )}

              {activeTab === 'inventory' && (
                <GlassCard className="p-6">
                  <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
                    <Package className="w-5 h-5 text-oneshot-accent" />
                    <span>Inventory Management</span>
                  </h3>
                  <div className="space-y-4">
                    {inventoryData.map((item) => (
                      <div key={item.id} className="p-4 bg-oneshot-bg/30 rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <Package className="w-6 h-6 text-oneshot-primary" />
                            <div>
                              <div className="font-bold">{item.name}</div>
                              <div className="text-sm text-oneshot-text-muted capitalize">{item.category.replace('_', ' ')}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className={`px-2 py-1 rounded-full text-xs font-bold ${getStatusColor(item.status)}`}>
                              {item.status.toUpperCase()}
                            </span>
                            <div className="text-xs text-oneshot-text-muted mt-1">
                              Last restocked: {new Date(item.lastRestocked).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-4 mb-3">
                          <div className="text-center">
                            <div className="text-lg font-bold text-blue-400">{item.currentStock}</div>
                            <div className="text-xs text-oneshot-text-muted">Current</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-yellow-400">{item.minStock}</div>
                            <div className="text-xs text-oneshot-text-muted">Min</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-green-400">{item.maxStock}</div>
                            <div className="text-xs text-oneshot-text-muted">Max</div>
                          </div>
                        </div>
                        
                        <div className="w-full bg-oneshot-bg/50 rounded-full h-2 mb-3">
                          <div 
                            className="bg-gradient-to-r from-oneshot-primary to-oneshot-accent h-2 rounded-full transition-all duration-300"
                            style={{ width: `${(item.currentStock / item.maxStock) * 100}%` }}
                          />
                        </div>
                        
                        <div className="flex space-x-2">
                          <AnimatedButton variant="secondary" size="sm">
                            <Eye className="w-4 h-4 mr-1" />
                            View
                          </AnimatedButton>
                          {item.status === 'low_stock' && (
                            <AnimatedButton variant="primary" size="sm">
                              <Plus className="w-4 h-4 mr-1" />
                              Restock
                            </AnimatedButton>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              )}

              {activeTab === 'shifts' && (
                <GlassCard className="p-6">
                  <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
                    <Calendar className="w-5 h-5 text-oneshot-accent" />
                    <span>Shift Management</span>
                  </h3>
                  <div className="space-y-4">
                    {shiftsData.map((shift) => (
                      <div key={shift.id} className="p-4 bg-oneshot-bg/30 rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <Calendar className="w-6 h-6 text-oneshot-primary" />
                            <div>
                              <div className="font-bold">{shift.attendant}</div>
                              <div className="text-sm text-oneshot-text-muted">
                                {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
                              </div>
                            </div>
                          </div>
                          <span className={`px-2 py-1 rounded-full text-xs font-bold ${getStatusColor(shift.status)}`}>
                            {shift.status.toUpperCase()}
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-4">
                          <div className="text-center">
                            <div className="text-lg font-bold text-blue-400">{shift.tablesManaged}</div>
                            <div className="text-xs text-oneshot-text-muted">Tables</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-green-400">{shift.customersServed}</div>
                            <div className="text-xs text-oneshot-text-muted">Customers</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-purple-400">{shift.issuesResolved}</div>
                            <div className="text-xs text-oneshot-text-muted">Issues</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              )}

              {activeTab === 'analytics' && (
                <GlassCard className="p-6">
                  <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
                    <ChartPie className="w-5 h-5 text-oneshot-accent" />
                    <span>Performance Analytics</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h4 className="font-bold text-oneshot-accent">Today's Performance</h4>
                      {[
                        { label: 'Tables Managed', value: '6', color: 'text-blue-400' },
                        { label: 'Customers Served', value: '24', color: 'text-green-400' },
                        { label: 'Issues Resolved', value: '8', color: 'text-purple-400' },
                        { label: 'Average Response Time', value: '3.2 min', color: 'text-yellow-400' }
                      ].map((metric, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-oneshot-bg/30 rounded-lg">
                          <span className="font-medium">{metric.label}</span>
                          <span className={`font-bold ${metric.color}`}>{metric.value}</span>
                        </div>
                      ))}
                    </div>
                    
                    <div className="space-y-4">
                      <h4 className="font-bold text-oneshot-accent">Weekly Trends</h4>
                      {[
                        { day: 'Monday', customers: 18, issues: 5 },
                        { day: 'Tuesday', customers: 22, issues: 7 },
                        { day: 'Wednesday', customers: 25, issues: 6 },
                        { day: 'Thursday', customers: 28, issues: 9 }
                      ].map((trend, index) => (
                        <div key={index} className="p-3 bg-oneshot-bg/30 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium">{trend.day}</span>
                            <span className="font-bold text-green-400">{trend.customers} customers</span>
                          </div>
                          <div className="text-sm text-oneshot-text-muted">{trend.issues} issues resolved</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </GlassCard>
              )}
            </motion.div>
          </AnimatePresence>
        </ResponsiveLayout>
      </div>
    </PageTransition>
  );
};

export default EnhancedAttendantConsole;
