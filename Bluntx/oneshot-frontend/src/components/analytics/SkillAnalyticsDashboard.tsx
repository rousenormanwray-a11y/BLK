import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Target, 
  ChartBar, 
  Eye, 
  Download, 
  ArrowsClockwise, 
  User, 
  TrendUp, 
  TrendDown, 
  CheckCircle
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
  skillAnalyticsService, 
  ShotAnalysis, 
  OpponentAnalysis,
  SkillMetrics,
  MatchAnalysis,
  HeatmapData
} from '../../services/skillAnalyticsService';

interface SkillAnalyticsDashboardProps {
  className?: string;
}

const SkillAnalyticsDashboard: React.FC<SkillAnalyticsDashboardProps> = ({
  className = ''
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'heatmap' | 'opponents' | 'matches' | 'export'>('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Data states
  const [shotAnalysis, setShotAnalysis] = useState<ShotAnalysis | null>(null);
  const [skillMetrics, setSkillMetrics] = useState<SkillMetrics | null>(null);
  const [opponentAnalysis, setOpponentAnalysis] = useState<OpponentAnalysis[]>([]);
  const [matchAnalysis, setMatchAnalysis] = useState<MatchAnalysis[]>([]);
  const [heatmapData, setHeatmapData] = useState<HeatmapData[]>([]);
  
  // Modal states
  const [showExportModal, setShowExportModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Export states
  const [exportOptions, setExportOptions] = useState({
    format: 'pdf',
    dateRange: {
      start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      end: new Date().toISOString().split('T')[0]
    },
    includeHeatmaps: true,
    includeOpponentAnalysis: true,
    includeRecommendations: true,
    includeRawData: false
  });

  // Load data
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    setError('');

    try {
      const [shotData, metricsData, opponentsData, matchesData, heatmapInfo] = await Promise.all([
        skillAnalyticsService.getShotAnalysis(),
        skillAnalyticsService.getSkillMetrics(),
        skillAnalyticsService.getAllOpponentsAnalysis(),
        skillAnalyticsService.getAllMatchesAnalysis({ limit: 10 }),
        skillAnalyticsService.getHeatmapData()
      ]);

      setShotAnalysis(shotData);
      setSkillMetrics(metricsData);
      setOpponentAnalysis(opponentsData);
      setMatchAnalysis(matchesData.matches);
      setHeatmapData(heatmapInfo);
    } catch (error) {
      console.error('Dashboard data load error:', error);
      setError('Failed to load analytics data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = async () => {
    setIsProcessing(true);
    setError('');

    try {
      const result = await skillAnalyticsService.exportAnalytics(exportOptions);

      if (result.success && result.downloadUrl) {
        // Trigger download
        const link = document.createElement('a');
        link.href = result.downloadUrl;
        link.download = `skill-analytics-${exportOptions.format}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        alert('Analytics exported successfully!');
        setShowExportModal(false);
      } else {
        setError(result.message || 'Failed to export analytics');
      }
    } catch (error) {
      console.error('Export error:', error);
      setError('Failed to export analytics');
    } finally {
      setIsProcessing(false);
    }
  };

  const renderOverviewTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">ShotLab Pro Analytics</PremiumTypography>

      {/* Skill Metrics */}
      {skillMetrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Overall Rating</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-primary">
                  {skillMetrics.overallRating}/100
                </PremiumTypography>
              </div>
              <Target size={32} className="text-oneshot-primary" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Accuracy</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-success">
                  {skillAnalyticsService.formatPercentage(skillMetrics.accuracy)}
                </PremiumTypography>
              </div>
              <Target size={32} className="text-oneshot-success" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Consistency</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-warning">
                  {skillAnalyticsService.formatPercentage(skillMetrics.consistency)}
                </PremiumTypography>
              </div>
              <ChartBar size={32} className="text-oneshot-warning" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Improvement</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-info">
                  {skillAnalyticsService.formatPercentage(skillMetrics.improvementRate)}
                </PremiumTypography>
              </div>
              {skillMetrics.improvementRate > 0 ? (
                <TrendUp size={32} className="text-oneshot-success" />
              ) : (
                <TrendDown size={32} className="text-oneshot-danger" />
              )}
            </div>
          </GlassCard>
        </div>
      )}

      {/* Shot Analysis Summary */}
      {shotAnalysis && (
        <GlassCard className="p-6">
          <PremiumTypography variant="h4" className="mb-4">Shot Analysis Summary</PremiumTypography>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <PremiumTypography variant="h5" className="mb-3">Total Shots</PremiumTypography>
              <PremiumTypography variant="h3" className="text-oneshot-primary">
                {shotAnalysis.totalShots}
              </PremiumTypography>
            </div>

            <div>
              <PremiumTypography variant="h5" className="mb-3">Success Rate</PremiumTypography>
              <PremiumTypography variant="h3" className="text-oneshot-success">
                {skillAnalyticsService.formatPercentage(shotAnalysis.successRate)}
              </PremiumTypography>
            </div>

            <div>
              <PremiumTypography variant="h5" className="mb-3">Average Power</PremiumTypography>
              <PremiumTypography variant="h3" className="text-oneshot-warning">
                {Math.round(shotAnalysis.averagePower)}/100
              </PremiumTypography>
            </div>
          </div>
        </GlassCard>
      )}

      {/* Strengths & Improvements */}
      {shotAnalysis && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <GlassCard className="p-6">
            <PremiumTypography variant="h4" className="mb-4">Strengths</PremiumTypography>
            <div className="space-y-2">
              {shotAnalysis.strengths.map((strength, index) => (
                <div key={index} className="flex items-start space-x-2">
                  <CheckCircle size={16} className="text-oneshot-success mt-0.5" />
                  <PremiumTypography variant="body" className="text-sm">
                    {strength}
                  </PremiumTypography>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <PremiumTypography variant="h4" className="mb-4">Improvement Areas</PremiumTypography>
            <div className="space-y-2">
              {shotAnalysis.improvementAreas.map((area, index) => (
                <div key={index} className="flex items-start space-x-2">
                  <Target size={16} className="text-oneshot-warning mt-0.5" />
                  <PremiumTypography variant="body" className="text-sm">
                    {area}
                  </PremiumTypography>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      )}

      {/* Recommendations */}
      {shotAnalysis && shotAnalysis.recommendations.length > 0 && (
        <GlassCard className="p-6">
          <PremiumTypography variant="h4" className="mb-4">Recommendations</PremiumTypography>
          <div className="space-y-2">
            {shotAnalysis.recommendations.map((recommendation, index) => (
              <div key={index} className="flex items-start space-x-2">
                <Target size={16} className="text-oneshot-info mt-0.5" />
                <PremiumTypography variant="body" className="text-sm">
                  {recommendation}
                </PremiumTypography>
              </div>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  );

  const renderHeatmapTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">Shot Heatmap</PremiumTypography>
        <AnimatedButton onClick={loadDashboardData} variant="outline">
          <Refresh size={20} className="mr-2" />
          Refresh
        </AnimatedButton>
      </div>

      <GlassCard className="p-6">
        <div className="relative bg-green-900 rounded-lg overflow-hidden" style={{ aspectRatio: '2/1' }}>
          {/* Pool table representation */}
          <div className="absolute inset-4 bg-green-700 rounded border-4 border-yellow-600">
            {/* Heatmap overlay */}
            {heatmapData.map((point, index) => (
              <div
                key={index}
                className="absolute w-4 h-4 rounded-full opacity-60"
                style={{
                  left: `${point.position.x}%`,
                  top: `${point.position.y}%`,
                  backgroundColor: skillAnalyticsService.getHeatmapColor(point.intensity),
                  transform: 'translate(-50%, -50%)'
                }}
                title={`Success Rate: ${skillAnalyticsService.formatPercentage(point.successRate)}`}
              />
            ))}
          </div>
          
          {/* Legend */}
          <div className="absolute bottom-4 right-4 bg-black bg-opacity-60 rounded p-2">
            <PremiumTypography variant="caption" className="text-white block mb-1">
              Shot Intensity
            </PremiumTypography>
            <div className="flex space-x-1">
              {[0, 25, 50, 75, 100].map((intensity) => (
                <div
                  key={intensity}
                  className="w-4 h-4 rounded"
                  style={{ backgroundColor: skillAnalyticsService.getHeatmapColor(intensity) }}
                  title={`${intensity}%`}
                />
              ))}
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Heatmap Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassCard className="p-6">
          <PremiumTypography variant="h4" className="mb-2">Hottest Zone</PremiumTypography>
          <PremiumTypography variant="body" color="muted">
            Center table area with 85% success rate
          </PremiumTypography>
        </GlassCard>

        <GlassCard className="p-6">
          <PremiumTypography variant="h4" className="mb-2">Cold Zone</PremiumTypography>
          <PremiumTypography variant="body" color="muted">
            Corner pockets with 45% success rate
          </PremiumTypography>
        </GlassCard>

        <GlassCard className="p-6">
          <PremiumTypography variant="h4" className="mb-2">Most Shots</PremiumTypography>
          <PremiumTypography variant="body" color="muted">
            Break area with 150+ shots recorded
          </PremiumTypography>
        </GlassCard>
      </div>
    </div>
  );

  const renderOpponentsTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">Opponent Analysis</PremiumTypography>
        <div className="flex items-center space-x-3">
          <PremiumBadge variant="info">
            {opponentAnalysis.length} Opponents
          </PremiumBadge>
          <AnimatedButton onClick={loadDashboardData} variant="outline">
            <Refresh size={20} className="mr-2" />
            Refresh
          </AnimatedButton>
        </div>
      </div>

      <div className="space-y-4">
        {opponentAnalysis.map((opponent) => (
          <GlassCard key={opponent.opponentId} className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                    <User size={24} className="text-oneshot-primary" />
                  </div>
                  <div>
                    <PremiumTypography variant="h4">{opponent.opponentName}</PremiumTypography>
                    <PremiumTypography variant="caption" color="muted">
                      {opponent.matchCount} matches played
                    </PremiumTypography>
                  </div>
                </div>
                
                <div className="text-right">
                  <PremiumTypography variant="h4" className="text-oneshot-primary">
                    {skillAnalyticsService.formatPercentage(opponent.winRate)}
                  </PremiumTypography>
                  <PremiumTypography variant="caption" color="muted">
                    Win Rate
                  </PremiumTypography>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <PremiumTypography variant="caption" color="muted">Wins</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium text-oneshot-success">
                    {opponent.headToHead.wins}
                  </PremiumTypography>
                </div>
                <div>
                  <PremiumTypography variant="caption" color="muted">Losses</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium text-oneshot-danger">
                    {opponent.headToHead.losses}
                  </PremiumTypography>
                </div>
                <div>
                  <PremiumTypography variant="caption" color="muted">Draws</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium text-oneshot-warning">
                    {opponent.headToHead.draws}
                  </PremiumTypography>
                </div>
              </div>

              <div className="flex space-x-2">
                <AnimatedButton
                  onClick={() => {
                    setSelectedItem(opponent);
                    setShowDetailsModal(true);
                  }}
                  variant="outline"
                  size="sm"
                  className="flex-1"
                >
                  <Eye size={16} className="mr-1" />
                  View Details
                </AnimatedButton>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderMatchesTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">Match Analysis</PremiumTypography>
        <div className="flex items-center space-x-3">
          <PremiumBadge variant="info">
            {matchAnalysis.length} Matches
          </PremiumBadge>
          <AnimatedButton onClick={loadDashboardData} variant="outline">
            <Refresh size={20} className="mr-2" />
            Refresh
          </AnimatedButton>
        </div>
      </div>

      <div className="space-y-4">
        {matchAnalysis.map((match) => (
          <GlassCard key={match.matchId} className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <PremiumTypography variant="h4">vs {match.opponentName}</PremiumTypography>
                  <PremiumTypography variant="caption" color="muted">
                    {new Date(match.date).toLocaleDateString()}
                  </PremiumTypography>
                </div>
                
                <div className="text-right">
                  <PremiumBadge 
                    variant={match.result === 'win' ? 'success' : match.result === 'loss' ? 'danger' : 'warning'}
                  >
                    {match.result.toUpperCase()}
                  </PremiumBadge>
                  <PremiumTypography variant="body" className="mt-1">
                    {match.score.player} - {match.score.opponent}
                  </PremiumTypography>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-4 text-sm">
                <div>
                  <PremiumTypography variant="caption" color="muted">Duration</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium">
                    {skillAnalyticsService.formatDuration(match.duration)}
                  </PremiumTypography>
                </div>
                <div>
                  <PremiumTypography variant="caption" color="muted">Shots</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium">
                    {match.shotCount}
                  </PremiumTypography>
                </div>
                <div>
                  <PremiumTypography variant="caption" color="muted">Success Rate</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium">
                    {skillAnalyticsService.formatPercentage(match.successRate)}
                  </PremiumTypography>
                </div>
                <div>
                  <PremiumTypography variant="caption" color="muted">Rating</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium">
                    {match.performanceRating}/100
                  </PremiumTypography>
                </div>
              </div>

              <div className="flex space-x-2">
                <AnimatedButton
                  onClick={() => {
                    setSelectedItem(match);
                    setShowDetailsModal(true);
                  }}
                  variant="outline"
                  size="sm"
                  className="flex-1"
                >
                  <Eye size={16} className="mr-1" />
                  View Analysis
                </AnimatedButton>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderExportTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">Export Analytics</PremiumTypography>

      <GlassCard className="p-6">
        <PremiumTypography variant="h4" className="mb-4">Export Options</PremiumTypography>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Format</label>
            <select
              value={exportOptions.format}
              onChange={(e) => setExportOptions(prev => ({ ...prev, format: e.target.value }))}
              className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
            >
              {skillAnalyticsService.getAvailableExportFormats().map((format) => (
                <option key={format.value} value={format.value}>
                  {format.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Start Date</label>
              <input
                type="date"
                value={exportOptions.dateRange.start}
                onChange={(e) => setExportOptions(prev => ({ 
                  ...prev, 
                  dateRange: { ...prev.dateRange, start: e.target.value }
                }))}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">End Date</label>
              <input
                type="date"
                value={exportOptions.dateRange.end}
                onChange={(e) => setExportOptions(prev => ({ 
                  ...prev, 
                  dateRange: { ...prev.dateRange, end: e.target.value }
                }))}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={exportOptions.includeHeatmaps}
                onChange={(e) => setExportOptions(prev => ({ ...prev, includeHeatmaps: e.target.checked }))}
                className="rounded border-oneshot-border"
              />
              <span className="text-sm">Include Heatmaps</span>
            </label>

            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={exportOptions.includeOpponentAnalysis}
                onChange={(e) => setExportOptions(prev => ({ ...prev, includeOpponentAnalysis: e.target.checked }))}
                className="rounded border-oneshot-border"
              />
              <span className="text-sm">Include Opponent Analysis</span>
            </label>

            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={exportOptions.includeRecommendations}
                onChange={(e) => setExportOptions(prev => ({ ...prev, includeRecommendations: e.target.checked }))}
                className="rounded border-oneshot-border"
              />
              <span className="text-sm">Include Recommendations</span>
            </label>

            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={exportOptions.includeRawData}
                onChange={(e) => setExportOptions(prev => ({ ...prev, includeRawData: e.target.checked }))}
                className="rounded border-oneshot-border"
              />
              <span className="text-sm">Include Raw Data</span>
            </label>
          </div>
        </div>

        <AnimatedButton
          onClick={() => setShowExportModal(true)}
          className="w-full mt-6"
        >
          <Download size={20} className="mr-2" />
          Export Analytics
        </AnimatedButton>
      </GlassCard>
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <PremiumLoadingSpinner size="lg" />
        <span className="ml-3 text-oneshot-text-muted">Loading analytics...</span>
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
            { id: 'heatmap', label: 'Heatmap', icon: <Target size={20} /> },
            { id: 'opponents', label: 'Opponents', icon: <User size={20} /> },
            { id: 'matches', label: 'Matches', icon: <CheckCircle size={20} /> },
            { id: 'export', label: 'Export', icon: <Download size={20} /> }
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
          {activeTab === 'heatmap' && renderHeatmapTab()}
          {activeTab === 'opponents' && renderOpponentsTab()}
          {activeTab === 'matches' && renderMatchesTab()}
          {activeTab === 'export' && renderExportTab()}
        </motion.div>
      </AnimatePresence>

      {/* Export Modal */}
      <PremiumModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        title="Confirm Export"
      >
        <div className="space-y-6">
          <PremiumTypography variant="body" color="muted">
            Export your skill analytics data in {exportOptions.format.toUpperCase()} format?
          </PremiumTypography>

          <div className="flex space-x-3">
            <AnimatedButton
              onClick={handleExport}
              disabled={isProcessing}
              className="flex-1"
            >
              {isProcessing ? (
                <>
                  <PremiumLoadingSpinner size="sm" className="mr-2" />
                  Exporting...
                </>
              ) : (
                <>
                  <Download size={20} className="mr-2" />
                  Export
                </>
              )}
            </AnimatedButton>
            
            <AnimatedButton
              onClick={() => setShowExportModal(false)}
              variant="outline"
              className="flex-1"
            >
              Cancel
            </AnimatedButton>
          </div>
        </div>
      </PremiumModal>

      {/* Details Modal */}
      <PremiumModal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        title="Details"
      >
        {selectedItem && (
          <div className="space-y-6">
            <PremiumTypography variant="body" color="muted">
              Detailed analysis information would be displayed here.
            </PremiumTypography>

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

export default SkillAnalyticsDashboard;

