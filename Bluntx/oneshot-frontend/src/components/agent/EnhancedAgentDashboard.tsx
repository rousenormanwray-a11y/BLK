import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Buildings, Users, Calendar, Clock, MapPin, Target, 
  TrendUp, TrendDown, Fire, Crown, Lightning, 
  Eye, Heart, Share, Bell, Gear, Plus, Minus,
  ArrowRight, ArrowUp, ArrowDown, CheckCircle, XCircle,
  GameController, ChartBar, ChartLine, ChartPie, Money,
  CreditCard, Receipt, ShoppingBag, Gift, Megaphone,
  User, UserPlus, UserMinus, UserCircle, UserGear,
  Phone, Envelope, Link, ArrowSquareOut, Copy, PencilSimple,
  Trash, FloppyDisk, Upload, FileText, Image, VideoCamera,
  MusicNote, Coffee, Car, WifiHigh, BatteryHigh, ForkKnife,
  Shield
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

interface Venue {
  id: string;
  name: string;
  location: string;
  totalTables: number;
  activeTables: number;
  revenue: number;
  commission: number;
  status: 'active' | 'inactive' | 'maintenance';
  rating: number;
  bookings: number;
}

interface Commission {
  id: string;
  venue: string;
  amount: number;
  percentage: number;
  period: string;
  status: 'pending' | 'paid' | 'disputed';
  date: string;
}

interface CustomerAnalytic {
  id: string;
  name: string;
  email: string;
  totalBookings: number;
  totalSpent: number;
  lastVisit: string;
  loyaltyTier: 'bronze' | 'silver' | 'gold' | 'platinum';
  satisfaction: number;
}

interface BookingOptimization {
  id: string;
  venue: string;
  table: string;
  timeSlot: string;
  demand: 'low' | 'medium' | 'high';
  price: number;
  suggestedPrice: number;
  occupancy: number;
}

interface RevenueForecast {
  period: string;
  actual: number;
  forecast: number;
  confidence: number;
  trend: 'up' | 'down' | 'stable';
}

interface PerformanceMetric {
  label: string;
  value: number;
  change: number;
  trend: 'up' | 'down' | 'stable';
  icon: string;
  color: string;
}

const EnhancedAgentDashboard: React.FC = () => {
  const { user } = useAuth();
  const { isMobile, isTablet, isDesktop } = useResponsive();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'overview' | 'venues' | 'commissions' | 'customers' | 'optimization' | 'forecasting' | 'performance'>('overview');

  // Fetch agent data
  const { data: agentStats, isLoading: statsLoading } = useQuery({
    queryKey: ['agentStats'],
    queryFn: () => apiService.getAgentStats(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const { data: venues, isLoading: venuesLoading } = useQuery({
    queryKey: ['agentVenues'],
    queryFn: () => apiService.getAgentVenues(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  const { data: commissions, isLoading: commissionsLoading } = useQuery({
    queryKey: ['agentCommissions'],
    queryFn: () => apiService.getAgentCommissions(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const { data: customerAnalytics, isLoading: customersLoading } = useQuery({
    queryKey: ['customerAnalytics'],
    queryFn: () => apiService.getCustomerAnalytics(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  // Fetch additional agent data
  const { data: venuesData, isLoading: venuesDataLoading } = useQuery({
    queryKey: ['agentVenues'],
    queryFn: () => apiService.getAgentVenues(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const { data: commissionsData, isLoading: commissionsDataLoading } = useQuery({
    queryKey: ['agentCommissions'],
    queryFn: () => apiService.getAgentCommissions(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  const { data: customerAnalyticsData, isLoading: customerAnalyticsLoading } = useQuery({
    queryKey: ['customerAnalytics'],
    queryFn: () => apiService.getCustomerAnalytics(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const { data: bookingOptimizationData, isLoading: bookingOptimizationLoading } = useQuery({
    queryKey: ['bookingOptimization'],
    queryFn: () => apiService.get('/agent/booking-optimization'),
    staleTime: 15 * 60 * 1000, // 15 minutes
  });

  const { data: revenueForecastData, isLoading: revenueForecastLoading } = useQuery({
    queryKey: ['revenueForecast'],
    queryFn: () => apiService.get('/agent/revenue-forecast'),
    staleTime: 30 * 60 * 1000, // 30 minutes
  });

  // Use real data or fallback to empty arrays
  const venuesList = venuesData?.data || [];
  const commissionsList = commissionsData?.data || [];
  const customerAnalyticsList = customerAnalyticsData?.data || [];
  const bookingOptimization = bookingOptimizationData?.data || [];
  const revenueForecast = revenueForecastData?.data || [];

  // Performance metrics derived from real data
  const performanceMetrics: PerformanceMetric[] = [
    {
      label: 'Total Revenue',
      value: agentStats?.totalRevenue || 0,
      change: agentStats?.revenueGrowth || 0,
      trend: (agentStats?.revenueGrowth || 0) > 0 ? 'up' : 'down',
      icon: '💰',
      color: 'text-green-400'
    },
    {
      label: 'Commission Earned',
      value: agentStats?.commissionEarned || 0,
      change: agentStats?.commissionGrowth || 0,
      trend: (agentStats?.commissionGrowth || 0) > 0 ? 'up' : 'down',
      icon: '💎',
      color: 'text-purple-400'
    },
    {
      label: 'Active Venues',
      value: agentStats?.activeVenues || 0,
      change: 0,
      trend: 'stable',
      icon: '🏢',
      color: 'text-blue-400'
    },
    {
      label: 'Customer Satisfaction',
      value: agentStats?.customerSatisfaction || 0,
      change: agentStats?.satisfactionGrowth || 0,
      trend: (agentStats?.satisfactionGrowth || 0) > 0 ? 'up' : 'down',
      icon: '⭐',
      color: 'text-yellow-400'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
      case 'paid':
      case 'completed':
        return 'text-green-400 bg-green-500/20';
      case 'pending':
        return 'text-yellow-400 bg-yellow-500/20';
      case 'inactive':
      case 'maintenance':
      case 'disputed':
        return 'text-red-400 bg-red-500/20';
      default:
        return 'text-gray-400 bg-gray-500/20';
    }
  };

  const getLoyaltyTierColor = (tier: string) => {
    switch (tier) {
      case 'platinum': return 'text-purple-400 bg-purple-500/20';
      case 'gold': return 'text-yellow-400 bg-yellow-500/20';
      case 'silver': return 'text-gray-400 bg-gray-500/20';
      case 'bronze': return 'text-orange-400 bg-orange-500/20';
      default: return 'text-gray-400 bg-gray-500/20';
    }
  };

  const getDemandColor = (demand: string) => {
    switch (demand) {
      case 'high': return 'text-red-400 bg-red-500/20';
      case 'medium': return 'text-yellow-400 bg-yellow-500/20';
      case 'low': return 'text-green-400 bg-green-500/20';
      default: return 'text-gray-400 bg-gray-500/20';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendUp className="w-4 h-4 text-green-400" />;
      case 'down': return <TrendDown className="w-4 h-4 text-red-400" />;
      default: return <div className="w-4 h-4" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  };

  if (statsLoading || venuesLoading || venuesDataLoading || commissionsLoading || commissionsDataLoading || customersLoading || customerAnalyticsLoading || bookingOptimizationLoading || revenueForecastLoading) {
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
                  <Buildings className="w-6 h-6 text-white" />
                </div>
                <div>
                  <ResponsiveText 
                    size={{ mobile: 'lg', tablet: 'xl', desktop: '2xl' }}
                    weight="bold"
                    className="font-heading text-gradient"
                  >
                    Agent Dashboard
                  </ResponsiveText>
                  <ResponsiveText 
                    size={{ mobile: 'xs', tablet: 'sm', desktop: 'base' }}
                    className="text-oneshot-text-muted font-body"
                  >
                    Welcome back, {user?.nickname || 'Agent'}! Manage your venues and maximize revenue.
                  </ResponsiveText>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button className="w-8 h-8 bg-oneshot-primary/20 rounded-full flex items-center justify-center hover:bg-oneshot-primary/30 transition-colors">
                  <Bell className="w-4 h-4 text-oneshot-primary" />
                </button>
                <button className="w-8 h-8 bg-oneshot-primary/20 rounded-full flex items-center justify-center hover:bg-oneshot-primary/30 transition-colors">
                  <Gear className="w-4 h-4 text-oneshot-primary" />
                </button>
              </div>
            </div>
          </motion.div>

          {/* Performance Metrics */}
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
              {performanceMetrics.map((metric, index) => (
                <motion.div
                  key={metric.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: 0.2 + index * 0.1 }}
                >
                  <GlassCard className="p-4 hover-lift">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-2xl">{metric.icon}</span>
                      {getTrendIcon(metric.trend)}
                    </div>
                    <div className={`text-2xl font-bold mb-1 ${metric.color}`}>
                      {metric.label === 'Customer Satisfaction' ? metric.value.toFixed(1) : 
                       metric.label.includes('Revenue') || metric.label.includes('Commission') ? 
                       formatCurrency(metric.value) : metric.value.toLocaleString()}
                    </div>
                    <div className="text-xs text-oneshot-text-muted mb-1">
                      {metric.label}
                    </div>
                    <div className={`text-xs flex items-center space-x-1 ${
                      metric.trend === 'up' ? 'text-green-400' : 
                      metric.trend === 'down' ? 'text-red-400' : 'text-gray-400'
                    }`}>
                      {metric.trend === 'up' ? <ArrowUp className="w-3 h-3" /> : 
                       metric.trend === 'down' ? <ArrowDown className="w-3 h-3" /> : null}
                      <span>{Math.abs(metric.change)}%</span>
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
                { id: 'venues', label: 'Venues', icon: Buildings },
                { id: 'commissions', label: 'Commissions', icon: Money },
                { id: 'customers', label: 'Customers', icon: Users },
                { id: 'optimization', label: 'Optimization', icon: Target },
                { id: 'forecasting', label: 'Forecasting', icon: ChartLine },
                { id: 'performance', label: 'Performance', icon: ChartPie }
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
                  {/* Quick Actions */}
                  <GlassCard className="p-6">
                    <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
                      <Lightning className="w-5 h-5 text-oneshot-accent" />
                      <span>Quick Actions</span>
                    </h3>
                    <ResponsiveGrid 
                      cols={{ mobile: 2, tablet: 4, desktop: 4 }}
                      gap={isMobile ? 'sm' : 'md'}
                    >
                      {[
                        { title: 'Add Venue', icon: '🏢', color: 'from-blue-500 to-purple-600' },
                        { title: 'Process Payment', icon: '💳', color: 'from-green-500 to-teal-600' },
                        { title: 'View Reports', icon: '📊', color: 'from-yellow-500 to-orange-600' },
                        { title: 'Customer Support', icon: '🎧', color: 'from-pink-500 to-rose-600' }
                      ].map((action, index) => (
                        <motion.div
                          key={action.title}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.3, delay: 0.3 + index * 0.1 }}
                        >
                          <GlassCard className="p-4 hover-lift cursor-pointer group">
                            <div className={`w-12 h-12 bg-gradient-to-br ${action.color} rounded-xl flex items-center justify-center mx-auto mb-3 shadow-glow group-hover:shadow-glow-accent transition-all duration-300`}>
                              <span className="text-2xl">{action.icon}</span>
                            </div>
                            <div className="text-center">
                              <div className="font-bold text-sm">{action.title}</div>
                            </div>
                          </GlassCard>
                        </motion.div>
                      ))}
                    </ResponsiveGrid>
                  </GlassCard>

                  {/* Top Venues */}
                  <GlassCard className="p-6">
                  <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
                    <Buildings className="w-5 h-5 text-oneshot-accent" />
                    <span>Top Performing Venues</span>
                  </h3>
                    <div className="space-y-3">
                      {venuesList.slice(0, 3).map((venue) => (
                        <div key={venue.id} className="flex items-center space-x-3 p-3 bg-oneshot-bg/30 rounded-lg">
                          <div className="w-10 h-10 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                            <Buildings className="w-5 h-5 text-oneshot-primary" />
                          </div>
                          <div className="flex-1">
                            <div className="font-medium">{venue.name}</div>
                            <div className="text-sm text-oneshot-text-muted">{venue.location}</div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-green-400">{formatCurrency(venue.revenue)}</div>
                            <div className="text-xs text-oneshot-text-muted">{venue.bookings} bookings</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </GlassCard>
                </div>
              )}

              {activeTab === 'venues' && (
                <GlassCard className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold flex items-center space-x-2">
                      <Buildings className="w-5 h-5 text-oneshot-accent" />
                      <span>Venue Management</span>
                    </h3>
                    <AnimatedButton variant="primary" size="sm">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Venue
                    </AnimatedButton>
                  </div>
                  <div className="space-y-4">
                    {venuesList.map((venue) => (
                      <div key={venue.id} className="p-4 bg-oneshot-bg/30 rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <div className="w-12 h-12 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                              <Buildings className="w-6 h-6 text-oneshot-primary" />
                            </div>
                            <div>
                              <div className="font-bold">{venue.name}</div>
                              <div className="text-sm text-oneshot-text-muted flex items-center space-x-1">
                                <MapPin className="w-4 h-4" />
                                <span>{venue.location}</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-green-400">{formatCurrency(venue.revenue)}</div>
                            <div className="text-sm text-oneshot-text-muted">Revenue</div>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                          <div className="text-center">
                            <div className="text-lg font-bold text-blue-400">{venue.activeTables}/{venue.totalTables}</div>
                            <div className="text-xs text-oneshot-text-muted">Tables</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-purple-400">{formatCurrency(venue.commission)}</div>
                            <div className="text-xs text-oneshot-text-muted">Commission</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-yellow-400">{venue.rating}/5</div>
                            <div className="text-xs text-oneshot-text-muted">Rating</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-green-400">{venue.bookings}</div>
                            <div className="text-xs text-oneshot-text-muted">Bookings</div>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold ${getStatusColor(venue.status)}`}>
                            {venue.status.toUpperCase()}
                          </span>
                          <div className="flex space-x-2">
                            <AnimatedButton variant="secondary" size="sm">
                              <Eye className="w-4 h-4 mr-1" />
                              View
                            </AnimatedButton>
                            <AnimatedButton variant="primary" size="sm">
                              <PencilSimple className="w-4 h-4 mr-1" />
                              Edit
                            </AnimatedButton>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              )}

              {activeTab === 'commissions' && (
                <GlassCard className="p-6">
                  <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
                    <Money className="w-5 h-5 text-oneshot-accent" />
                    <span>Commission Tracking</span>
                  </h3>
                  <div className="space-y-4">
                    {commissions.map((commission) => (
                      <div key={commission.id} className="p-4 bg-oneshot-bg/30 rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-purple-500/20 rounded-full flex items-center justify-center">
                              <Money className="w-5 h-5 text-purple-400" />
                            </div>
                            <div>
                              <div className="font-bold">{commission.venue}</div>
                              <div className="text-sm text-oneshot-text-muted">{commission.period}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-purple-400">{formatCurrency(commission.amount)}</div>
                            <div className="text-sm text-oneshot-text-muted">{commission.percentage}%</div>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold ${getStatusColor(commission.status)}`}>
                            {commission.status.toUpperCase()}
                          </span>
                          <div className="text-xs text-oneshot-text-muted">{commission.date}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              )}

              {activeTab === 'customers' && (
                <GlassCard className="p-6">
                  <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
                    <Users className="w-5 h-5 text-oneshot-accent" />
                    <span>Customer Analytics</span>
                  </h3>
                  <div className="space-y-4">
                    {customerAnalyticsList.map((customer) => (
                      <div key={customer.id} className="p-4 bg-oneshot-bg/30 rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                              <User className="w-5 h-5 text-oneshot-primary" />
                            </div>
                            <div>
                              <div className="font-bold">{customer.name}</div>
                              <div className="text-sm text-oneshot-text-muted">{customer.email}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-green-400">{formatCurrency(customer.totalSpent)}</div>
                            <div className="text-sm text-oneshot-text-muted">Total Spent</div>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-3">
                          <div className="text-center">
                            <div className="text-lg font-bold text-blue-400">{customer.totalBookings}</div>
                            <div className="text-xs text-oneshot-text-muted">Bookings</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-yellow-400">{customer.satisfaction}/5</div>
                            <div className="text-xs text-oneshot-text-muted">Satisfaction</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-oneshot-text-muted">{customer.lastVisit}</div>
                            <div className="text-xs text-oneshot-text-muted">Last Visit</div>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold ${getLoyaltyTierColor(customer.loyaltyTier)}`}>
                            {customer.loyaltyTier.toUpperCase()}
                          </span>
                          <AnimatedButton variant="secondary" size="sm">
                            <Eye className="w-4 h-4 mr-1" />
                            View Profile
                          </AnimatedButton>
                        </div>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              )}

              {activeTab === 'optimization' && (
                <GlassCard className="p-6">
                  <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
                    <Target className="w-5 h-5 text-oneshot-accent" />
                    <span>Booking Optimization</span>
                  </h3>
                  <div className="space-y-4">
                    {bookingOptimization.map((optimization) => (
                      <div key={optimization.id} className="p-4 bg-oneshot-bg/30 rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                              <Target className="w-5 h-5 text-oneshot-primary" />
                            </div>
                            <div>
                              <div className="font-bold">{optimization.venue}</div>
                              <div className="text-sm text-oneshot-text-muted">{optimization.table} - {optimization.timeSlot}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-green-400">{formatCurrency(optimization.suggestedPrice)}</div>
                            <div className="text-sm text-oneshot-text-muted">Suggested Price</div>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-3">
                          <div className="text-center">
                            <div className="text-lg font-bold text-blue-400">{optimization.occupancy}%</div>
                            <div className="text-xs text-oneshot-text-muted">Occupancy</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-oneshot-accent">{formatCurrency(optimization.price)}</div>
                            <div className="text-xs text-oneshot-text-muted">Current Price</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-green-400">
                              {optimization.suggestedPrice > optimization.price ? '+' : ''}
                              {formatCurrency(optimization.suggestedPrice - optimization.price)}
                            </div>
                            <div className="text-xs text-oneshot-text-muted">Price Change</div>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold ${getDemandColor(optimization.demand)}`}>
                            {optimization.demand.toUpperCase()} DEMAND
                          </span>
                          <AnimatedButton variant="primary" size="sm">
                            <PencilSimple className="w-4 h-4 mr-1" />
                            Update Price
                          </AnimatedButton>
                        </div>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              )}

              {activeTab === 'forecasting' && (
                <GlassCard className="p-6">
                  <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
                    <ChartLine className="w-5 h-5 text-oneshot-accent" />
                    <span>Revenue Forecasting</span>
                  </h3>
                  <div className="space-y-4">
                    {revenueForecast.map((forecast, index) => (
                      <div key={index} className="p-4 bg-oneshot-bg/30 rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <div className="font-bold">{forecast.period}</div>
                          <div className="flex items-center space-x-2">
                            {getTrendIcon(forecast.trend)}
                            <span className="text-sm text-oneshot-text-muted">{forecast.confidence}% confidence</span>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <div className="text-sm text-oneshot-text-muted mb-1">Actual</div>
                            <div className="font-bold text-green-400">{formatCurrency(forecast.actual)}</div>
                          </div>
                          <div>
                            <div className="text-sm text-oneshot-text-muted mb-1">Forecast</div>
                            <div className="font-bold text-blue-400">{formatCurrency(forecast.forecast)}</div>
                          </div>
                        </div>
                        
                        <div className="mt-3">
                          <div className="w-full bg-oneshot-bg/50 rounded-full h-2">
                            <div 
                              className="bg-gradient-to-r from-oneshot-primary to-oneshot-accent h-2 rounded-full transition-all duration-300"
                              style={{ width: `${forecast.confidence}%` }}
                            />
                          </div>
                          <div className="text-xs text-oneshot-text-muted mt-1">
                            Forecast Accuracy: {forecast.confidence}%
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              )}

              {activeTab === 'performance' && (
                <GlassCard className="p-6">
                  <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
                    <ChartPie className="w-5 h-5 text-oneshot-accent" />
                    <span>Performance Analytics</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h4 className="font-bold text-oneshot-accent">Key Performance Indicators</h4>
                      {[
                        { label: 'Revenue Growth', value: '12.5%', color: 'text-green-400' },
                        { label: 'Customer Retention', value: '87%', color: 'text-blue-400' },
                        { label: 'Average Booking Value', value: '₦8,500', color: 'text-purple-400' },
                        { label: 'Table Utilization', value: '78%', color: 'text-yellow-400' }
                      ].map((kpi, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-oneshot-bg/30 rounded-lg">
                          <span className="font-medium">{kpi.label}</span>
                          <span className={`font-bold ${kpi.color}`}>{kpi.value}</span>
                        </div>
                      ))}
                    </div>
                    
                    <div className="space-y-4">
                      <h4 className="font-bold text-oneshot-accent">Monthly Trends</h4>
                      {[
                        { month: 'January', revenue: 1200000, bookings: 156 },
                        { month: 'February', revenue: 1350000, bookings: 178 },
                        { month: 'March', revenue: 1280000, bookings: 162 },
                        { month: 'April', revenue: 1420000, bookings: 189 }
                      ].map((trend, index) => (
                        <div key={index} className="p-3 bg-oneshot-bg/30 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium">{trend.month}</span>
                            <span className="font-bold text-green-400">{formatCurrency(trend.revenue)}</span>
                          </div>
                          <div className="text-sm text-oneshot-text-muted">{trend.bookings} bookings</div>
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

export default EnhancedAgentDashboard;
