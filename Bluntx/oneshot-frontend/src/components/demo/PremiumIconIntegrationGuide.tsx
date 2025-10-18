import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  PremiumTrophyIcon, 
  PremiumAvatarIcon, 
  PremiumVenueIcon, 
  PremiumPoolBallIcon, 
  PremiumCueStickIcon,
  GlassCard,
  PageTransition
} from '../ui';

const PremiumIconIntegrationGuide: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'import' | 'usage' | 'examples' | 'best-practices'>('import');

  const tabs = [
    { id: 'import', label: 'Import Guide', icon: '📦' },
    { id: 'usage', label: 'Usage Patterns', icon: '🎯' },
    { id: 'examples', label: 'Code Examples', icon: '💻' },
    { id: 'best-practices', label: 'Best Practices', icon: '⭐' }
  ];

  const codeExamples = {
    import: `// Import individual icons
import { 
  PremiumTrophyIcon, 
  PremiumAvatarIcon, 
  PremiumVenueIcon, 
  PremiumPoolBallIcon, 
  PremiumCueStickIcon 
} from '../ui';

// Or import all at once
import * as PremiumIcons from '../ui';`,

    basicUsage: `// Basic usage with default props
<PremiumTrophyIcon />

// With custom size
<PremiumTrophyIcon size={48} />

// With custom className
<PremiumTrophyIcon className="text-gold-500" />

// With variant
<PremiumTrophyIcon variant="nigerian" />`,

    advancedUsage: `// In a leaderboard component
  <div className="flex items-center space-x-4">
    <PremiumTrophyIcon 
      size={32} 
      variant={rank === 1 ? 'obelisk' : rank <= 3 ? 'premium' : 'classic'} 
    />
    <span>{player.name}</span>
  </div>
);

// In a venue card
const VenueCard = ({ venue }) => (
  <GlassCard>
    <PremiumVenueIcon 
      size={24} 
      variant={venue.type === 'premium' ? 'premium' : 'pool-hall'} 
    />
    <h3>{venue.name}</h3>
  </GlassCard>
);`,

    responsiveUsage: `// Responsive sizing
const ResponsiveIcon = () => (
  <PremiumTrophyIcon 
    size={window.innerWidth < 768 ? 24 : 32} 
    variant="premium"
  />
);

// With Tailwind responsive classes
<div className="w-6 h-6 md:w-8 md:h-8 lg:w-10 lg:h-10">
  <PremiumTrophyIcon size="100%" variant="nigerian" />
</div>`
  };

  const bestPractices = [
    {
      title: "Choose Appropriate Variants",
      description: "Use Nigerian variants for cultural context, premium variants for high-value content, and classic variants for general use.",
      example: "Trophy for 1st place: variant='obelisk', Trophy for top 3: variant='premium'"
    },
    {
      title: "Consistent Sizing",
      description: "Maintain consistent icon sizes within the same context. Use 24px for inline icons, 32px for cards, 48px for headers.",
      example: "All icons in a list should use the same size prop"
    },
    {
      title: "Accessibility",
      description: "Always provide meaningful alt text or aria-labels for screen readers when icons convey important information.",
      example: "<PremiumTrophyIcon aria-label='First place trophy' />"
    },
    {
      title: "Performance",
      description: "Icons are SVG-based and lightweight. Use them liberally but avoid excessive nesting or complex animations.",
      example: "Prefer CSS transforms over complex SVG animations"
    },
    {
      title: "Cultural Sensitivity",
      description: "Use Nigerian-inspired variants thoughtfully and respectfully. They should enhance the user experience, not tokenize culture.",
      example: "Use Nigerian variants in appropriate contexts like Nigerian venues or cultural events"
    }
  ];

  return (
    <PageTransition>
      <div className="min-h-screen bg-oneshot-bg text-oneshot-text p-4">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <motion.div 
            className="mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-12 h-12 gradient-primary rounded-full flex items-center justify-center shadow-glow">
                <span className="text-2xl">📚</span>
              </div>
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold mb-2 font-headline text-gradient">
                  Premium Icon Integration Guide
                </h1>
                <p className="text-oneshot-text-muted lg:text-lg font-body">
                  Complete guide to implementing premium icons in your OneShot components
                </p>
              </div>
            </div>
          </motion.div>

          {/* Tab Navigation */}
          <motion.div 
            className="mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <GlassCard className="p-1">
              <div className="flex flex-wrap gap-1">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center space-x-2 ${
                      activeTab === tab.id
                        ? 'bg-oneshot-primary text-black'
                        : 'text-oneshot-text-muted hover:bg-oneshot-surface'
                    }`}
                  >
                    <span>{tab.icon}</span>
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>
            </GlassCard>
          </motion.div>

          {/* Tab Content */}
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {activeTab === 'import' && (
              <GlassCard className="p-6">
                <h2 className="text-2xl font-bold mb-4 font-display">Import Guide</h2>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-3 font-body">Basic Import</h3>
                    <div className="bg-oneshot-bg p-4 rounded-lg border border-oneshot-border-subtle">
                      <pre className="text-oneshot-primary font-mono text-sm overflow-x-auto">
                        <code>{codeExamples.import}</code>
                      </pre>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-semibold mb-3 font-body">Available Icons</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {[
                        { name: 'PremiumTrophyIcon', variants: ['classic', 'premium', 'nigerian', 'obelisk'] },
                        { name: 'PremiumAvatarIcon', variants: ['ankara', 'gradient', 'crown'] },
                        { name: 'PremiumVenueIcon', variants: ['pool-hall', 'lounge', 'premium'] },
                        { name: 'PremiumPoolBallIcon', variants: ['8-ball', 'cue-ball', 'striped', 'solid', 'nigerian'] },
                        { name: 'PremiumCueStickIcon', variants: ['classic', 'premium', 'nigerian', 'gold'] }
                      ].map((icon) => (
                        <div key={icon.name} className="bg-oneshot-surface p-4 rounded-lg border border-oneshot-border-subtle">
                          <h4 className="font-semibold text-oneshot-primary font-mono text-sm mb-2">{icon.name}</h4>
                          <div className="space-y-1">
                            {icon.variants.map((variant) => (
                              <div key={variant} className="text-xs text-oneshot-text-muted font-body">
                                • {variant}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </GlassCard>
            )}

            {activeTab === 'usage' && (
              <GlassCard className="p-6">
                <h2 className="text-2xl font-bold mb-4 font-display">Usage Patterns</h2>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-3 font-body">Basic Usage</h3>
                    <div className="bg-oneshot-bg p-4 rounded-lg border border-oneshot-border-subtle">
                      <pre className="text-oneshot-primary font-mono text-sm overflow-x-auto">
                        <code>{codeExamples.basicUsage}</code>
                      </pre>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold mb-3 font-body">Advanced Usage</h3>
                    <div className="bg-oneshot-bg p-4 rounded-lg border border-oneshot-border-subtle">
                      <pre className="text-oneshot-primary font-mono text-sm overflow-x-auto">
                        <code>{codeExamples.advancedUsage}</code>
                      </pre>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold mb-3 font-body">Responsive Usage</h3>
                    <div className="bg-oneshot-bg p-4 rounded-lg border border-oneshot-border-subtle">
                      <pre className="text-oneshot-primary font-mono text-sm overflow-x-auto">
                        <code>{codeExamples.responsiveUsage}</code>
                      </pre>
                    </div>
                  </div>
                </div>
              </GlassCard>
            )}

            {activeTab === 'examples' && (
              <GlassCard className="p-6">
                <h2 className="text-2xl font-bold mb-4 font-display">Live Examples</h2>
                <div className="space-y-6">
                  <div>
                    <div className="bg-oneshot-bg p-4 rounded-lg border border-oneshot-border-subtle">
                      <div className="space-y-3">
                        {[
                          { rank: 1, name: 'Champion Player', score: 2500 },
                          { rank: 2, name: 'Second Place', score: 2300 },
                          { rank: 3, name: 'Third Place', score: 2100 },
                          { rank: 4, name: 'Regular Player', score: 1900 }
                        ].map((player) => (
                          <div key={player.rank} className="flex items-center space-x-4 p-3 bg-oneshot-surface rounded-lg">
                            <PremiumTrophyIcon 
                              size={24} 
                              variant={
                                player.rank === 1 ? 'obelisk' : 
                                player.rank <= 3 ? 'premium' : 'classic'
                              } 
                            />
                            <span className="font-medium">{player.rank}.</span>
                            <span className="flex-1">{player.name}</span>
                            <span className="text-oneshot-primary font-mono">{player.score}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold mb-3 font-body">Venue Cards Example</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {[
                        { name: 'Lagos Pool Hall', type: 'pool-hall' },
                        { name: 'Premium Lounge', type: 'premium' },
                        { name: 'Sports Bar', type: 'lounge' }
                      ].map((venue) => (
                        <div key={venue.name} className="bg-oneshot-surface p-4 rounded-lg border border-oneshot-border-subtle">
                          <div className="flex items-center space-x-3 mb-3">
                            <PremiumVenueIcon 
                              size={24} 
                              variant={venue.type as any} 
                            />
                            <h4 className="font-semibold">{venue.name}</h4>
                          </div>
                          <p className="text-sm text-oneshot-text-muted">Premium gaming venue</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </GlassCard>
            )}

            {activeTab === 'best-practices' && (
              <GlassCard className="p-6">
                <h2 className="text-2xl font-bold mb-4 font-display">Best Practices</h2>
                <div className="space-y-6">
                  {bestPractices.map((practice, index) => (
                    <motion.div
                      key={practice.title}
                      className="bg-oneshot-surface p-4 rounded-lg border border-oneshot-border-subtle"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, delay: index * 0.1 }}
                    >
                      <h3 className="text-lg font-semibold mb-2 font-body text-oneshot-primary">
                        {practice.title}
                      </h3>
                      <p className="text-oneshot-text-muted mb-3 font-body">
                        {practice.description}
                      </p>
                      <div className="bg-oneshot-bg p-3 rounded border border-oneshot-border-subtle">
                        <code className="text-oneshot-accent font-mono text-sm">
                          {practice.example}
                        </code>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </GlassCard>
            )}
          </motion.div>
        </div>
      </div>
    </PageTransition>
  );
};

export default PremiumIconIntegrationGuide;
