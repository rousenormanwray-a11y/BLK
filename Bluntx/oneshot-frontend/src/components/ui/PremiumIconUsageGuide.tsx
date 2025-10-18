import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Code, Play, Gear, Info, Lightbulb, Check, Copy } from 'phosphor-react';
import { GlassCard, AnimatedButton } from './index';
import { OptimizedPremiumIcon } from './PremiumIconPerformance';

interface UsageExample {
  title: string;
  description: string;
  code: string;
  preview?: React.ReactNode;
  category: 'basic' | 'advanced' | 'animation' | 'accessibility' | 'performance';
}

const usageExamples: UsageExample[] = [
  {
    title: 'Basic Icon Usage',
    description: 'Simple icon implementation with default props',
    code: `import { PremiumTrophyIcon } from '../ui';

// Basic usage
<PremiumTrophyIcon />

// With size
<PremiumTrophyIcon size={32} />

// With variant
<PremiumTrophyIcon variant="nigerian" />`,
    category: 'basic',
    preview: (
      <div className="flex items-center gap-4">
        <OptimizedPremiumIcon iconType="trophy" size={24} />
        <OptimizedPremiumIcon iconType="trophy" size={32} />
        <OptimizedPremiumIcon iconType="trophy" variant="nigerian" size={24} />
      </div>
    )
  },
  {
    title: 'Icon with Animations',
    description: 'Adding Framer Motion animations to icons',
    code: `import { motion } from 'framer-motion';
import { PremiumTrophyIcon } from '../ui';

// Animated icon
<motion.div
  initial={{ scale: 0 }}
  animate={{ scale: 1 }}
  transition={{ type: 'spring', stiffness: 100 }}
>
  <PremiumTrophyIcon variant="premium" size={48} />
</motion.div>

// Hover animation
<motion.div
  whileHover={{ scale: 1.1, rotate: 5 }}
  whileTap={{ scale: 0.9 }}
>
  <PremiumTrophyIcon variant="nigerian" />
</motion.div>`,
    category: 'animation',
    preview: (
      <div className="flex items-center gap-4">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 100 }}
        >
          <OptimizedPremiumIcon iconType="trophy" variant="premium" size={32} />
        </motion.div>
        <motion.div
          whileHover={{ scale: 1.1, rotate: 5 }}
          whileTap={{ scale: 0.9 }}
        >
          <OptimizedPremiumIcon iconType="trophy" variant="nigerian" size={32} />
        </motion.div>
      </div>
    )
  },
  {
    title: 'Performance Optimized Icons',
    description: 'Using lazy-loaded and memoized icons for better performance',
    code: `import { OptimizedPremiumIcon } from '../ui/PremiumIconPerformance';

// Lazy-loaded icon with fallback
<OptimizedPremiumIcon
  iconType="trophy"
  variant="nigerian"
  size={48}
  animate={true}
  delay={0.1}
/>

// Icon grid with staggered animations
<OptimizedIconGrid
  icons={[
    { type: 'trophy', variant: 'classic', label: 'Classic' },
    { type: 'trophy', variant: 'nigerian', label: 'Nigerian' },
    { type: 'trophy', variant: 'premium', label: 'Premium' }
  ]}
  columns={3}
  animate={true}
  staggerDelay={0.1}
/>`,
    category: 'performance',
    preview: (
      <div className="grid grid-cols-3 gap-4">
        <div className="text-center">
          <OptimizedPremiumIcon iconType="trophy" variant="classic" size={32} animate delay={0} />
          <p className="text-xs mt-1">Classic</p>
        </div>
        <div className="text-center">
          <OptimizedPremiumIcon iconType="trophy" variant="nigerian" size={32} animate delay={0.1} />
          <p className="text-xs mt-1">Nigerian</p>
        </div>
        <div className="text-center">
          <OptimizedPremiumIcon iconType="trophy" variant="premium" size={32} animate delay={0.2} />
          <p className="text-xs mt-1">Premium</p>
        </div>
      </div>
    )
  },
  {
    title: 'Accessible Icons',
    description: 'Implementing proper accessibility for icons',
    code: `import { PremiumTrophyIcon } from '../ui';

// Decorative icon (no alt text needed)
<div aria-hidden="true">
  <PremiumTrophyIcon variant="nigerian" />
</div>

// Interactive icon with proper labeling
<button
  aria-label="View achievements"
  onClick={handleViewAchievements}
>
  <PremiumTrophyIcon variant="premium" />
</button>

// Icon with context
<div>
  <PremiumTrophyIcon variant="classic" />
  <span className="sr-only">Achievement unlocked</span>
</div>`,
    category: 'accessibility',
    preview: (
      <div className="flex items-center gap-4">
        <div aria-hidden="true">
          <OptimizedPremiumIcon iconType="trophy" variant="nigerian" size={24} />
        </div>
        <button className="flex items-center gap-2 p-2 bg-oneshot-primary/10 rounded">
          <OptimizedPremiumIcon iconType="trophy" variant="premium" size={24} />
          <span>View Achievements</span>
        </button>
      </div>
    )
  },
  {
    title: 'Icon in Components',
    description: 'Using icons within larger components',
    code: `import { PremiumTrophyIcon, GlassCard, AnimatedButton } from '../ui';

// Icon in card
<GlassCard className="p-4">
  <div className="flex items-center gap-3">
    <PremiumTrophyIcon variant="nigerian" size={32} />
    <div>
      <h3 className="font-bold">Achievement Unlocked!</h3>
      <p className="text-sm text-oneshot-text-muted">
        You've won your first match!
      </p>
    </div>
  </div>
</GlassCard>

// Icon in button
<AnimatedButton variant="primary" className="flex items-center gap-2">
  <PremiumTrophyIcon variant="premium" size={20} />
  Claim Reward
</AnimatedButton>`,
    category: 'advanced',
    preview: (
      <div className="space-y-4">
        <GlassCard className="p-4">
          <div className="flex items-center gap-3">
            <OptimizedPremiumIcon iconType="trophy" variant="nigerian" size={32} />
            <div>
              <h3 className="font-bold text-oneshot-text">Achievement Unlocked!</h3>
              <p className="text-sm text-oneshot-text-muted">
                You've won your first match!
              </p>
            </div>
          </div>
        </GlassCard>
        <AnimatedButton variant="primary" className="flex items-center gap-2">
          <OptimizedPremiumIcon iconType="trophy" variant="premium" size={20} />
          Claim Reward
        </AnimatedButton>
      </div>
    )
  }
];

const PremiumIconUsageGuide: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const categories = [
    { id: 'all', label: 'All Examples', icon: <BookOpen size={16} /> },
    { id: 'basic', label: 'Basic Usage', icon: <Code size={16} /> },
    { id: 'animation', label: 'Animations', icon: <Play size={16} /> },
    { id: 'performance', label: 'Performance', icon: <Gear size={16} /> },
    { id: 'accessibility', label: 'Accessibility', icon: <Info size={16} /> },
    { id: 'advanced', label: 'Advanced', icon: <Lightbulb size={16} /> }
  ];

  const filteredExamples = selectedCategory === 'all' 
    ? usageExamples 
    : usageExamples.filter(example => example.category === selectedCategory);

  const copyToClipboard = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (err) {
      console.error('Failed to copy code:', err);
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'basic': return 'text-blue-400';
      case 'animation': return 'text-purple-400';
      case 'performance': return 'text-green-400';
      case 'accessibility': return 'text-orange-400';
      case 'advanced': return 'text-pink-400';
      default: return 'text-oneshot-primary';
    }
  };

  return (
    <div className="min-h-screen bg-oneshot-bg text-oneshot-text p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold mb-4 font-display flex items-center justify-center gap-3">
            <BookOpen size={40} className="text-oneshot-primary" />
            Premium Icons Usage Guide
            <Code size={40} className="text-oneshot-accent" />
          </h1>
          <p className="text-lg text-oneshot-text-muted font-body max-w-3xl mx-auto">
            Learn how to use premium icons effectively with practical examples, 
            best practices, and performance tips.
          </p>
        </motion.div>

        {/* Category Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <GlassCard className="p-4">
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <motion.button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                    selectedCategory === category.id
                      ? 'bg-oneshot-primary text-black'
                      : 'bg-oneshot-card/50 text-oneshot-text-muted hover:bg-oneshot-primary/10 hover:text-oneshot-text'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {category.icon}
                  <span className="text-sm font-medium">{category.label}</span>
                </motion.button>
              ))}
            </div>
          </GlassCard>
        </motion.div>

        {/* Examples */}
        <div className="space-y-6">
          {filteredExamples.map((example, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <GlassCard className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-xl font-bold font-display">{example.title}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(example.category)} bg-oneshot-card/50`}>
                        {example.category}
                      </span>
                    </div>
                    <p className="text-oneshot-text-muted font-body">{example.description}</p>
                  </div>
                </div>

                {/* Preview */}
                {example.preview && (
                  <div className="mb-4 p-4 bg-oneshot-card/30 rounded-lg">
                    <h4 className="text-sm font-medium mb-2 text-oneshot-text">Preview:</h4>
                    {example.preview}
                  </div>
                )}

                {/* Code */}
                <div className="relative">
                  <h4 className="text-sm font-medium mb-2 text-oneshot-text">Code:</h4>
                  <pre className="p-4 text-sm overflow-x-auto bg-oneshot-bg rounded-lg border border-oneshot-border-light">
                    <code className="text-oneshot-text">{example.code}</code>
                  </pre>
                  <button
                    onClick={() => copyToClipboard(example.code)}
                    className="absolute top-2 right-2 p-2 bg-oneshot-primary/10 hover:bg-oneshot-primary/20 rounded transition-colors"
                  >
                    {copiedCode === example.code ? (
                      <Check size={16} className="text-oneshot-primary" />
                    ) : (
                      <Copy size={16} className="text-oneshot-text-muted" />
                    )}
                  </button>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>

        {/* Quick Tips */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8"
        >
          <GlassCard className="p-6">
            <h3 className="text-xl font-bold mb-4 font-display flex items-center gap-2">
              <Lightbulb size={24} className="text-oneshot-primary" />
              Quick Tips
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h4 className="font-medium text-oneshot-text">Performance</h4>
                <ul className="text-sm text-oneshot-text-muted space-y-1">
                  <li>• Use OptimizedPremiumIcon for better performance</li>
                  <li>• Lazy load icons that aren't immediately visible</li>
                  <li>• Memoize icons in frequently re-rendered components</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium text-oneshot-text">Accessibility</h4>
                <ul className="text-sm text-oneshot-text-muted space-y-1">
                  <li>• Use aria-hidden for decorative icons</li>
                  <li>• Provide text labels for interactive icons</li>
                  <li>• Ensure sufficient color contrast</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium text-oneshot-text">Design</h4>
                <ul className="text-sm text-oneshot-text-muted space-y-1">
                  <li>• Choose appropriate sizes for context</li>
                  <li>• Use consistent variants for similar actions</li>
                  <li>• Add hover effects for interactive elements</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium text-oneshot-text">Nigerian Themes</h4>
                <ul className="text-sm text-oneshot-text-muted space-y-1">
                  <li>• Use nigerian variant for cultural context</li>
                  <li>• Ankara patterns work well for backgrounds</li>
                  <li>• Green, white, green for flag-inspired designs</li>
                </ul>
              </div>
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  );
};

export default PremiumIconUsageGuide;

