import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, 
  Trophy, 
  Star, 
  Crown, 
  Smiley, 
  Frame, 
  TextAa, 
  Plus, 
  ArrowsClockwise, 
  Eye, 
  CheckCircle, 
  Lock, 
  Sparkle, 
  Target, 
  Award, 
  Gift, 
  Calendar, 
  Clock, 
  TrendUp, 
  ChartBar, 
  ChartPie, 
  Filter, 
  Search, 
  Gear, 
  Download, 
  Share, 
  Heart, 
  Fire, 
  Zap, 
  Diamond, 
  Gem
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
  personasService, 
  Persona, 
  Achievement,
  AvatarFrame,
  Title,
  EmojiPack,
  PersonaStats 
} from '../../services/personasService';

interface PersonasDashboardProps {
  className?: string;
}

const PersonasDashboard: React.FC<PersonasDashboardProps> = ({
  className = ''
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'personas' | 'achievements' | 'frames' | 'titles' | 'emojis'>('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Data states
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [avatarFrames, setAvatarFrames] = useState<AvatarFrame[]>([]);
  const [titles, setTitles] = useState<Title[]>([]);
  const [emojiPacks, setEmojiPacks] = useState<EmojiPack[]>([]);
  const [stats, setStats] = useState<PersonaStats | null>(null);
  
  // Modal states
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Load data
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    setError('');

    try {
      const [personasData, achievementsData, framesData, titlesData, emojisData, statsData] = await Promise.all([
        personasService.getUserPersonas({ limit: 20 }),
        personasService.getAchievements({ limit: 20 }),
        personasService.getAvatarFrames({ limit: 20 }),
        personasService.getTitles({ limit: 20 }),
        personasService.getEmojiPacks({ limit: 20 }),
        personasService.getPersonaStats()
      ]);

      setPersonas(personasData.personas);
      setAchievements(achievementsData.achievements);
      setAvatarFrames(framesData.frames);
      setTitles(titlesData.titles);
      setEmojiPacks(emojisData.packs);
      setStats(statsData);
    } catch (error) {
      console.error('Dashboard data load error:', error);
      setError('Failed to load personas data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEquipItem = async (itemType: string, itemId: string) => {
    setIsProcessing(true);
    setError('');

    try {
      let result;
      switch (itemType) {
        case 'persona':
          result = await personasService.equipPersona(itemId);
          break;
        case 'avatarFrame':
          result = await personasService.equipAvatarFrame(itemId);
          break;
        case 'title':
          result = await personasService.equipTitle(itemId);
          break;
        case 'emojiPack':
          result = await personasService.equipEmojiPack(itemId);
          break;
        default:
          throw new Error('Invalid item type');
      }

      if (result.success) {
        alert('Item equipped successfully!');
        await loadDashboardData(); // Refresh data
      } else {
        setError(result.message || 'Failed to equip item');
      }
    } catch (error) {
      console.error('Equip item error:', error);
      setError('Failed to equip item');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClaimAchievement = async (achievementId: string) => {
    setIsProcessing(true);
    setError('');

    try {
      const result = await personasService.claimAchievement(achievementId);

      if (result.success) {
        alert('Achievement claimed successfully!');
        await loadDashboardData(); // Refresh data
      } else {
        setError(result.message || 'Failed to claim achievement');
      }
    } catch (error) {
      console.error('Claim achievement error:', error);
      setError('Failed to claim achievement');
    } finally {
      setIsProcessing(false);
    }
  };

  const renderOverviewTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">Personas Overview</PremiumTypography>

      {/* Stats Overview */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Personas</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-primary">
                  {stats.unlockedPersonas}/{stats.totalPersonas}
                </PremiumTypography>
              </div>
              <User size={32} className="text-oneshot-primary" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Achievements</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-success">
                  {stats.completedAchievements}/{stats.totalAchievements}
                </PremiumTypography>
              </div>
              <Trophy size={32} className="text-oneshot-success" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Avatar Frames</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-warning">
                  {stats.unlockedAvatarFrames}/{stats.totalAvatarFrames}
                </PremiumTypography>
              </div>
              <Frame size={32} className="text-oneshot-warning" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Titles</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-info">
                  {stats.unlockedTitles}/{stats.totalTitles}
                </PremiumTypography>
              </div>
              <TextAa size={32} className="text-oneshot-info" />
            </div>
          </GlassCard>
        </div>
      )}

      {/* Currently Equipped */}
      {stats && (
        <GlassCard className="p-6">
          <PremiumTypography variant="h4" className="mb-4">Currently Equipped</PremiumTypography>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-2 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                <User size={32} className="text-oneshot-primary" />
              </div>
              <PremiumTypography variant="body" className="font-medium">
                {stats.equippedPersona?.name || 'None'}
              </PremiumTypography>
              <PremiumTypography variant="caption" color="muted">
                Persona
              </PremiumTypography>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-2 bg-oneshot-warning/20 rounded-full flex items-center justify-center">
                <Frame size={32} className="text-oneshot-warning" />
              </div>
              <PremiumTypography variant="body" className="font-medium">
                {stats.equippedAvatarFrame?.name || 'None'}
              </PremiumTypography>
              <PremiumTypography variant="caption" color="muted">
                Avatar Frame
              </PremiumTypography>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-2 bg-oneshot-info/20 rounded-full flex items-center justify-center">
                <TextAa size={32} className="text-oneshot-info" />
              </div>
              <PremiumTypography variant="body" className="font-medium">
                {stats.equippedTitle?.name || 'None'}
              </PremiumTypography>
              <PremiumTypography variant="caption" color="muted">
                Title
              </PremiumTypography>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-2 bg-oneshot-success/20 rounded-full flex items-center justify-center">
                <Smiley size={32} className="text-oneshot-success" />
              </div>
              <PremiumTypography variant="body" className="font-medium">
                {stats.equippedEmojiPack?.name || 'None'}
              </PremiumTypography>
              <PremiumTypography variant="caption" color="muted">
                Emoji Pack
              </PremiumTypography>
            </div>
          </div>
        </GlassCard>
      )}

      {/* Rarity Breakdown */}
      {stats && (
        <GlassCard className="p-6">
          <PremiumTypography variant="h4" className="mb-4">Rarity Breakdown</PremiumTypography>
          <div className="space-y-3">
            {Object.entries(stats.rarityBreakdown).map(([rarity, count]) => (
              <div key={rarity} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div 
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: personasService.getRarityColor(rarity) }}
                  ></div>
                  <PremiumTypography variant="body" className="capitalize">
                    {rarity}
                  </PremiumTypography>
                </div>
                <PremiumTypography variant="body" className="font-medium">
                  {count}
                </PremiumTypography>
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
            onClick={() => setActiveTab('personas')}
            className="w-full"
          >
            <User size={20} className="mr-2" />
            View Personas
          </AnimatedButton>
          
          <AnimatedButton
            onClick={() => setActiveTab('achievements')}
            variant="outline"
            className="w-full"
          >
            <Trophy size={20} className="mr-2" />
            View Achievements
          </AnimatedButton>
        </div>
      </GlassCard>
    </div>
  );

  const renderPersonasTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">Personas</PremiumTypography>
        <div className="flex items-center space-x-3">
          <PremiumBadge variant="info">
            {personas.length} Personas
          </PremiumBadge>
          <AnimatedButton onClick={loadDashboardData} variant="outline">
            <Refresh size={20} className="mr-2" />
            Refresh
          </AnimatedButton>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {personas.map((persona) => (
          <GlassCard key={persona.id} className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                    <User size={24} className="text-oneshot-primary" />
                  </div>
                  <div>
                    <PremiumTypography variant="h4">{persona.name}</PremiumTypography>
                    <PremiumTypography variant="caption" color="muted">
                      {personasService.getCategoryDisplay(persona.category)}
                    </PremiumTypography>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <PremiumBadge 
                    variant={personasService.getRarityBadgeVariant(persona.rarity)}
                  >
                    {persona.rarity}
                  </PremiumBadge>
                  {persona.isEquipped && (
                    <CheckCircle size={20} className="text-oneshot-success" />
                  )}
                  {!persona.isUnlocked && (
                    <Lock size={20} className="text-oneshot-text-muted" />
                  )}
                </div>
              </div>

              <PremiumTypography variant="body" color="muted" className="text-sm">
                {persona.description}
              </PremiumTypography>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Usage Count</span>
                  <span className="font-medium">{persona.usageCount}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Popularity</span>
                  <span className="font-medium">{persona.popularity}%</span>
                </div>
              </div>

              <div className="flex space-x-2">
                {persona.isUnlocked && !persona.isEquipped && (
                  <AnimatedButton
                    onClick={() => handleEquipItem('persona', persona.id)}
                    disabled={isProcessing}
                    size="sm"
                    className="flex-1"
                  >
                    <Plus size={16} className="mr-1" />
                    Equip
                  </AnimatedButton>
                )}
                
                <AnimatedButton
                  onClick={() => {
                    setSelectedItem(persona);
                    setShowDetailsModal(true);
                  }}
                  variant="outline"
                  size="sm"
                  className="flex-1"
                >
                  <Eye size={16} />
                </AnimatedButton>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderAchievementsTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">Achievements</PremiumTypography>
        <div className="flex items-center space-x-3">
          <PremiumBadge variant="info">
            {achievements.length} Achievements
          </PremiumBadge>
          <AnimatedButton onClick={loadDashboardData} variant="outline">
            <Refresh size={20} className="mr-2" />
            Refresh
          </AnimatedButton>
        </div>
      </div>

      <div className="space-y-4">
        {achievements.map((achievement) => (
          <GlassCard key={achievement.id} className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-oneshot-success/20 rounded-full flex items-center justify-center">
                    <Trophy size={24} className="text-oneshot-success" />
                  </div>
                  <div>
                    <PremiumTypography variant="h4">{achievement.name}</PremiumTypography>
                    <PremiumTypography variant="caption" color="muted">
                      {personasService.getCategoryDisplay(achievement.category)}
                    </PremiumTypography>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <PremiumBadge 
                    variant={personasService.getRarityBadgeVariant(achievement.rarity)}
                  >
                    {achievement.rarity}
                  </PremiumBadge>
                  {achievement.isCompleted && (
                    <CheckCircle size={20} className="text-oneshot-success" />
                  )}
                </div>
              </div>

              <PremiumTypography variant="body" color="muted" className="text-sm">
                {achievement.description}
              </PremiumTypography>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Progress</span>
                  <span className="font-medium">
                    {personasService.getAchievementProgressDisplay(achievement)}
                  </span>
                </div>
                <PremiumProgressBar 
                  value={personasService.getProgressPercentage(achievement.progress, achievement.maxProgress)} 
                  className="h-2"
                />
              </div>

              <div className="flex space-x-2">
                {achievement.isCompleted && !achievement.isClaimed && (
                  <AnimatedButton
                    onClick={() => handleClaimAchievement(achievement.id)}
                    disabled={isProcessing}
                    size="sm"
                    className="flex-1"
                  >
                    <Gift size={16} className="mr-1" />
                    Claim Reward
                  </AnimatedButton>
                )}
                
                <AnimatedButton
                  onClick={() => {
                    setSelectedItem(achievement);
                    setShowDetailsModal(true);
                  }}
                  variant="outline"
                  size="sm"
                  className="flex-1"
                >
                  <Eye size={16} />
                </AnimatedButton>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderFramesTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">Avatar Frames</PremiumTypography>
        <div className="flex items-center space-x-3">
          <PremiumBadge variant="info">
            {avatarFrames.length} Frames
          </PremiumBadge>
          <AnimatedButton onClick={loadDashboardData} variant="outline">
            <Refresh size={20} className="mr-2" />
            Refresh
          </AnimatedButton>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {avatarFrames.map((frame) => (
          <GlassCard key={frame.id} className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-oneshot-warning/20 rounded-full flex items-center justify-center">
                    <Frame size={24} className="text-oneshot-warning" />
                  </div>
                  <div>
                    <PremiumTypography variant="h4">{frame.name}</PremiumTypography>
                    <PremiumTypography variant="caption" color="muted">
                      {personasService.getCategoryDisplay(frame.category)}
                    </PremiumTypography>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <PremiumBadge 
                    variant={personasService.getRarityBadgeVariant(frame.rarity)}
                  >
                    {frame.rarity}
                  </PremiumBadge>
                  {frame.isEquipped && (
                    <CheckCircle size={20} className="text-oneshot-success" />
                  )}
                  {!frame.isUnlocked && (
                    <Lock size={20} className="text-oneshot-text-muted" />
                  )}
                </div>
              </div>

              <PremiumTypography variant="body" color="muted" className="text-sm">
                {frame.description}
              </PremiumTypography>

              <div className="flex space-x-2">
                {frame.isUnlocked && !frame.isEquipped && (
                  <AnimatedButton
                    onClick={() => handleEquipItem('avatarFrame', frame.id)}
                    disabled={isProcessing}
                    size="sm"
                    className="flex-1"
                  >
                    <Plus size={16} className="mr-1" />
                    Equip
                  </AnimatedButton>
                )}
                
                <AnimatedButton
                  onClick={() => {
                    setSelectedItem(frame);
                    setShowDetailsModal(true);
                  }}
                  variant="outline"
                  size="sm"
                  className="flex-1"
                >
                  <Eye size={16} />
                </AnimatedButton>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderTitlesTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">Titles</PremiumTypography>
        <div className="flex items-center space-x-3">
          <PremiumBadge variant="info">
            {titles.length} Titles
          </PremiumBadge>
          <AnimatedButton onClick={loadDashboardData} variant="outline">
            <Refresh size={20} className="mr-2" />
            Refresh
          </AnimatedButton>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {titles.map((title) => (
          <GlassCard key={title.id} className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-oneshot-info/20 rounded-full flex items-center justify-center">
                    <TextAa size={24} className="text-oneshot-info" />
                  </div>
                  <div>
                    <PremiumTypography variant="h4">{title.name}</PremiumTypography>
                    <PremiumTypography variant="caption" color="muted">
                      {personasService.getCategoryDisplay(title.category)}
                    </PremiumTypography>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <PremiumBadge 
                    variant={personasService.getRarityBadgeVariant(title.rarity)}
                  >
                    {title.rarity}
                  </PremiumBadge>
                  {title.isEquipped && (
                    <CheckCircle size={20} className="text-oneshot-success" />
                  )}
                  {!title.isUnlocked && (
                    <Lock size={20} className="text-oneshot-text-muted" />
                  )}
                </div>
              </div>

              <PremiumTypography variant="body" color="muted" className="text-sm">
                {title.description}
              </PremiumTypography>

              <div className="flex space-x-2">
                {title.isUnlocked && !title.isEquipped && (
                  <AnimatedButton
                    onClick={() => handleEquipItem('title', title.id)}
                    disabled={isProcessing}
                    size="sm"
                    className="flex-1"
                  >
                    <Plus size={16} className="mr-1" />
                    Equip
                  </AnimatedButton>
                )}
                
                <AnimatedButton
                  onClick={() => {
                    setSelectedItem(title);
                    setShowDetailsModal(true);
                  }}
                  variant="outline"
                  size="sm"
                  className="flex-1"
                >
                  <Eye size={16} />
                </AnimatedButton>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderEmojisTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">Emoji Packs</PremiumTypography>
        <div className="flex items-center space-x-3">
          <PremiumBadge variant="info">
            {emojiPacks.length} Packs
          </PremiumBadge>
          <AnimatedButton onClick={loadDashboardData} variant="outline">
            <Refresh size={20} className="mr-2" />
            Refresh
          </AnimatedButton>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {emojiPacks.map((pack) => (
          <GlassCard key={pack.id} className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-oneshot-success/20 rounded-full flex items-center justify-center">
                    <Smiley size={24} className="text-oneshot-success" />
                  </div>
                  <div>
                    <PremiumTypography variant="h4">{pack.name}</PremiumTypography>
                    <PremiumTypography variant="caption" color="muted">
                      {personasService.getCategoryDisplay(pack.category)}
                    </PremiumTypography>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <PremiumBadge 
                    variant={personasService.getRarityBadgeVariant(pack.rarity)}
                  >
                    {pack.rarity}
                  </PremiumBadge>
                  {pack.isEquipped && (
                    <CheckCircle size={20} className="text-oneshot-success" />
                  )}
                  {!pack.isUnlocked && (
                    <Lock size={20} className="text-oneshot-text-muted" />
                  )}
                </div>
              </div>

              <PremiumTypography variant="body" color="muted" className="text-sm">
                {pack.description}
              </PremiumTypography>

              <div className="flex flex-wrap gap-2">
                {pack.emojis.slice(0, 6).map((emoji, index) => (
                  <span key={index} className="text-2xl">
                    {emoji.emoji}
                  </span>
                ))}
                {pack.emojis.length > 6 && (
                  <span className="text-sm text-oneshot-text-muted">
                    +{pack.emojis.length - 6} more
                  </span>
                )}
              </div>

              <div className="flex space-x-2">
                {pack.isUnlocked && !pack.isEquipped && (
                  <AnimatedButton
                    onClick={() => handleEquipItem('emojiPack', pack.id)}
                    disabled={isProcessing}
                    size="sm"
                    className="flex-1"
                  >
                    <Plus size={16} className="mr-1" />
                    Equip
                  </AnimatedButton>
                )}
                
                <AnimatedButton
                  onClick={() => {
                    setSelectedItem(pack);
                    setShowDetailsModal(true);
                  }}
                  variant="outline"
                  size="sm"
                  className="flex-1"
                >
                  <Eye size={16} />
                </AnimatedButton>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <PremiumLoadingSpinner size="lg" />
        <span className="ml-3 text-oneshot-text-muted">Loading personas...</span>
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
            { id: 'personas', label: 'Personas', icon: <User size={20} /> },
            { id: 'achievements', label: 'Achievements', icon: <Trophy size={20} /> },
            { id: 'frames', label: 'Frames', icon: <Frame size={20} /> },
            { id: 'titles', label: 'Titles', icon: <TextAa size={20} /> },
            { id: 'emojis', label: 'Emojis', icon: <Smiley size={20} /> }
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
          {activeTab === 'personas' && renderPersonasTab()}
          {activeTab === 'achievements' && renderAchievementsTab()}
          {activeTab === 'frames' && renderFramesTab()}
          {activeTab === 'titles' && renderTitlesTab()}
          {activeTab === 'emojis' && renderEmojisTab()}
        </motion.div>
      </AnimatePresence>

      {/* Details Modal */}
      <PremiumModal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        title={selectedItem?.name || 'Details'}
      >
        {selectedItem && (
          <div className="space-y-6">
            <div>
              <PremiumTypography variant="body" color="muted" className="mb-4">
                {selectedItem.description}
              </PremiumTypography>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <PremiumTypography variant="caption" color="muted">Category</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium">
                    {personasService.getCategoryDisplay(selectedItem.category)}
                  </PremiumTypography>
                </div>
                <div>
                  <PremiumTypography variant="caption" color="muted">Rarity</PremiumTypography>
                  <PremiumBadge 
                    variant={personasService.getRarityBadgeVariant(selectedItem.rarity)}
                  >
                    {selectedItem.rarity}
                  </PremiumBadge>
                </div>
              </div>
            </div>

            {selectedItem.unlockCondition && (
              <div>
                <PremiumTypography variant="caption" color="muted" className="block mb-2">
                  Unlock Condition
                </PremiumTypography>
                <PremiumTypography variant="body">
                  {personasService.getUnlockConditionDisplay(selectedItem.unlockCondition)}
                </PremiumTypography>
              </div>
            )}

            {selectedItem.specialEffects && (
              <div>
                <PremiumTypography variant="caption" color="muted" className="block mb-2">
                  Special Effects
                </PremiumTypography>
                <div className="flex flex-wrap gap-2">
                  {personasService.getSpecialEffectsDisplay(selectedItem.specialEffects).map((effect, index) => (
                    <PremiumBadge key={index} variant="outline">
                      {effect}
                    </PremiumBadge>
                  ))}
                </div>
              </div>
            )}

            <AnimatedButton
              onClick={() => setShowDetailsModal(false)}
              className="w-full"
            >
              <CheckCircle size={20} className="mr-2" />
              Close
            </AnimatedButton>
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

export default PersonasDashboard;

