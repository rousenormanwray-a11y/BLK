import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Handshake,
  Plus,
  Eye,
  Pencil,
  Trash,
  Check,
  X,
  Calendar,
  DollarSign,
  Users,
  Image,
  Link,
  Gift,
  Star,
  Crown,
  TrendUp,
  ChartBar,
  Gear,
  Upload,
  Download,
  Share,
  Copy,
  ExternalLink,
  Clock,
  Target,
  Award,
  Sparkle
} from 'phosphor-react';
import {
  GlassCard,
  AnimatedButton,
  PremiumTypography,
  PremiumLoadingSpinner,
  SuccessAnimation,
  ErrorAnimation,
  PageTransition
} from '../ui';
import { apiService } from '../../services/api';

interface SponsorshipData {
  crew_id: string;
  brand_name: string;
  brand_logo?: string;
  monthly_amount: number;
  duration_months: number;
  start_date?: string;
  terms?: string;
  contact_email?: string;
  contact_phone?: string;
  banners?: BannerData[];
  perks?: PerkData[];
}

interface BannerData {
  type: string;
  url: string;
  text?: string;
  link?: string;
  display_duration?: number;
}

interface PerkData {
  type: string;
  title: string;
  description: string;
  value?: number;
  code?: string;
}

interface CrewSponsorshipStats {
  total_sponsorships: number;
  active_sponsorships: number;
  total_revenue: number;
  monthly_revenue: number;
  revenue_split_percentage: number;
}

interface SponsorshipHistory {
  id: string;
  crew: {
    id: string;
    name: string;
    logo?: string;
  };
  brand_name: string;
  monthly_amount: number;
  duration_months: number;
  total_amount: number;
  status: string;
  start_date: string;
  end_date: string;
  banners_count: number;
  perks_count: number;
  created_at: string;
}

const CrewSponsorshipSystem: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'create' | 'manage' | 'analytics' | 'history'>('create');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form data
  const [sponsorshipData, setSponsorshipData] = useState<SponsorshipData>({
    crew_id: '',
    brand_name: '',
    monthly_amount: 1000,
    duration_months: 1
  });

  // Data
  const [stats, setStats] = useState<CrewSponsorshipStats | null>(null);
  const [history, setHistory] = useState<SponsorshipHistory[]>([]);
  const [bannerTypes, setBannerTypes] = useState<Record<string, string>>({});
  const [perkTypes, setPerkTypes] = useState<Record<string, string>>({});
  const [crews, setCrews] = useState<any[]>([]);

  // Form states
  const [banners, setBanners] = useState<BannerData[]>([]);
  const [perks, setPerks] = useState<PerkData[]>([]);
  const [showBannerForm, setShowBannerForm] = useState(false);
  const [showPerkForm, setShowPerkForm] = useState(false);

  // Load data on component mount
  useEffect(() => {
    loadBannerTypes();
    loadPerkTypes();
    loadCrews();
    loadHistory();
  }, []);

  const loadBannerTypes = async () => {
    try {
      const response = await apiService.get('/sponsorships/banner-types');
      if (response.data.success) {
        setBannerTypes(response.data.data);
      }
    } catch (error) {
      console.error('Failed to load banner types:', error);
    }
  };

  const loadPerkTypes = async () => {
    try {
      const response = await apiService.get('/sponsorships/perk-types');
      if (response.data.success) {
        setPerkTypes(response.data.data);
      }
    } catch (error) {
      console.error('Failed to load perk types:', error);
    }
  };

  const loadCrews = async () => {
    try {
      const response = await apiService.get('/crews');
      if (response.data.success) {
        setCrews(response.data.data);
      }
    } catch (error) {
      console.error('Failed to load crews:', error);
    }
  };

  const loadHistory = async () => {
    try {
      const response = await apiService.get('/sponsorships/history');
      if (response.data.success) {
        setHistory(response.data.data);
      }
    } catch (error) {
      console.error('Failed to load sponsorship history:', error);
    }
  };

  const loadStats = async (crewId: string) => {
    try {
      const response = await apiService.get(`/sponsorships/crew-stats?crew_id=${crewId}`);
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      console.error('Failed to load crew stats:', error);
    }
  };

  const handleSubmit = async () => {
    if (!sponsorshipData.crew_id || !sponsorshipData.brand_name) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      setIsLoading(true);
      setError('');

      const data = {
        ...sponsorshipData,
        banners: banners.length > 0 ? banners : undefined,
        perks: perks.length > 0 ? perks : undefined
      };

      const response = await apiService.post('/sponsorships/create', data);

      if (response.data.success) {
        setSuccess('Sponsorship created successfully!');
        setSponsorshipData({
          crew_id: '',
          brand_name: '',
          monthly_amount: 1000,
          duration_months: 1
        });
        setBanners([]);
        setPerks([]);
        loadHistory();
      } else {
        setError(response.data.message);
      }
    } catch (error: any) {
      console.error('Failed to create sponsorship:', error);
      setError(error.response?.data?.message || 'Failed to create sponsorship');
    } finally {
      setIsLoading(false);
    }
  };

  const addBanner = (banner: BannerData) => {
    setBanners(prev => [...prev, banner]);
    setShowBannerForm(false);
  };

  const removeBanner = (index: number) => {
    setBanners(prev => prev.filter((_, i) => i !== index));
  };

  const addPerk = (perk: PerkData) => {
    setPerks(prev => [...prev, perk]);
    setShowPerkForm(false);
  };

  const removePerk = (index: number) => {
    setPerks(prev => prev.filter((_, i) => i !== index));
  };

  const calculateTotalCost = () => {
    return sponsorshipData.monthly_amount * sponsorshipData.duration_months;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-400';
      case 'pending': return 'text-yellow-400';
      case 'expired': return 'text-red-400';
      case 'cancelled': return 'text-gray-400';
      default: return 'text-oneshot-text-muted';
    }
  };

  return (
    <PageTransition>
      <div className="min-h-screen bg-oneshot-bg p-4">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Header */}
          <div className="text-center">
            <PremiumTypography variant="h1" className="text-4xl font-bold mb-2">
              Crew Sponsorships
            </PremiumTypography>
            <PremiumTypography variant="body" className="text-oneshot-text-muted">
              Sponsor crews and get 70% revenue split with banner management and exclusive perks!
            </PremiumTypography>
          </div>

          {/* Tabs */}
          <div className="flex space-x-1 bg-oneshot-card rounded-lg p-1">
            {[
              { id: 'create', label: 'Create Sponsorship', icon: Plus },
              { id: 'manage', label: 'Manage Sponsorships', icon: Gear },
              { id: 'analytics', label: 'Analytics', icon: ChartBar },
              { id: 'history', label: 'History', icon: Clock }
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id as any)}
                className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-md transition-colors ${
                  activeTab === id
                    ? 'bg-oneshot-primary text-oneshot-bg'
                    : 'text-oneshot-text-muted hover:text-oneshot-text hover:bg-oneshot-bg'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="font-medium">{label}</span>
              </button>
            ))}
          </div>

          {/* Create Sponsorship Tab */}
          {activeTab === 'create' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Main Form */}
              <GlassCard className="p-6">
                <PremiumTypography variant="h3" className="text-xl font-bold mb-6">
                  Sponsorship Details
                </PremiumTypography>

                <div className="space-y-4">
                  {/* Crew Selection */}
                  <div>
                    <label className="block text-sm font-medium text-oneshot-text mb-2">
                      Select Crew *
                    </label>
                    <select
                      value={sponsorshipData.crew_id}
                      onChange={(e) => setSponsorshipData(prev => ({ ...prev, crew_id: e.target.value }))}
                      className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                    >
                      <option value="">Choose a crew...</option>
                      {crews.map((crew) => (
                        <option key={crew.id} value={crew.id}>
                          {crew.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Brand Name */}
                  <div>
                    <label className="block text-sm font-medium text-oneshot-text mb-2">
                      Brand Name *
                    </label>
                    <input
                      type="text"
                      value={sponsorshipData.brand_name}
                      onChange={(e) => setSponsorshipData(prev => ({ ...prev, brand_name: e.target.value }))}
                      placeholder="Enter your brand name"
                      className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                    />
                  </div>

                  {/* Monthly Amount */}
                  <div>
                    <label className="block text-sm font-medium text-oneshot-text mb-2">
                      Monthly Amount (₦) *
                    </label>
                    <input
                      type="number"
                      value={sponsorshipData.monthly_amount}
                      onChange={(e) => setSponsorshipData(prev => ({ ...prev, monthly_amount: Number(e.target.value) }))}
                      min="1000"
                      step="100"
                      className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                    />
                  </div>

                  {/* Duration */}
                  <div>
                    <label className="block text-sm font-medium text-oneshot-text mb-2">
                      Duration (Months) *
                    </label>
                    <select
                      value={sponsorshipData.duration_months}
                      onChange={(e) => setSponsorshipData(prev => ({ ...prev, duration_months: Number(e.target.value) }))}
                      className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                    >
                      {[1, 2, 3, 6, 12].map((months) => (
                        <option key={months} value={months}>
                          {months} month{months > 1 ? 's' : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Contact Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-oneshot-text mb-2">
                        Contact Email
                      </label>
                      <input
                        type="email"
                        value={sponsorshipData.contact_email || ''}
                        onChange={(e) => setSponsorshipData(prev => ({ ...prev, contact_email: e.target.value }))}
                        placeholder="contact@brand.com"
                        className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-oneshot-text mb-2">
                        Contact Phone
                      </label>
                      <input
                        type="tel"
                        value={sponsorshipData.contact_phone || ''}
                        onChange={(e) => setSponsorshipData(prev => ({ ...prev, contact_phone: e.target.value }))}
                        placeholder="+234 800 000 0000"
                        className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Terms */}
                  <div>
                    <label className="block text-sm font-medium text-oneshot-text mb-2">
                      Terms & Conditions
                    </label>
                    <textarea
                      value={sponsorshipData.terms || ''}
                      onChange={(e) => setSponsorshipData(prev => ({ ...prev, terms: e.target.value }))}
                      placeholder="Enter any specific terms or conditions..."
                      rows={3}
                      className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none resize-none"
                    />
                  </div>
                </div>
              </GlassCard>

              {/* Banners & Perks */}
              <div className="space-y-6">
                {/* Banners */}
                <GlassCard className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <PremiumTypography variant="h3" className="text-lg font-bold">
                      Sponsorship Banners
                    </PremiumTypography>
                    <AnimatedButton
                      onClick={() => setShowBannerForm(true)}
                      className="px-4 py-2"
                      variant="secondary"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Banner
                    </AnimatedButton>
                  </div>

                  <div className="space-y-3">
                    {banners.map((banner, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-oneshot-bg rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Image className="w-5 h-5 text-oneshot-primary" />
                          <div>
                            <div className="font-medium text-oneshot-text">
                              {bannerTypes[banner.type]} Banner
                            </div>
                            <div className="text-sm text-oneshot-text-muted">
                              {banner.display_duration || 30}s display
                            </div>
                          </div>
                        </div>
                        <AnimatedButton
                          onClick={() => removeBanner(index)}
                          className="px-3 py-1"
                          variant="secondary"
                        >
                          <Trash className="w-4 h-4" />
                        </AnimatedButton>
                      </div>
                    ))}

                    {banners.length === 0 && (
                      <div className="text-center py-8 text-oneshot-text-muted">
                        <Image className="w-12 h-12 mx-auto mb-2 opacity-50" />
                        <p>No banners added yet</p>
                      </div>
                    )}
                  </div>
                </GlassCard>

                {/* Perks */}
                <GlassCard className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <PremiumTypography variant="h3" className="text-lg font-bold">
                      Sponsorship Perks
                    </PremiumTypography>
                    <AnimatedButton
                      onClick={() => setShowPerkForm(true)}
                      className="px-4 py-2"
                      variant="secondary"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Perk
                    </AnimatedButton>
                  </div>

                  <div className="space-y-3">
                    {perks.map((perk, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-oneshot-bg rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Gift className="w-5 h-5 text-oneshot-primary" />
                          <div>
                            <div className="font-medium text-oneshot-text">
                              {perk.title}
                            </div>
                            <div className="text-sm text-oneshot-text-muted">
                              {perkTypes[perk.type]}
                            </div>
                          </div>
                        </div>
                        <AnimatedButton
                          onClick={() => removePerk(index)}
                          className="px-3 py-1"
                          variant="secondary"
                        >
                          <Trash className="w-4 h-4" />
                        </AnimatedButton>
                      </div>
                    ))}

                    {perks.length === 0 && (
                      <div className="text-center py-8 text-oneshot-text-muted">
                        <Gift className="w-12 h-12 mx-auto mb-2 opacity-50" />
                        <p>No perks added yet</p>
                      </div>
                    )}
                  </div>
                </GlassCard>

                {/* Cost Summary */}
                <GlassCard className="p-6">
                  <PremiumTypography variant="h3" className="text-lg font-bold mb-4">
                    Cost Summary
                  </PremiumTypography>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Monthly Amount:</span>
                      <span className="font-semibold">₦{sponsorshipData.monthly_amount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Duration:</span>
                      <span className="font-semibold">{sponsorshipData.duration_months} month{sponsorshipData.duration_months > 1 ? 's' : ''}</span>
                    </div>
                    <div className="border-t border-oneshot-text-muted/20 pt-3">
                      <div className="flex justify-between text-lg font-bold">
                        <span>Total Cost:</span>
                        <span className="text-oneshot-primary">₦{calculateTotalCost().toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="text-sm text-oneshot-text-muted">
                      <div className="flex justify-between">
                        <span>Crew Revenue (70%):</span>
                        <span>₦{(calculateTotalCost() * 0.7).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Platform Revenue (30%):</span>
                        <span>₦{(calculateTotalCost() * 0.3).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </GlassCard>
              </div>
            </div>
          )}

          {/* History Tab */}
          {activeTab === 'history' && (
            <div className="space-y-4">
              {history.map((sponsorship) => (
                <GlassCard key={sponsorship.id} className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4">
                      <img
                        src={sponsorship.crew.logo || '/default-crew.png'}
                        alt={sponsorship.crew.name}
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                      <div>
                        <PremiumTypography variant="h3" className="text-lg font-bold">
                          {sponsorship.brand_name}
                        </PremiumTypography>
                        <PremiumTypography variant="body" className="text-oneshot-text-muted mb-2">
                          Sponsoring {sponsorship.crew.name}
                        </PremiumTypography>
                        <div className="flex items-center space-x-4 text-sm">
                          <div className="flex items-center space-x-1">
                            <DollarSign className="w-4 h-4" />
                            <span>₦{sponsorship.total_amount.toLocaleString()}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Calendar className="w-4 h-4" />
                            <span>{sponsorship.duration_months} month{sponsorship.duration_months > 1 ? 's' : ''}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Image className="w-4 h-4" />
                            <span>{sponsorship.banners_count} banners</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Gift className="w-4 h-4" />
                            <span>{sponsorship.perks_count} perks</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`font-semibold ${getStatusColor(sponsorship.status)}`}>
                        {sponsorship.status.toUpperCase()}
                      </div>
                      <div className="text-sm text-oneshot-text-muted">
                        {new Date(sponsorship.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </GlassCard>
              ))}

              {history.length === 0 && (
                <GlassCard className="p-12 text-center">
                  <Handshake className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                  <PremiumTypography variant="h3" className="text-xl font-bold mb-2">
                    No Sponsorships Yet
                  </PremiumTypography>
                  <PremiumTypography variant="body" className="text-oneshot-text-muted">
                    Create your first crew sponsorship to get started!
                  </PremiumTypography>
                </GlassCard>
              )}
            </div>
          )}

          {/* Submit Button */}
          {activeTab === 'create' && (
            <div className="text-center">
              <AnimatedButton
                onClick={handleSubmit}
                disabled={isLoading || !sponsorshipData.crew_id || !sponsorshipData.brand_name}
                className="w-full py-4 text-lg font-bold"
                variant="primary"
              >
                {isLoading ? (
                  <div className="flex items-center space-x-2">
                    <PremiumLoadingSpinner size="sm" />
                    <span>Creating Sponsorship...</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Handshake className="w-5 h-5" />
                    <span>Create Sponsorship (₦{calculateTotalCost().toLocaleString()})</span>
                  </div>
                )}
              </AnimatedButton>
            </div>
          )}

          {/* Error/Success Messages */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <ErrorAnimation message={error} />
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {success && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <SuccessAnimation message={success} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </PageTransition>
  );
};

export default CrewSponsorshipSystem;
