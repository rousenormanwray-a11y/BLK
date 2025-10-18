import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Clock, Eye, Circle, XCircle, Star, Play, Palette, ChartLine, Flag, Gear, MapPin, Calendar, Rocket } from 'phosphor-react';
import { GlassCard, AnimatedButton } from './index';

interface RoadmapItem {
  id: string;
  title: string;
  description: string;
  category: 'icons' | 'animations' | 'themes' | 'performance' | 'accessibility' | 'cultural' | 'infrastructure' | 'analytics';
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'planned' | 'in-progress' | 'review' | 'completed' | 'cancelled';
  quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  year: number;
  estimatedEffort: 'small' | 'medium' | 'large' | 'epic';
  dependencies: string[];
  tags: string[];
  progress: number;
  assignee?: string;
  createdAt: number;
  updatedAt: number;
}

interface RoadmapContextType {
  roadmap: RoadmapItem[];
  addRoadmapItem: (item: Omit<RoadmapItem, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateRoadmapItem: (id: string, updates: Partial<RoadmapItem>) => void;
  getRoadmapByQuarter: (quarter: string, year: number) => RoadmapItem[];
  getRoadmapByCategory: (category: string) => RoadmapItem[];
  getRoadmapStats: () => any;
}

const roadmapData: RoadmapItem[] = [
  // Q1 2024 - Foundation
  {
    id: 'foundation-1',
    title: 'Premium Icon System Foundation',
    description: 'Establish the core premium icon system with basic variants and Nigerian cultural elements',
    category: 'icons',
    priority: 'critical',
    status: 'completed',
    quarter: 'Q1',
    year: 2024,
    estimatedEffort: 'epic',
    dependencies: [],
    tags: ['foundation', 'icons', 'nigerian'],
    progress: 100,
    createdAt: Date.now() - 90 * 24 * 60 * 60 * 1000,
    updatedAt: Date.now() - 30 * 24 * 60 * 60 * 1000
  },
  {
    id: 'foundation-2',
    title: 'Nigerian Cultural Integration',
    description: 'Integrate Nigerian flag colors, Ankara patterns, and cultural context throughout the system',
    category: 'cultural',
    priority: 'high',
    status: 'completed',
    quarter: 'Q1',
    year: 2024,
    estimatedEffort: 'large',
    dependencies: ['foundation-1'],
    tags: ['cultural', 'nigerian', 'design'],
    progress: 100,
    createdAt: Date.now() - 85 * 24 * 60 * 60 * 1000,
    updatedAt: Date.now() - 25 * 24 * 60 * 60 * 1000
  },
  {
    id: 'foundation-3',
    title: 'Performance Optimization',
    description: 'Implement lazy loading, memoization, and bundle optimization for premium icons',
    category: 'performance',
    priority: 'high',
    status: 'completed',
    quarter: 'Q1',
    year: 2024,
    estimatedEffort: 'large',
    dependencies: ['foundation-1'],
    tags: ['performance', 'optimization', 'bundle'],
    progress: 100,
    createdAt: Date.now() - 80 * 24 * 60 * 60 * 1000,
    updatedAt: Date.now() - 20 * 24 * 60 * 60 * 1000
  },

  // Q2 2024 - Enhancement
  {
    id: 'enhancement-1',
    title: 'Advanced Animation System',
    description: 'Create sophisticated animation presets and micro-interactions for premium icons',
    category: 'animations',
    priority: 'medium',
    status: 'completed',
    quarter: 'Q2',
    year: 2024,
    estimatedEffort: 'medium',
    dependencies: ['foundation-1'],
    tags: ['animations', 'micro-interactions', 'framer-motion'],
    progress: 100,
    createdAt: Date.now() - 60 * 24 * 60 * 60 * 1000,
    updatedAt: Date.now() - 10 * 24 * 60 * 60 * 1000
  },
  {
    id: 'enhancement-2',
    title: 'Comprehensive Testing Suite',
    description: 'Build automated testing for accessibility, performance, and visual regression',
    category: 'infrastructure',
    priority: 'high',
    status: 'completed',
    quarter: 'Q2',
    year: 2024,
    estimatedEffort: 'large',
    dependencies: ['foundation-3'],
    tags: ['testing', 'accessibility', 'automation'],
    progress: 100,
    createdAt: Date.now() - 55 * 24 * 60 * 60 * 1000,
    updatedAt: Date.now() - 5 * 24 * 60 * 60 * 1000
  },
  {
    id: 'enhancement-3',
    title: 'CI/CD Pipeline',
    description: 'Set up automated CI/CD pipeline with quality gates and deployment automation',
    category: 'infrastructure',
    priority: 'high',
    status: 'completed',
    quarter: 'Q2',
    year: 2024,
    estimatedEffort: 'large',
    dependencies: ['enhancement-2'],
    tags: ['ci-cd', 'automation', 'deployment'],
    progress: 100,
    createdAt: Date.now() - 50 * 24 * 60 * 60 * 1000,
    updatedAt: Date.now() - 2 * 24 * 60 * 60 * 1000
  },

  // Q3 2024 - Analytics & Monitoring
  {
    id: 'analytics-1',
    title: 'Performance Monitoring System',
    description: 'Implement real-time performance monitoring and alerting for premium icons',
    category: 'analytics',
    priority: 'medium',
    status: 'completed',
    quarter: 'Q3',
    year: 2024,
    estimatedEffort: 'medium',
    dependencies: ['enhancement-3'],
    tags: ['monitoring', 'performance', 'alerts'],
    progress: 100,
    createdAt: Date.now() - 30 * 24 * 60 * 60 * 1000,
    updatedAt: Date.now() - 1 * 24 * 60 * 60 * 1000
  },
  {
    id: 'analytics-2',
    title: 'User Analytics Dashboard',
    description: 'Create comprehensive analytics dashboard for tracking user engagement and icon usage',
    category: 'analytics',
    priority: 'medium',
    status: 'completed',
    quarter: 'Q3',
    year: 2024,
    estimatedEffort: 'medium',
    dependencies: ['analytics-1'],
    tags: ['analytics', 'dashboard', 'user-engagement'],
    progress: 100,
    createdAt: Date.now() - 25 * 24 * 60 * 60 * 1000,
    updatedAt: Date.now()
  },
  {
    id: 'feedback-1',
    title: 'Feedback System',
    description: 'Build comprehensive feedback system for user suggestions and bug reports',
    category: 'infrastructure',
    priority: 'medium',
    status: 'in-progress',
    quarter: 'Q3',
    year: 2024,
    estimatedEffort: 'medium',
    dependencies: ['analytics-2'],
    tags: ['feedback', 'user-input', 'improvement'],
    progress: 80,
    createdAt: Date.now() - 20 * 24 * 60 * 60 * 1000,
    updatedAt: Date.now()
  },

  // Q4 2024 - Future Enhancements
  {
    id: 'future-1',
    title: 'Advanced Theme System',
    description: 'Implement dynamic theme switching with light/dark modes and custom color schemes',
    category: 'themes',
    priority: 'medium',
    status: 'planned',
    quarter: 'Q4',
    year: 2024,
    estimatedEffort: 'large',
    dependencies: ['feedback-1'],
    tags: ['themes', 'dark-mode', 'customization'],
    progress: 0,
    createdAt: Date.now() - 10 * 24 * 60 * 60 * 1000,
    updatedAt: Date.now() - 10 * 24 * 60 * 60 * 1000
  },
  {
    id: 'future-2',
    title: 'Enhanced Confetti System',
    description: 'Create advanced confetti animations with Nigerian cultural elements and customization',
    category: 'animations',
    priority: 'low',
    status: 'planned',
    quarter: 'Q4',
    year: 2024,
    estimatedEffort: 'medium',
    dependencies: ['future-1'],
    tags: ['confetti', 'celebrations', 'nigerian'],
    progress: 0,
    createdAt: Date.now() - 8 * 24 * 60 * 60 * 1000,
    updatedAt: Date.now() - 8 * 24 * 60 * 60 * 1000
  },
  {
    id: 'future-3',
    title: 'Versioning System',
    description: 'Implement semantic versioning and backward compatibility for premium icons',
    category: 'infrastructure',
    priority: 'medium',
    status: 'planned',
    quarter: 'Q4',
    year: 2024,
    estimatedEffort: 'large',
    dependencies: ['future-2'],
    tags: ['versioning', 'compatibility', 'semantic'],
    progress: 0,
    createdAt: Date.now() - 6 * 24 * 60 * 60 * 1000,
    updatedAt: Date.now() - 6 * 24 * 60 * 60 * 1000
  },

  // Q1 2025 - Innovation
  {
    id: 'innovation-1',
    title: 'AI-Powered Icon Generation',
    description: 'Explore AI-generated icons with Nigerian cultural context and user preferences',
    category: 'icons',
    priority: 'low',
    status: 'planned',
    quarter: 'Q1',
    year: 2025,
    estimatedEffort: 'epic',
    dependencies: ['future-3'],
    tags: ['ai', 'generation', 'innovation', 'nigerian'],
    progress: 0,
    createdAt: Date.now() - 4 * 24 * 60 * 60 * 1000,
    updatedAt: Date.now() - 4 * 24 * 60 * 60 * 1000
  },
  {
    id: 'innovation-2',
    title: 'Voice-Controlled Themes',
    description: 'Implement voice commands for theme switching and customization',
    category: 'accessibility',
    priority: 'low',
    status: 'planned',
    quarter: 'Q1',
    year: 2025,
    estimatedEffort: 'large',
    dependencies: ['innovation-1'],
    tags: ['voice', 'accessibility', 'innovation'],
    progress: 0,
    createdAt: Date.now() - 2 * 24 * 60 * 60 * 1000,
    updatedAt: Date.now() - 2 * 24 * 60 * 60 * 1000
  },
  {
    id: 'innovation-3',
    title: 'Collaborative Design System',
    description: 'Build collaborative tools for designers to contribute to the premium icon system',
    category: 'infrastructure',
    priority: 'low',
    status: 'planned',
    quarter: 'Q1',
    year: 2025,
    estimatedEffort: 'epic',
    dependencies: ['innovation-2'],
    tags: ['collaboration', 'design', 'community'],
    progress: 0,
    createdAt: Date.now(),
    updatedAt: Date.now()
  }
];

const PremiumIconRoadmap: React.FC = () => {
  const [selectedQuarter, setSelectedQuarter] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'timeline' | 'kanban'>('timeline');

  const filteredRoadmap = roadmapData.filter(item => {
    if (selectedQuarter !== 'all' && item.quarter !== selectedQuarter) return false;
    if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
    if (selectedStatus !== 'all' && item.status !== selectedStatus) return false;
    return true;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle size={16} className="text-green-400" />;
      case 'in-progress': return <Clock size={16} className="text-blue-400" />;
      case 'review': return <Eye size={16} className="text-yellow-400" />;
      case 'planned': return <Circle size={16} className="text-gray-400" />;
      case 'cancelled': return <XCircle size={16} className="text-red-400" />;
      default: return <Circle size={16} className="text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-400 bg-green-400/10 border-green-400/30';
      case 'in-progress': return 'text-blue-400 bg-blue-400/10 border-blue-400/30';
      case 'review': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30';
      case 'planned': return 'text-gray-400 bg-gray-400/10 border-gray-400/30';
      case 'cancelled': return 'text-red-400 bg-red-400/10 border-red-400/30';
      default: return 'text-gray-400 bg-gray-400/10 border-gray-400/30';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'text-red-400';
      case 'high': return 'text-orange-400';
      case 'medium': return 'text-yellow-400';
      case 'low': return 'text-green-400';
      default: return 'text-gray-400';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'icons': return <Star size={16} className="text-oneshot-primary" />;
      case 'animations': return <Play size={16} className="text-oneshot-accent" />;
      case 'themes': return <Palette size={16} className="text-blue-400" />;
      case 'performance': return <ChartLine size={16} className="text-green-400" />;
      case 'accessibility': return <Eye size={16} className="text-purple-400" />;
      case 'cultural': return <Flag size={16} className="text-oneshot-primary" />;
      case 'infrastructure': return <Gear size={16} className="text-gray-400" />;
      case 'analytics': return <ChartLine size={16} className="text-oneshot-accent" />;
      default: return <Circle size={16} className="text-gray-400" />;
    }
  };

  const getEffortSize = (effort: string) => {
    switch (effort) {
      case 'small': return 'w-2 h-2';
      case 'medium': return 'w-3 h-3';
      case 'large': return 'w-4 h-4';
      case 'epic': return 'w-5 h-5';
      default: return 'w-2 h-2';
    }
  };

  const getEffortColor = (effort: string) => {
    switch (effort) {
      case 'small': return 'bg-green-400';
      case 'medium': return 'bg-yellow-400';
      case 'large': return 'bg-orange-400';
      case 'epic': return 'bg-red-400';
      default: return 'bg-gray-400';
    }
  };

  const roadmapStats = {
    total: roadmapData.length,
    completed: roadmapData.filter(item => item.status === 'completed').length,
    inProgress: roadmapData.filter(item => item.status === 'in-progress').length,
    planned: roadmapData.filter(item => item.status === 'planned').length,
    byQuarter: roadmapData.reduce((acc, item) => {
      const key = `${item.quarter} ${item.year}`;
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {} as Record<string, number>),
    byCategory: roadmapData.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold font-display flex items-center gap-2">
          <MapPin size={28} className="text-oneshot-primary" />
          Premium UI Roadmap
        </h2>
        <div className="flex gap-2">
          <AnimatedButton
            variant={viewMode === 'timeline' ? 'primary' : 'secondary'}
            onClick={() => setViewMode('timeline')}
            size="sm"
          >
            Timeline
          </AnimatedButton>
          <AnimatedButton
            variant={viewMode === 'kanban' ? 'primary' : 'secondary'}
            onClick={() => setViewMode('kanban')}
            size="sm"
          >
            Kanban
          </AnimatedButton>
        </div>
      </div>

      {/* Stats */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-bold mb-4 font-display">Roadmap Statistics</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-oneshot-card/30 rounded-lg">
            <h4 className="text-2xl font-bold text-oneshot-primary">{roadmapStats.total}</h4>
            <p className="text-sm text-oneshot-text-muted">Total Items</p>
          </div>
          <div className="text-center p-4 bg-oneshot-card/30 rounded-lg">
            <h4 className="text-2xl font-bold text-green-400">{roadmapStats.completed}</h4>
            <p className="text-sm text-oneshot-text-muted">Completed</p>
          </div>
          <div className="text-center p-4 bg-oneshot-card/30 rounded-lg">
            <h4 className="text-2xl font-bold text-blue-400">{roadmapStats.inProgress}</h4>
            <p className="text-sm text-oneshot-text-muted">In Progress</p>
          </div>
          <div className="text-center p-4 bg-oneshot-card/30 rounded-lg">
            <h4 className="text-2xl font-bold text-gray-400">{roadmapStats.planned}</h4>
            <p className="text-sm text-oneshot-text-muted">Planned</p>
          </div>
        </div>
      </GlassCard>

      {/* Filters */}
      <GlassCard className="p-4">
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="block text-sm font-medium text-oneshot-text mb-1">Quarter</label>
            <select
              value={selectedQuarter}
              onChange={(e) => setSelectedQuarter(e.target.value)}
              className="p-2 bg-oneshot-card border border-oneshot-border-light rounded text-oneshot-text"
            >
              <option value="all">All Quarters</option>
              <option value="Q1">Q1 2024</option>
              <option value="Q2">Q2 2024</option>
              <option value="Q3">Q3 2024</option>
              <option value="Q4">Q4 2024</option>
              <option value="Q1">Q1 2025</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-oneshot-text mb-1">Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="p-2 bg-oneshot-card border border-oneshot-border-light rounded text-oneshot-text"
            >
              <option value="all">All Categories</option>
              <option value="icons">Icons</option>
              <option value="animations">Animations</option>
              <option value="themes">Themes</option>
              <option value="performance">Performance</option>
              <option value="accessibility">Accessibility</option>
              <option value="cultural">Cultural</option>
              <option value="infrastructure">Infrastructure</option>
              <option value="analytics">Analytics</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-oneshot-text mb-1">Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="p-2 bg-oneshot-card border border-oneshot-border-light rounded text-oneshot-text"
            >
              <option value="all">All Status</option>
              <option value="completed">Completed</option>
              <option value="in-progress">In Progress</option>
              <option value="review">Review</option>
              <option value="planned">Planned</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </GlassCard>

      {/* Roadmap Items */}
      <div className="space-y-4">
        {filteredRoadmap.map((item) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <GlassCard className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  {getCategoryIcon(item.category)}
                  <div>
                    <h4 className="font-bold text-oneshot-text">{item.title}</h4>
                    <div className="flex items-center gap-2 text-sm text-oneshot-text-muted">
                      <span className="capitalize">{item.category}</span>
                      <span>•</span>
                      <span className={`capitalize ${getPriorityColor(item.priority)}`}>
                        {item.priority}
                      </span>
                      <span>•</span>
                      <span>{item.quarter} {item.year}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(item.status)}`}>
                    {getStatusIcon(item.status)}
                    <span className="ml-1 capitalize">{item.status}</span>
                  </span>
                  <div className={`${getEffortSize(item.estimatedEffort)} ${getEffortColor(item.estimatedEffort)} rounded-full`} 
                       title={`${item.estimatedEffort} effort`} />
                </div>
              </div>

              <p className="text-oneshot-text-muted mb-4">{item.description}</p>

              {/* Progress Bar */}
              {item.status === 'in-progress' && (
                <div className="mb-4">
                  <div className="flex items-center justify-between text-sm text-oneshot-text-muted mb-1">
                    <span>Progress</span>
                    <span>{item.progress}%</span>
                  </div>
                  <div className="w-full bg-oneshot-bg rounded-full h-2">
                    <div 
                      className="bg-oneshot-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Tags */}
              <div className="flex flex-wrap gap-2 mb-4">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-1 bg-oneshot-primary/10 text-oneshot-primary text-xs rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Dependencies */}
              {item.dependencies.length > 0 && (
                <div className="mb-4">
                  <h5 className="text-sm font-medium text-oneshot-text mb-2">Dependencies:</h5>
                  <div className="flex flex-wrap gap-2">
                    {item.dependencies.map((dep) => (
                      <span
                        key={dep}
                        className="px-2 py-1 bg-oneshot-card/50 text-oneshot-text-muted text-xs rounded border border-oneshot-border-light"
                      >
                        {dep}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between text-sm text-oneshot-text-muted">
                <span className="flex items-center gap-1">
                  <Calendar size={16} />
                  Created {new Date(item.createdAt).toLocaleDateString()}
                </span>
                <span className="flex items-center gap-1">
                  <Clock size={16} />
                  Updated {new Date(item.updatedAt).toLocaleDateString()}
                </span>
              </div>
            </GlassCard>
          </motion.div>
        ))}
      </div>

      {/* Future Vision */}
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold mb-4 font-display flex items-center gap-2">
          <Rocket size={24} className="text-oneshot-primary" />
          Future Vision
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-bold text-oneshot-text mb-2">Short Term (Q4 2024)</h4>
            <ul className="space-y-2 text-sm text-oneshot-text-muted">
              <li>• Advanced theme system with light/dark modes</li>
              <li>• Enhanced confetti animations with Nigerian elements</li>
              <li>• Semantic versioning and backward compatibility</li>
              <li>• Comprehensive feedback system</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-oneshot-text mb-2">Long Term (2025+)</h4>
            <ul className="space-y-2 text-sm text-oneshot-text-muted">
              <li>• AI-powered icon generation with cultural context</li>
              <li>• Voice-controlled theme switching</li>
              <li>• Collaborative design system for community contributions</li>
              <li>• Advanced accessibility features</li>
            </ul>
          </div>
        </div>
      </GlassCard>
    </div>
  );
};

export default PremiumIconRoadmap;
