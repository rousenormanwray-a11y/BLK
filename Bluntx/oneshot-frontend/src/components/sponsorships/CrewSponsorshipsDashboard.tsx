import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, 
  Building, 
  Trophy, 
  Star, 
  Eye, 
  Heart, 
  Share, 
  MessageCircle,
  Plus, 
  ArrowsClockwise, 
  Filter, 
  Search, 
  Pencil, 
  Trash, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Calendar, 
  Coins, 
  TrendUp, 
  TrendDown,
  Target, 
  Award, 
  Handshake, 
  Megaphone, 
  Camera, 
  Play, 
  Image, 
  Link, 
  MapPin, 
  Phone, 
  Envelope, 
  Globe, 
  Instagram, 
  Twitter, 
  Youtube, 
  Tiktok,
  Crown, 
  Shield, 
  Verified, 
  Warning, 
  Info, 
  Question, 
  ArrowRight, 
  ArrowLeft, 
  Download, 
  Upload, 
  Gear, 
  ChartBar, 
  ChartPie, 
  LineChart
} from 'phosphor-react';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumTypography,
  PremiumLoadingSpinner,
  PremiumBadge,
  PremiumModal,
  PremiumProgressBar
} from '../ui';
import { 
  crewSponsorshipsService, 
  CrewSponsorship, 
  Crew, 
  Brand,
  SponsorshipStats 
} from '../../services/crewSponsorshipsService';

interface CrewSponsorshipsDashboardProps {
  className?: string;
}

const CrewSponsorshipsDashboard: React.FC<CrewSponsorshipsDashboardProps> = ({
  className = ''
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'sponsorships' | 'crews' | 'brands' | 'create'>('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Data states
  const [sponsorships, setSponsorships] = useState<CrewSponsorship[]>([]);
  const [crews, setCrews] = useState<Crew[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [stats, setStats] = useState<SponsorshipStats | null>(null);
  
  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedSponsorship, setSelectedSponsorship] = useState<CrewSponsorship | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Create states
  const [createData, setCreateData] = useState({
    crewId: '',
    brandId: '',
    title: '',
    description: '',
    category: 'gaming',
    type: 'banner',
    budget: 0,
    duration: 30,
    startDate: '',
    requirements: [] as string[],
    deliverables: [] as string[]
  });
  const [newRequirement, setNewRequirement] = useState('');
  const [newDeliverable, setNewDeliverable] = useState('');

  // Load data
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    setError('');

    try {
      const [sponsorshipsData, crewsData, brandsData, statsData] = await Promise.all([
        crewSponsorshipsService.getCrewSponsorships({ limit: 20 }),
        crewSponsorshipsService.getCrews({ limit: 20 }),
        crewSponsorshipsService.getBrands({ limit: 20 }),
        crewSponsorshipsService.getSponsorshipStats()
      ]);

      setSponsorships(sponsorshipsData.sponsorships);
      setCrews(crewsData.crews);
      setBrands(brandsData.brands);
      setStats(statsData);
    } catch (error) {
      console.error('Dashboard data load error:', error);
      setError('Failed to load sponsorships data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateSponsorship = async () => {
    setIsProcessing(true);
    setError('');

    try {
      const result = await crewSponsorshipsService.createSponsorshipProposal(createData);

      if (result.success) {
        alert('Sponsorship proposal created successfully!');
        setShowCreateModal(false);
        setCreateData({
          crewId: '',
          brandId: '',
          title: '',
          description: '',
          category: 'gaming',
          type: 'banner',
          budget: 0,
          duration: 30,
          startDate: '',
          requirements: [],
          deliverables: []
        });
        await loadDashboardData(); // Refresh data
      } else {
        setError(result.message || 'Failed to create sponsorship proposal');
      }
    } catch (error) {
      console.error('Sponsorship creation error:', error);
      setError('Failed to create sponsorship proposal');
    } finally {
      setIsProcessing(false);
    }
  };

  const addRequirement = () => {
    if (newRequirement.trim()) {
      setCreateData(prev => ({
        ...prev,
        requirements: [...prev.requirements, newRequirement.trim()]
      }));
      setNewRequirement('');
    }
  };

  const removeRequirement = (requirementToRemove: string) => {
    setCreateData(prev => ({
      ...prev,
      requirements: prev.requirements.filter(req => req !== requirementToRemove)
    }));
  };

  const addDeliverable = () => {
    if (newDeliverable.trim()) {
      setCreateData(prev => ({
        ...prev,
        deliverables: [...prev.deliverables, newDeliverable.trim()]
      }));
      setNewDeliverable('');
    }
  };

  const removeDeliverable = (deliverableToRemove: string) => {
    setCreateData(prev => ({
      ...prev,
      deliverables: prev.deliverables.filter(del => del !== deliverableToRemove)
    }));
  };

  const renderOverviewTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">Crew Sponsorships Overview</PremiumTypography>

      {/* Stats Overview */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Total Sponsorships</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-primary">
                  {stats.totalSponsorships}
                </PremiumTypography>
              </div>
              <Handshake size={32} className="text-oneshot-primary" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Total Budget</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-success">
                  {crewSponsorshipsService.formatCurrency(stats.totalBudget)}
                </PremiumTypography>
              </div>
              <Coins size={32} className="text-oneshot-success" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Crew Earnings</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-warning">
                  {crewSponsorshipsService.formatCurrency(stats.totalCrewEarnings)}
                </PremiumTypography>
              </div>
              <Users size={32} className="text-oneshot-warning" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Platform Earnings</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-info">
                  {crewSponsorshipsService.formatCurrency(stats.totalPlatformEarnings)}
                </PremiumTypography>
              </div>
              <Building size={32} className="text-oneshot-info" />
            </div>
          </GlassCard>
        </div>
      )}

      {/* Revenue Split Info */}
      <GlassCard className="p-6">
        <PremiumTypography variant="h4" className="mb-4">Revenue Split</PremiumTypography>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="text-center">
            <div className="w-20 h-20 mx-auto mb-4 bg-oneshot-warning/20 rounded-full flex items-center justify-center">
              <Users size={40} className="text-oneshot-warning" />
            </div>
            <PremiumTypography variant="h3" className="text-oneshot-warning">
              70%
            </PremiumTypography>
            <PremiumTypography variant="body" color="muted">
              Crew Share
            </PremiumTypography>
          </div>
          
          <div className="text-center">
            <div className="w-20 h-20 mx-auto mb-4 bg-oneshot-info/20 rounded-full flex items-center justify-center">
              <Building size={40} className="text-oneshot-info" />
            </div>
            <PremiumTypography variant="h3" className="text-oneshot-info">
              30%
            </PremiumTypography>
            <PremiumTypography variant="body" color="muted">
              Platform Share
            </PremiumTypography>
          </div>
        </div>
      </GlassCard>

      {/* Top Categories */}
      {stats && stats.topCategories.length > 0 && (
        <GlassCard className="p-6">
          <PremiumTypography variant="h4" className="mb-4">Top Categories</PremiumTypography>
          <div className="space-y-3">
            {stats.topCategories.slice(0, 5).map((category, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                    <span className="text-sm font-bold text-oneshot-primary">{index + 1}</span>
                  </div>
                  <PremiumTypography variant="body">
                    {crewSponsorshipsService.getCategoryDisplay(category.category)}
                  </PremiumTypography>
                </div>
                <div className="text-right">
                  <PremiumTypography variant="body" className="font-medium">
                    {crewSponsorshipsService.formatCurrency(category.totalBudget)}
                  </PremiumTypography>
                  <PremiumTypography variant="caption" color="muted">
                    {category.count} sponsorships
                  </PremiumTypography>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {/* Quick Actions */}
      <GlassCard className="p-6">
        <PremiumTypography variant="h4" className="mb-4">Quick Actions</PremiumTypography>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatedButton
            onClick={() => setActiveTab('create')}
            className="w-full"
          >
            <Plus size={20} className="mr-2" />
            Create Sponsorship
          </AnimatedButton>
          
          <AnimatedButton
            onClick={() => setActiveTab('sponsorships')}
            variant="outline"
            className="w-full"
          >
            <Handshake size={20} className="mr-2" />
            View Sponsorships
          </AnimatedButton>
        </div>
      </GlassCard>
    </div>
  );

  const renderSponsorshipsTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">Crew Sponsorships</PremiumTypography>
        <div className="flex items-center space-x-3">
          <PremiumBadge variant="info">
            {sponsorships.length} Sponsorships
          </PremiumBadge>
          <AnimatedButton onClick={loadDashboardData} variant="outline">
            <Refresh size={20} className="mr-2" />
            Refresh
          </AnimatedButton>
        </div>
      </div>

      <div className="space-y-4">
        {sponsorships.map((sponsorship) => (
          <GlassCard key={sponsorship.id} className="p-6">
            <div className="space-y-4">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                    <Handshake size={24} className="text-oneshot-primary" />
                  </div>
                  <div>
                    <PremiumTypography variant="h4">{sponsorship.title}</PremiumTypography>
                    <PremiumTypography variant="caption" color="muted">
                      {sponsorship.crewName} × {sponsorship.brandName}
                    </PremiumTypography>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <PremiumBadge 
                    variant={crewSponsorshipsService.getStatusBadgeVariant(sponsorship.status)}
                  >
                    {sponsorship.status}
                  </PremiumBadge>
                </div>
              </div>

              {/* Content */}
              <div>
                <PremiumTypography variant="body" color="muted" className="mb-3">
                  {sponsorship.description}
                </PremiumTypography>
                
                <div className="flex items-center space-x-2 mb-3">
                  <PremiumBadge variant="default">
                    {crewSponsorshipsService.getCategoryDisplay(sponsorship.category)}
                  </PremiumBadge>
                  <PremiumBadge variant="outline">
                    {crewSponsorshipsService.getTypeDisplay(sponsorship.type)}
                  </PremiumBadge>
                </div>
              </div>

              {/* Budget and Duration */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <PremiumTypography variant="caption" color="muted">Budget</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium">
                    {crewSponsorshipsService.formatCurrency(sponsorship.budget)}
                  </PremiumTypography>
                </div>
                <div>
                  <PremiumTypography variant="caption" color="muted">Duration</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium">
                    {sponsorship.duration} days
                  </PremiumTypography>
                </div>
              </div>

              {/* Revenue Split */}
              <div className="p-4 bg-oneshot-bg rounded-lg">
                <PremiumTypography variant="caption" color="muted" className="block mb-2">
                  Revenue Split
                </PremiumTypography>
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <Users size={16} className="text-oneshot-warning" />
                    <PremiumTypography variant="body" className="text-oneshot-warning">
                      Crew: {crewSponsorshipsService.formatCurrency(sponsorship.crewShare)}
                    </PremiumTypography>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Building size={16} className="text-oneshot-info" />
                    <PremiumTypography variant="body" className="text-oneshot-info">
                      Platform: {crewSponsorshipsService.formatCurrency(sponsorship.platformShare)}
                    </PremiumTypography>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <PremiumTypography variant="caption" color="muted">
                    {new Date(sponsorship.createdAt).toLocaleDateString()}
                  </PremiumTypography>
                </div>
                
                <div className="flex space-x-2">
                  <AnimatedButton
                    onClick={() => {
                      setSelectedSponsorship(sponsorship);
                      setShowDetailsModal(true);
                    }}
                    variant="outline"
                    size="sm"
                  >
                    <Eye size={16} />
                  </AnimatedButton>
                </div>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderCrewsTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">Crews</PremiumTypography>
        <div className="flex items-center space-x-3">
          <PremiumBadge variant="info">
            {crews.length} Crews
          </PremiumBadge>
          <AnimatedButton onClick={loadDashboardData} variant="outline">
            <Refresh size={20} className="mr-2" />
            Refresh
          </AnimatedButton>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {crews.map((crew) => (
          <GlassCard key={crew.id} className="p-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                  <Users size={24} className="text-oneshot-primary" />
                </div>
                <div className="flex-1">
                  <PremiumTypography variant="h4">{crew.name}</PremiumTypography>
                  <PremiumTypography variant="caption" color="muted">
                    {crew.location.city}, {crew.location.state}
                  </PremiumTypography>
                </div>
                {crew.isVerified && (
                  <Verified size={20} className="text-oneshot-success" />
                )}
              </div>

              <PremiumTypography variant="body" color="muted" className="text-sm">
                {crew.description}
              </PremiumTypography>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <PremiumTypography variant="caption" color="muted">Members</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium">
                    {crew.stats.totalMembers}
                  </PremiumTypography>
                </div>
                <div>
                  <PremiumTypography variant="caption" color="muted">Win Rate</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium">
                    {crew.stats.winRate}%
                  </PremiumTypography>
                </div>
                <div>
                  <PremiumTypography variant="caption" color="muted">Sponsorships</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium">
                    {crew.stats.totalSponsorships}
                  </PremiumTypography>
                </div>
                <div>
                  <PremiumTypography variant="caption" color="muted">Earnings</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium">
                    {crewSponsorshipsService.formatCurrency(crew.stats.totalEarnings)}
                  </PremiumTypography>
                </div>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderBrandsTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">Brands</PremiumTypography>
        <div className="flex items-center space-x-3">
          <PremiumBadge variant="info">
            {brands.length} Brands
          </PremiumBadge>
          <AnimatedButton onClick={loadDashboardData} variant="outline">
            <Refresh size={20} className="mr-2" />
            Refresh
          </AnimatedButton>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {brands.map((brand) => (
          <GlassCard key={brand.id} className="p-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-oneshot-info/20 rounded-full flex items-center justify-center">
                  <Building size={24} className="text-oneshot-info" />
                </div>
                <div className="flex-1">
                  <PremiumTypography variant="h4">{brand.name}</PremiumTypography>
                  <PremiumTypography variant="caption" color="muted">
                    {brand.industry}
                  </PremiumTypography>
                </div>
                {brand.isVerified && (
                  <Verified size={20} className="text-oneshot-success" />
                )}
              </div>

              <PremiumTypography variant="body" color="muted" className="text-sm">
                {brand.description}
              </PremiumTypography>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <PremiumTypography variant="caption" color="muted">Campaigns</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium">
                    {brand.totalCampaigns}
                  </PremiumTypography>
                </div>
                <div>
                  <PremiumTypography variant="caption" color="muted">Total Spent</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium">
                    {crewSponsorshipsService.formatCurrency(brand.totalSpent)}
                  </PremiumTypography>
                </div>
                <div>
                  <PremiumTypography variant="caption" color="muted">Rating</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium">
                    {brand.averageRating}/5
                  </PremiumTypography>
                </div>
                <div>
                  <PremiumTypography variant="caption" color="muted">Location</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium">
                    {brand.address.city}
                  </PremiumTypography>
                </div>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderCreateTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">Create Sponsorship Proposal</PremiumTypography>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard className="p-6">
          <PremiumTypography variant="h4" className="mb-4">Sponsorship Details</PremiumTypography>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Title *</label>
              <input
                type="text"
                value={createData.title}
                onChange={(e) => setCreateData(prev => ({ ...prev, title: e.target.value }))}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                placeholder="Enter sponsorship title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Description *</label>
              <textarea
                value={createData.description}
                onChange={(e) => setCreateData(prev => ({ ...prev, description: e.target.value }))}
                rows={4}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                placeholder="Describe the sponsorship..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Category</label>
                <select
                  value={createData.category}
                  onChange={(e) => setCreateData(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                >
                  {crewSponsorshipsService.getAvailableCategories().map((category) => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Type</label>
                <select
                  value={createData.type}
                  onChange={(e) => setCreateData(prev => ({ ...prev, type: e.target.value }))}
                  className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                >
                  {crewSponsorshipsService.getAvailableTypes().map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Budget (₦) *</label>
                <input
                  type="number"
                  min="1000"
                  max="100000"
                  value={createData.budget}
                  onChange={(e) => setCreateData(prev => ({ ...prev, budget: parseInt(e.target.value) }))}
                  className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                  placeholder="Enter budget"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Duration (days) *</label>
                <input
                  type="number"
                  min="7"
                  max="365"
                  value={createData.duration}
                  onChange={(e) => setCreateData(prev => ({ ...prev, duration: parseInt(e.target.value) }))}
                  className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                  placeholder="Enter duration"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Start Date *</label>
              <input
                type="date"
                value={createData.startDate}
                onChange={(e) => setCreateData(prev => ({ ...prev, startDate: e.target.value }))}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
              />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <PremiumTypography variant="h4" className="mb-4">Requirements & Deliverables</PremiumTypography>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Requirements</label>
              <div className="flex space-x-2 mb-2">
                <input
                  type="text"
                  value={newRequirement}
                  onChange={(e) => setNewRequirement(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addRequirement()}
                  className="flex-1 px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                  placeholder="Add requirement"
                />
                <AnimatedButton onClick={addRequirement} disabled={!newRequirement.trim()}>
                  <Plus size={16} />
                </AnimatedButton>
              </div>
              
              <div className="space-y-2">
                {createData.requirements.map((requirement, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-oneshot-bg rounded">
                    <PremiumTypography variant="body" className="text-sm">
                      {requirement}
                    </PremiumTypography>
                    <button onClick={() => removeRequirement(requirement)}>
                      <Trash size={16} className="text-oneshot-danger" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Deliverables</label>
              <div className="flex space-x-2 mb-2">
                <input
                  type="text"
                  value={newDeliverable}
                  onChange={(e) => setNewDeliverable(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addDeliverable()}
                  className="flex-1 px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                  placeholder="Add deliverable"
                />
                <AnimatedButton onClick={addDeliverable} disabled={!newDeliverable.trim()}>
                  <Plus size={16} />
                </AnimatedButton>
              </div>
              
              <div className="space-y-2">
                {createData.deliverables.map((deliverable, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-oneshot-bg rounded">
                    <PremiumTypography variant="body" className="text-sm">
                      {deliverable}
                    </PremiumTypography>
                    <button onClick={() => removeDeliverable(deliverable)}>
                      <Trash size={16} className="text-oneshot-danger" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Revenue Split Preview */}
          {createData.budget > 0 && (
            <div className="mt-6 p-4 bg-oneshot-bg rounded-lg">
              <PremiumTypography variant="caption" color="muted" className="block mb-2">
                Revenue Split Preview
              </PremiumTypography>
              {(() => {
                const split = crewSponsorshipsService.calculateRevenueSplit(createData.budget * 100);
                return (
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-oneshot-warning">Crew (70%)</span>
                      <span className="font-medium text-oneshot-warning">
                        {crewSponsorshipsService.formatCurrency(split.crewShare)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-oneshot-info">Platform (30%)</span>
                      <span className="font-medium text-oneshot-info">
                        {crewSponsorshipsService.formatCurrency(split.platformShare)}
                      </span>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          <AnimatedButton
            onClick={() => setShowCreateModal(true)}
            disabled={!createData.title || !createData.description || !createData.budget || !createData.startDate}
            className="w-full mt-6"
          >
            <Handshake size={20} className="mr-2" />
            Create Proposal
          </AnimatedButton>
        </GlassCard>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <PremiumLoadingSpinner size="lg" />
        <span className="ml-3 text-oneshot-text-muted">Loading sponsorships...</span>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Tab Navigation */}
      <div className="flex justify-center">
        <div className="flex bg-oneshot-card rounded-lg p-1">
          {[
            { id: 'overview', label: 'Overview', icon: <ChartBar size={20} /> },
            { id: 'sponsorships', label: 'Sponsorships', icon: <Handshake size={20} /> },
            { id: 'crews', label: 'Crews', icon: <Users size={20} /> },
            { id: 'brands', label: 'Brands', icon: <Building size={20} /> },
            { id: 'create', label: 'Create', icon: <Plus size={20} /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center px-6 py-3 rounded-md transition-all ${
                activeTab === tab.id
                  ? 'bg-oneshot-primary text-oneshot-bg'
                  : 'text-oneshot-text-muted hover:text-oneshot-text'
              }`}
            >
              {tab.icon}
              <span className="ml-2">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'overview' && renderOverviewTab()}
          {activeTab === 'sponsorships' && renderSponsorshipsTab()}
          {activeTab === 'crews' && renderCrewsTab()}
          {activeTab === 'brands' && renderBrandsTab()}
          {activeTab === 'create' && renderCreateTab()}
        </motion.div>
      </AnimatePresence>

      {/* Create Modal */}
      <PremiumModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Confirm Sponsorship Proposal"
      >
        <div className="space-y-6">
          <PremiumTypography variant="body" color="muted">
            Please review your sponsorship proposal before submitting.
          </PremiumTypography>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <PremiumTypography variant="caption" color="muted">Title</PremiumTypography>
              <PremiumTypography variant="body" className="font-medium">
                {createData.title}
              </PremiumTypography>
            </div>
            <div>
              <PremiumTypography variant="caption" color="muted">Category</PremiumTypography>
              <PremiumTypography variant="body" className="font-medium">
                {crewSponsorshipsService.getCategoryDisplay(createData.category)}
              </PremiumTypography>
            </div>
            <div>
              <PremiumTypography variant="caption" color="muted">Budget</PremiumTypography>
              <PremiumTypography variant="body" className="font-medium">
                {crewSponsorshipsService.formatCurrency(createData.budget * 100)}
              </PremiumTypography>
            </div>
            <div>
              <PremiumTypography variant="caption" color="muted">Duration</PremiumTypography>
              <PremiumTypography variant="body" className="font-medium">
                {createData.duration} days
              </PremiumTypography>
            </div>
          </div>

          <div className="flex space-x-3">
            <AnimatedButton
              onClick={handleCreateSponsorship}
              disabled={isProcessing}
              className="flex-1"
            >
              {isProcessing ? (
                <>
                  <PremiumLoadingSpinner size="sm" className="mr-2" />
                  Creating...
                </>
              ) : (
                <>
                  <Handshake size={20} className="mr-2" />
                  Submit Proposal
                </>
              )}
            </AnimatedButton>
            
            <AnimatedButton
              onClick={() => setShowCreateModal(false)}
              variant="outline"
              className="flex-1"
            >
              Cancel
            </AnimatedButton>
          </div>
        </div>
      </PremiumModal>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-center">
          {error}
        </div>
      )}
    </div>
  );
};

export default CrewSponsorshipsDashboard;

