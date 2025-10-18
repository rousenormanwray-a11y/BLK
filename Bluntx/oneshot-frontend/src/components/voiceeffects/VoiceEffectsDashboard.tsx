import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  SpeakerHigh, 
  Play, 
  Pause, 
  ShoppingCart, 
  Star, 
  Clock, 
  Volume, 
  MusicNote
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
  voiceEffectsService, 
  VoiceEffect, 
  VoiceEffectCategory, 
  VoiceEffectUsage,
  VoiceEffectCustomization
} from '../../services/voiceEffectsService';

interface VoiceEffectsDashboardProps {
  className?: string;
}

const VoiceEffectsDashboard: React.FC<VoiceEffectsDashboardProps> = ({
  className = ''
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'effects' | 'purchased' | 'usage' | 'customize'>('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Data states
  const [voiceEffects, setVoiceEffects] = useState<VoiceEffect[]>([]);
  const [categories, setCategories] = useState<VoiceEffectCategory[]>([]);
  const [purchasedEffects, setPurchasedEffects] = useState<any[]>([]);
  const [usageHistory, setUsageHistory] = useState<VoiceEffectUsage[]>([]);
  const [trendingEffects, setTrendingEffects] = useState<VoiceEffect[]>([]);
  const [recommendedEffects, setRecommendedEffects] = useState<VoiceEffect[]>([]);
  
  // Modal states
  const [showEffectModal, setShowEffectModal] = useState(false);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [selectedEffect, setSelectedEffect] = useState<VoiceEffect | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Audio states
  const [currentlyPlaying, setCurrentlyPlaying] = useState<string | null>(null);
  const [audioVolume, setAudioVolume] = useState(0.8);
  
  // Customization states
  const [customizations, setCustomizations] = useState<VoiceEffectCustomization>(
    voiceEffectsService.getDefaultCustomizations()
  );

  // Load data
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    setError('');

    try {
      const [effectsData, categoriesData, purchasedData, usageData, trendingData, recommendedData] = await Promise.all([
        voiceEffectsService.getVoiceEffects({ limit: 20 }),
        voiceEffectsService.getVoiceEffectCategories(),
        voiceEffectsService.getUserPurchasedEffects(),
        voiceEffectsService.getUserVoiceEffectUsage({ limit: 10 }),
        voiceEffectsService.getTrendingVoiceEffects(5),
        voiceEffectsService.getRecommendedVoiceEffects(undefined, 5)
      ]);

      setVoiceEffects(effectsData.effects);
      setCategories(categoriesData);
      setPurchasedEffects(purchasedData);
      setUsageHistory(usageData.usage);
      setTrendingEffects(trendingData);
      setRecommendedEffects(recommendedData);
    } catch (error) {
      console.error('Dashboard data load error:', error);
      setError('Failed to load voice effects data');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePlayEffect = async (effect: VoiceEffect) => {
    try {
      if (currentlyPlaying === effect.id) {
        await voiceEffectsService.stopAudio(effect.previewUrl);
        setCurrentlyPlaying(null);
      } else {
        if (currentlyPlaying) {
          await voiceEffectsService.stopAudio(voiceEffects.find(e => e.id === currentlyPlaying)?.previewUrl || '');
        }
        await voiceEffectsService.playAudio(effect.previewUrl, audioVolume);
        setCurrentlyPlaying(effect.id);
        
        // Auto-stop after duration
        setTimeout(() => {
          setCurrentlyPlaying(null);
        }, effect.duration * 1000);
      }
    } catch (error) {
      console.error('Play effect error:', error);
      setError('Failed to play voice effect');
    }
  };

  const handlePurchaseEffect = async (effect: VoiceEffect) => {
    setIsProcessing(true);
    setError('');

    try {
      const result = await voiceEffectsService.purchaseVoiceEffect(effect.id, {
        paymentMethod: 'wallet',
        paymentReference: `voice_effect_${effect.id}_${Date.now()}`
      });

      if (result.success) {
        alert('Voice effect purchased successfully!');
        setShowPurchaseModal(false);
        loadDashboardData();
      } else {
        setError(result.message || 'Failed to purchase voice effect');
      }
    } catch (error) {
      console.error('Purchase effect error:', error);
      setError('Failed to purchase voice effect');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUseEffect = async (effect: VoiceEffect, context: string) => {
    setIsProcessing(true);
    setError('');

    try {
      const result = await voiceEffectsService.useVoiceEffect({
        effectId: effect.id,
        context,
        customizations
      });

      if (result.success) {
        alert('Voice effect used successfully!');
        loadDashboardData();
      } else {
        setError(result.message || 'Failed to use voice effect');
      }
    } catch (error) {
      console.error('Use effect error:', error);
      setError('Failed to use voice effect');
    } finally {
      setIsProcessing(false);
    }
  };

  const renderOverviewTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">Voice Effects</PremiumTypography>

      {/* Categories Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((category) => (
          <GlassCard key={category.id} className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                  <span className="text-2xl">{voiceEffectsService.getCategoryIcon(category.id)}</span>
                </div>
                <div>
                  <PremiumTypography variant="h4">{category.name}</PremiumTypography>
                  <PremiumTypography variant="caption" color="muted">
                    {category.totalEffects} effects
                  </PremiumTypography>
                </div>
              </div>
            </div>
            
            <PremiumTypography variant="body" className="text-sm mb-4">
              {category.description}
            </PremiumTypography>
            
            <div className="flex items-center justify-between">
              <PremiumTypography variant="body" className="font-medium">
                From {voiceEffectsService.formatCurrency(category.averagePrice)}
              </PremiumTypography>
              <AnimatedButton
                onClick={() => setActiveTab('effects')}
                variant="outline"
                size="sm"
              >
                Browse
              </AnimatedButton>
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Trending Effects */}
      {trendingEffects.length > 0 && (
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-4">
            <PremiumTypography variant="h4">Trending Effects</PremiumTypography>
            <PremiumBadge variant="info">
              {trendingEffects.length} Trending
            </PremiumBadge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {trendingEffects.map((effect) => (
              <div key={effect.id} className="p-4 bg-oneshot-card rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <PremiumTypography variant="body" className="font-medium">
                    {effect.name}
                  </PremiumTypography>
                  <PremiumTypography variant="body" className="text-oneshot-primary font-medium">
                    {voiceEffectsService.formatCurrency(effect.price)}
                  </PremiumTypography>
                </div>
                
                <div className="flex items-center space-x-2 mb-3">
                  <PremiumBadge variant="info" size="sm">
                    {voiceEffectsService.getCategoryIcon(effect.category)}
                  </PremiumBadge>
                  <PremiumTypography variant="caption" color="muted">
                    {voiceEffectsService.formatDuration(effect.duration)}
                  </PremiumTypography>
                </div>
                
                <div className="flex space-x-2">
                  <AnimatedButton
                    onClick={() => handlePlayEffect(effect)}
                    variant="outline"
                    size="sm"
                    className="flex-1"
                  >
                    {currentlyPlaying === effect.id ? (
                      <Pause size={16} />
                    ) : (
                      <Play size={16} />
                    )}
                  </AnimatedButton>
                  
                  <AnimatedButton
                    onClick={() => {
                      setSelectedEffect(effect);
                      setShowEffectModal(true);
                    }}
                    size="sm"
                    className="flex-1"
                  >
                    <SpeakerHigh size={16} />
                  </AnimatedButton>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {/* Recommended Effects */}
      {recommendedEffects.length > 0 && (
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-4">
            <PremiumTypography variant="h4">Recommended for You</PremiumTypography>
            <PremiumBadge variant="success">
              {recommendedEffects.length} Recommended
            </PremiumBadge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recommendedEffects.map((effect) => (
              <div key={effect.id} className="p-4 bg-oneshot-card rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <PremiumTypography variant="body" className="font-medium">
                    {effect.name}
                  </PremiumTypography>
                  <PremiumTypography variant="body" className="text-oneshot-primary font-medium">
                    {voiceEffectsService.formatCurrency(effect.price)}
                  </PremiumTypography>
                </div>
                
                <div className="flex items-center space-x-2 mb-3">
                  <PremiumBadge variant="success" size="sm">
                    {voiceEffectsService.getCategoryIcon(effect.category)}
                  </PremiumBadge>
                  <PremiumTypography variant="caption" color="muted">
                    {voiceEffectsService.formatDuration(effect.duration)}
                  </PremiumTypography>
                </div>
                
                <div className="flex space-x-2">
                  <AnimatedButton
                    onClick={() => handlePlayEffect(effect)}
                    variant="outline"
                    size="sm"
                    className="flex-1"
                  >
                    {currentlyPlaying === effect.id ? (
                      <Pause size={16} />
                    ) : (
                      <Play size={16} />
                    )}
                  </AnimatedButton>
                  
                  <AnimatedButton
                    onClick={() => {
                      setSelectedEffect(effect);
                      setShowEffectModal(true);
                    }}
                    size="sm"
                    className="flex-1"
                  >
                    <SpeakerHigh size={16} />
                  </AnimatedButton>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {/* Recent Usage */}
      {usageHistory.length > 0 && (
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-4">
            <PremiumTypography variant="h4">Recent Usage</PremiumTypography>
            <AnimatedButton onClick={() => setActiveTab('usage')} variant="outline" size="sm">
              View All
            </AnimatedButton>
          </div>
          <div className="space-y-3">
            {usageHistory.slice(0, 3).map((usage) => (
              <div key={usage.id} className="flex items-center justify-between p-3 bg-oneshot-card rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                    <SpeakerHigh size={16} className="text-oneshot-primary" />
                  </div>
                  <div>
                    <PremiumTypography variant="body" className="font-medium">
                      {usage.effectName}
                    </PremiumTypography>
                    <PremiumTypography variant="caption" color="muted">
                      {voiceEffectsService.getContextIcon(usage.context)} {usage.context.replace('_', ' ')}
                    </PremiumTypography>
                  </div>
                </div>
                
                <div className="text-right">
                  <PremiumTypography variant="body" className="font-medium">
                    {voiceEffectsService.formatCurrency(usage.amount)}
                  </PremiumTypography>
                  <PremiumTypography variant="caption" color="muted">
                    {new Date(usage.usedAt).toLocaleDateString()}
                  </PremiumTypography>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  );

  const renderEffectsTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">Voice Effects Library</PremiumTypography>
        <div className="flex items-center space-x-3">
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={audioVolume}
            onChange={(e) => setAudioVolume(parseFloat(e.target.value))}
            className="w-20"
          />
          <Volume size={20} className="text-oneshot-text-muted" />
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setActiveTab('effects')}
          className="px-4 py-2 bg-oneshot-primary text-oneshot-bg rounded-lg text-sm font-medium"
        >
          All
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => setActiveTab('effects')}
            className="px-4 py-2 bg-oneshot-card text-oneshot-text rounded-lg text-sm font-medium hover:bg-oneshot-primary hover:text-oneshot-bg transition-colors"
          >
            {voiceEffectsService.getCategoryIcon(category.id)} {category.name}
          </button>
        ))}
      </div>

      {/* Effects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {voiceEffects.map((effect) => (
          <GlassCard key={effect.id} className="p-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <PremiumTypography variant="body" className="font-medium">
                  {effect.name}
                </PremiumTypography>
                <PremiumTypography variant="body" className="text-oneshot-primary font-medium">
                  {voiceEffectsService.formatCurrency(effect.price)}
                </PremiumTypography>
              </div>
              
              <div className="flex items-center space-x-2">
                <PremiumBadge 
                  variant="info" 
                  size="sm"
                  className={voiceEffectsService.getCategoryColor(effect.category)}
                >
                  {voiceEffectsService.getCategoryIcon(effect.category)}
                </PremiumBadge>
                <PremiumTypography variant="caption" color="muted">
                  {voiceEffectsService.formatDuration(effect.duration)}
                </PremiumTypography>
              </div>
              
              <PremiumTypography variant="body" className="text-sm text-oneshot-text-muted">
                {effect.description}
              </PremiumTypography>
              
              <div className="flex items-center justify-between">
                <PremiumTypography variant="caption" color="muted">
                  {effect.usageCount} uses
                </PremiumTypography>
                <PremiumBadge 
                  variant={voiceEffectsService.getPriceRangeColor(effect.price)}
                  size="sm"
                >
                  {voiceEffectsService.getPriceRange(effect.price)}
                </PremiumBadge>
              </div>
              
              <div className="flex space-x-2">
                <AnimatedButton
                  onClick={() => handlePlayEffect(effect)}
                  variant="outline"
                  size="sm"
                  className="flex-1"
                >
                  {currentlyPlaying === effect.id ? (
                    <Pause size={16} />
                  ) : (
                    <Play size={16} />
                  )}
                </AnimatedButton>
                
                <AnimatedButton
                  onClick={() => {
                    setSelectedEffect(effect);
                    setShowEffectModal(true);
                  }}
                  size="sm"
                  className="flex-1"
                >
                  <SpeakerHigh size={16} />
                </AnimatedButton>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderPurchasedTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">My Purchased Effects</PremiumTypography>

      {purchasedEffects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {purchasedEffects.map((purchase) => (
            <GlassCard key={purchase.id} className="p-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <PremiumTypography variant="body" className="font-medium">
                    {purchase.effectName}
                  </PremiumTypography>
                  <PremiumBadge variant="success" size="sm">
                    Owned
                  </PremiumBadge>
                </div>
                
                <div className="flex items-center space-x-2">
                  <PremiumTypography variant="caption" color="muted">
                    Used {purchase.usageCount} times
                  </PremiumTypography>
                  {purchase.usageLimit && (
                    <PremiumTypography variant="caption" color="muted">
                      / {purchase.usageLimit}
                    </PremiumTypography>
                  )}
                </div>
                
                <div className="flex space-x-2">
                  <AnimatedButton
                    onClick={() => handleUseEffect(purchase, 'custom')}
                    variant="outline"
                    size="sm"
                    className="flex-1"
                  >
                    <SpeakerHigh size={16} className="mr-1" />
                    Use
                  </AnimatedButton>
                  
                  <AnimatedButton
                    onClick={() => {
                      setSelectedEffect(purchase);
                      setShowCustomizeModal(true);
                    }}
                    size="sm"
                    className="flex-1"
                  >
                    <MusicNote size={16} />
                  </AnimatedButton>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      ) : (
        <GlassCard className="p-12 text-center">
          <SpeakerHigh size={48} className="text-oneshot-text-muted mx-auto mb-4" />
          <PremiumTypography variant="h4" className="mb-2">No Purchased Effects</PremiumTypography>
          <PremiumTypography variant="body" color="muted">
            Purchase voice effects to use them in your interactions!
          </PremiumTypography>
        </GlassCard>
      )}
    </div>
  );

  const renderUsageTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">Usage History</PremiumTypography>

      <div className="space-y-4">
        {usageHistory.map((usage) => (
          <GlassCard key={usage.id} className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                  <SpeakerHigh size={20} className="text-oneshot-primary" />
                </div>
                <div>
                  <PremiumTypography variant="h4">{usage.effectName}</PremiumTypography>
                  <PremiumTypography variant="caption" color="muted">
                    {voiceEffectsService.getContextIcon(usage.context)} {usage.context.replace('_', ' ')}
                  </PremiumTypography>
                </div>
              </div>
              
              <div className="text-right">
                <PremiumTypography variant="body" className="font-medium">
                  {voiceEffectsService.formatCurrency(usage.amount)}
                </PremiumTypography>
                <PremiumBadge 
                  variant={usage.status === 'completed' ? 'success' : 'warning'}
                  size="sm"
                >
                  {usage.status}
                </PremiumBadge>
              </div>
            </div>
            
            <div className="mt-3 text-sm text-oneshot-text-muted">
              Used on {new Date(usage.usedAt).toLocaleString()}
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderCustomizeTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">Customize Effects</PremiumTypography>

      <GlassCard className="p-6">
        <PremiumTypography variant="h4" className="mb-4">Audio Customization</PremiumTypography>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Volume</label>
            <input
              type="range"
              min="0"
              max="100"
              value={customizations.volume}
              onChange={(e) => setCustomizations(prev => ({ ...prev, volume: parseInt(e.target.value) }))}
              className="w-full"
            />
            <PremiumTypography variant="caption" color="muted">
              {customizations.volume}%
            </PremiumTypography>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Pitch</label>
            <input
              type="range"
              min="-12"
              max="12"
              value={customizations.pitch}
              onChange={(e) => setCustomizations(prev => ({ ...prev, pitch: parseInt(e.target.value) }))}
              className="w-full"
            />
            <PremiumTypography variant="caption" color="muted">
              {customizations.pitch > 0 ? '+' : ''}{customizations.pitch} semitones
            </PremiumTypography>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Speed</label>
            <input
              type="range"
              min="0.5"
              max="2"
              step="0.1"
              value={customizations.speed}
              onChange={(e) => setCustomizations(prev => ({ ...prev, speed: parseFloat(e.target.value) }))}
              className="w-full"
            />
            <PremiumTypography variant="caption" color="muted">
              {customizations.speed}x
            </PremiumTypography>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Reverb</label>
            <input
              type="range"
              min="0"
              max="100"
              value={customizations.reverb}
              onChange={(e) => setCustomizations(prev => ({ ...prev, reverb: parseInt(e.target.value) }))}
              className="w-full"
            />
            <PremiumTypography variant="caption" color="muted">
              {customizations.reverb}%
            </PremiumTypography>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Echo</label>
            <input
              type="range"
              min="0"
              max="100"
              value={customizations.echo}
              onChange={(e) => setCustomizations(prev => ({ ...prev, echo: parseInt(e.target.value) }))}
              className="w-full"
            />
            <PremiumTypography variant="caption" color="muted">
              {customizations.echo}%
            </PremiumTypography>
          </div>
        </div>

        <div className="mt-6 flex space-x-3">
          <AnimatedButton
            onClick={() => setCustomizations(voiceEffectsService.getDefaultCustomizations())}
            variant="outline"
            className="flex-1"
          >
            Reset
          </AnimatedButton>
          
          <AnimatedButton
            onClick={() => {
              // Save customizations
              alert('Customizations saved!');
            }}
            className="flex-1"
          >
            Save
          </AnimatedButton>
        </div>
      </GlassCard>
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <PremiumLoadingSpinner size="lg" />
        <span className="ml-3 text-oneshot-text-muted">Loading voice effects...</span>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Tab Navigation */}
      <div className="flex justify-center">
        <div className="flex bg-oneshot-card rounded-lg p-1">
          {[
            { id: 'overview', label: 'Overview', icon: <SpeakerHigh size={20} /> },
            { id: 'effects', label: 'Effects', icon: <MusicNote size={20} /> },
            { id: 'purchased', label: 'Purchased', icon: <ShoppingCart size={20} /> },
            { id: 'usage', label: 'Usage', icon: <Clock size={20} /> },
            { id: 'customize', label: 'Customize', icon: <Volume size={20} /> }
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
          {activeTab === 'effects' && renderEffectsTab()}
          {activeTab === 'purchased' && renderPurchasedTab()}
          {activeTab === 'usage' && renderUsageTab()}
          {activeTab === 'customize' && renderCustomizeTab()}
        </motion.div>
      </AnimatePresence>

      {/* Effect Details Modal */}
      <PremiumModal
        isOpen={showEffectModal}
        onClose={() => setShowEffectModal(false)}
        title={selectedEffect?.name || 'Voice Effect'}
      >
        {selectedEffect && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                  <span className="text-2xl">{voiceEffectsService.getCategoryIcon(selectedEffect.category)}</span>
                </div>
                <div>
                  <PremiumTypography variant="h4">{selectedEffect.name}</PremiumTypography>
                  <PremiumTypography variant="caption" color="muted">
                    {selectedEffect.category} • {voiceEffectsService.formatDuration(selectedEffect.duration)}
                  </PremiumTypography>
                </div>
              </div>
              
              <PremiumTypography variant="h4" className="text-oneshot-primary">
                {voiceEffectsService.formatCurrency(selectedEffect.price)}
              </PremiumTypography>
            </div>

            <PremiumTypography variant="body">
              {selectedEffect.description}
            </PremiumTypography>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <PremiumTypography variant="body" className="font-medium">Category</PremiumTypography>
                <PremiumTypography variant="body">{selectedEffect.category}</PremiumTypography>
              </div>
              <div>
                <PremiumTypography variant="body" className="font-medium">Duration</PremiumTypography>
                <PremiumTypography variant="body">{voiceEffectsService.formatDuration(selectedEffect.duration)}</PremiumTypography>
              </div>
              <div>
                <PremiumTypography variant="body" className="font-medium">Usage Count</PremiumTypography>
                <PremiumTypography variant="body">{selectedEffect.usageCount}</PremiumTypography>
              </div>
              <div>
                <PremiumTypography variant="body" className="font-medium">Price Range</PremiumTypography>
                <PremiumTypography variant="body">{voiceEffectsService.getPriceRange(selectedEffect.price)}</PremiumTypography>
              </div>
            </div>

            <div className="flex space-x-3">
              <AnimatedButton
                onClick={() => handlePlayEffect(selectedEffect)}
                variant="outline"
                className="flex-1"
              >
                {currentlyPlaying === selectedEffect.id ? (
                  <>
                    <Pause size={20} className="mr-2" />
                    Stop
                  </>
                ) : (
                  <>
                    <Play size={20} className="mr-2" />
                    Preview
                  </>
                )}
              </AnimatedButton>
              
              <AnimatedButton
                onClick={() => {
                  setShowEffectModal(false);
                  setShowPurchaseModal(true);
                }}
                className="flex-1"
              >
                <ShoppingCart size={20} className="mr-2" />
                Purchase
              </AnimatedButton>
            </div>
          </div>
        )}
      </PremiumModal>

      {/* Purchase Modal */}
      <PremiumModal
        isOpen={showPurchaseModal}
        onClose={() => setShowPurchaseModal(false)}
        title="Purchase Voice Effect"
      >
        {selectedEffect && (
          <div className="space-y-6">
            <div className="bg-oneshot-card rounded-lg p-4">
              <PremiumTypography variant="h4" className="mb-2">{selectedEffect.name}</PremiumTypography>
              <div className="flex items-center justify-between">
                <PremiumTypography variant="body">Price</PremiumTypography>
                <PremiumTypography variant="h4" className="text-oneshot-primary">
                  {voiceEffectsService.formatCurrency(selectedEffect.price)}
                </PremiumTypography>
              </div>
            </div>

            <div className="flex space-x-3">
              <AnimatedButton
                onClick={() => handlePurchaseEffect(selectedEffect)}
                disabled={isProcessing}
                className="flex-1"
              >
                {isProcessing ? (
                  <>
                    <PremiumLoadingSpinner size="sm" className="mr-2" />
                    Purchasing...
                  </>
                ) : (
                  <>
                    <ShoppingCart size={20} className="mr-2" />
                    Purchase
                  </>
                )}
              </AnimatedButton>
              
              <AnimatedButton
                onClick={() => setShowPurchaseModal(false)}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </AnimatedButton>
            </div>
          </div>
        )}
      </PremiumModal>

      {/* Customize Modal */}
      <PremiumModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        title="Customize Effect"
      >
        {selectedEffect && (
          <div className="space-y-6">
            <PremiumTypography variant="h4" className="mb-4">{selectedEffect.name}</PremiumTypography>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Volume</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={customizations.volume}
                  onChange={(e) => setCustomizations(prev => ({ ...prev, volume: parseInt(e.target.value) }))}
                  className="w-full"
                />
                <PremiumTypography variant="caption" color="muted">
                  {customizations.volume}%
                </PremiumTypography>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Pitch</label>
                <input
                  type="range"
                  min="-12"
                  max="12"
                  value={customizations.pitch}
                  onChange={(e) => setCustomizations(prev => ({ ...prev, pitch: parseInt(e.target.value) }))}
                  className="w-full"
                />
                <PremiumTypography variant="caption" color="muted">
                  {customizations.pitch > 0 ? '+' : ''}{customizations.pitch} semitones
                </PremiumTypography>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Speed</label>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={customizations.speed}
                  onChange={(e) => setCustomizations(prev => ({ ...prev, speed: parseFloat(e.target.value) }))}
                  className="w-full"
                />
                <PremiumTypography variant="caption" color="muted">
                  {customizations.speed}x
                </PremiumTypography>
              </div>
            </div>

            <div className="flex space-x-3">
              <AnimatedButton
                onClick={() => handleUseEffect(selectedEffect, 'custom')}
                disabled={isProcessing}
                className="flex-1"
              >
                {isProcessing ? (
                  <>
                    <PremiumLoadingSpinner size="sm" className="mr-2" />
                    Using...
                  </>
                ) : (
                  <>
                    <SpeakerHigh size={20} className="mr-2" />
                    Use Effect
                  </>
                )}
              </AnimatedButton>
              
              <AnimatedButton
                onClick={() => setShowCustomizeModal(false)}
                variant="outline"
                className="flex-1"
              >
                Close
              </AnimatedButton>
            </div>
          </div>
        )}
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

export default VoiceEffectsDashboard;

