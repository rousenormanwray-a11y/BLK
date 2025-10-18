import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Code, Sparkle, Palette, Gear, Check, Copy, Lightbulb, Info } from 'phosphor-react';
import { GlassCard, AnimatedButton } from './index';
import { OptimizedPremiumIcon } from './PremiumIconPerformance';

interface CodeExample {
  title: string;
  description: string;
  code: string;
  language: 'tsx' | 'ts' | 'css' | 'json';
}

interface IconDocumentation {
  name: string;
  description: string;
  variants: string[];
  props: Array<{
    name: string;
    type: string;
    required: boolean;
    description: string;
    defaultValue?: string;
  }>;
  examples: CodeExample[];
  bestPractices: string[];
  accessibility: string[];
}

const iconDocumentation: Record<string, IconDocumentation> = {
  PremiumTrophyIcon: {
    name: 'PremiumTrophyIcon',
    description: 'A premium trophy icon with multiple variants including Nigerian cultural designs. Perfect for achievements, wins, and competitions.',
    variants: ['classic', 'nigerian', 'obelisk', 'premium'],
    props: [
      {
        name: 'variant',
        type: "'classic' | 'nigerian' | 'obelisk' | 'premium'",
        required: false,
        description: 'The visual style variant of the trophy',
        defaultValue: "'classic'"
      },
      {
        name: 'size',
        type: 'number',
        required: false,
        description: 'The size of the icon in pixels',
        defaultValue: '24'
      },
      {
        name: 'className',
        type: 'string',
        required: false,
        description: 'Additional CSS classes to apply'
      }
    ],
    examples: [
      {
        title: 'Basic Usage',
        description: 'Simple trophy icon with default styling',
        code: `<PremiumTrophyIcon />`,
        language: 'tsx'
      },
      {
        title: 'Nigerian Variant',
        description: 'Trophy with Nigerian cultural design elements',
        code: `<PremiumTrophyIcon variant="nigerian" size={48} />`,
        language: 'tsx'
      },
      {
        title: 'Custom Styling',
        description: 'Trophy with custom CSS classes',
        code: `<PremiumTrophyIcon 
  variant="premium" 
  size={32} 
  className="text-oneshot-primary hover:text-oneshot-accent transition-colors" 
/>`,
        language: 'tsx'
      }
    ],
    bestPractices: [
      'Use the nigerian variant for Nigerian-themed content',
      'Choose appropriate sizes: 16px for inline text, 24px for buttons, 48px+ for headers',
      'Apply hover effects for interactive elements',
      'Use the premium variant for high-value achievements'
    ],
    accessibility: [
      'Icon is purely decorative and should not have alt text',
      'Use aria-hidden="true" when icon is decorative',
      'Provide text labels for interactive trophy icons',
      'Ensure sufficient color contrast for all variants'
    ]
  },
  PremiumAvatarIcon: {
    name: 'PremiumAvatarIcon',
    description: 'A premium avatar icon with gradient and cultural variants. Ideal for user profiles, leaderboards, and social features.',
    variants: ['gradient', 'ankara', 'crown', 'nigerian'],
    props: [
      {
        name: 'variant',
        type: "'gradient' | 'ankara' | 'crown' | 'nigerian'",
        required: false,
        description: 'The visual style variant of the avatar',
        defaultValue: "'gradient'"
      },
      {
        name: 'size',
        type: 'number',
        required: false,
        description: 'The size of the icon in pixels',
        defaultValue: '24'
      },
      {
        name: 'className',
        type: 'string',
        required: false,
        description: 'Additional CSS classes to apply'
      }
    ],
    examples: [
      {
        title: 'Basic Avatar',
        description: 'Simple gradient avatar icon',
        code: `<PremiumAvatarIcon />`,
        language: 'tsx'
      },
      {
        title: 'Ankara Pattern',
        description: 'Avatar with traditional Nigerian Ankara pattern',
        code: `<PremiumAvatarIcon variant="ankara" size={40} />`,
        language: 'tsx'
      },
      {
        title: 'Crown Variant',
        description: 'Avatar with crown for VIP users',
        code: `<PremiumAvatarIcon 
  variant="crown" 
  size={56} 
  className="ring-2 ring-oneshot-gold" 
/>`,
        language: 'tsx'
      }
    ],
    bestPractices: [
      'Use crown variant for VIP or premium users',
      'Ankara variant works well for Nigerian cultural contexts',
      'Gradient variant is versatile for most use cases',
      'Consider size hierarchy: smaller for lists, larger for profiles'
    ],
    accessibility: [
      'Provide alt text or aria-label for user identification',
      'Use consistent sizing for similar user types',
      'Ensure the icon is distinguishable from other avatar types',
      'Consider using actual user photos when available'
    ]
  },
  PremiumPoolBallIcon: {
    name: 'PremiumPoolBallIcon',
    description: 'A premium pool ball icon with different ball types. Perfect for pool games, tournaments, and sports-related content.',
    variants: ['8-ball', 'cue-ball', 'striped', 'solid'],
    props: [
      {
        name: 'variant',
        type: "'8-ball' | 'cue-ball' | 'striped' | 'solid'",
        required: false,
        description: 'The type of pool ball',
        defaultValue: "'8-ball'"
      },
      {
        name: 'size',
        type: 'number',
        required: false,
        description: 'The size of the icon in pixels',
        defaultValue: '24'
      },
      {
        name: 'className',
        type: 'string',
        required: false,
        description: 'Additional CSS classes to apply'
      }
    ],
    examples: [
      {
        title: '8-Ball',
        description: 'Classic 8-ball for pool games',
        code: `<PremiumPoolBallIcon variant="8-ball" />`,
        language: 'tsx'
      },
      {
        title: 'Cue Ball',
        description: 'White cue ball for game mechanics',
        code: `<PremiumPoolBallIcon variant="cue-ball" size={32} />`,
        language: 'tsx'
      },
      {
        title: 'Striped Ball',
        description: 'Striped ball for game variety',
        code: `<PremiumPoolBallIcon 
  variant="striped" 
  className="animate-pulse" 
/>`,
        language: 'tsx'
      }
    ],
    bestPractices: [
      'Use 8-ball for main game actions',
      'Cue ball for game mechanics or controls',
      'Striped/solid variants for game variety',
      'Consider animation for active game states'
    ],
    accessibility: [
      'Provide context about the ball type in surrounding text',
      'Use consistent ball types for similar game actions',
      'Ensure sufficient contrast for all ball variants',
      'Consider using numbers or text labels for clarity'
    ]
  }
};

const PremiumIconDocumentation: React.FC = () => {
  const [selectedIcon, setSelectedIcon] = useState<string>('PremiumTrophyIcon');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const copyToClipboard = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (err) {
      console.error('Failed to copy code:', err);
    }
  };

  const currentIcon = iconDocumentation[selectedIcon];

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
            Premium Icons Documentation
            <Code size={40} className="text-oneshot-accent" />
          </h1>
          <p className="text-lg text-oneshot-text-muted font-body max-w-3xl mx-auto">
            Comprehensive documentation for all premium icons with usage examples, 
            best practices, and accessibility guidelines.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar - Icon List */}
          <div className="lg:col-span-1">
            <GlassCard className="p-4 sticky top-4">
              <h3 className="text-lg font-bold mb-4 font-display flex items-center gap-2">
                <Sparkle size={20} className="text-oneshot-primary" />
                Icons
              </h3>
              <div className="space-y-2">
                {Object.keys(iconDocumentation).map((iconName) => (
                  <motion.button
                    key={iconName}
                    onClick={() => setSelectedIcon(iconName)}
                    className={`w-full text-left p-3 rounded-lg transition-all duration-200 ${
                      selectedIcon === iconName
                        ? 'bg-oneshot-primary/20 text-oneshot-primary border border-oneshot-primary/30'
                        : 'hover:bg-oneshot-primary/10 text-oneshot-text-muted hover:text-oneshot-text'
                    }`}
                    whileHover={{ x: 5 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="font-medium text-sm">{iconName}</div>
                    <div className="text-xs opacity-75">
                      {iconDocumentation[iconName].variants.length} variants
                    </div>
                  </motion.button>
                ))}
              </div>
            </GlassCard>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {currentIcon && (
              <>
                {/* Icon Header */}
                <GlassCard className="p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <OptimizedPremiumIcon
                      iconType="trophy"
                      variant="premium"
                      size={48}
                      className="text-oneshot-primary"
                    />
                    <div>
                      <h2 className="text-2xl font-bold font-display">{currentIcon.name}</h2>
                      <p className="text-oneshot-text-muted font-body">{currentIcon.description}</p>
                    </div>
                  </div>

                  {/* Variants */}
                  <div className="mb-6">
                    <h3 className="text-lg font-bold mb-3 font-display flex items-center gap-2">
                      <Palette size={20} className="text-oneshot-accent" />
                      Variants
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {currentIcon.variants.map((variant) => (
                        <div key={variant} className="text-center">
                          <OptimizedPremiumIcon
                            iconType={selectedIcon === 'PremiumTrophyIcon' ? 'trophy' : 
                                     selectedIcon === 'PremiumAvatarIcon' ? 'avatar' : 'poolBall'}
                            variant={variant}
                            size={40}
                            className="mx-auto mb-2"
                          />
                          <p className="text-sm font-medium text-oneshot-text">{variant}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </GlassCard>

                {/* Props */}
                <GlassCard className="p-6">
                  <h3 className="text-lg font-bold mb-4 font-display flex items-center gap-2">
                    <Gear size={20} className="text-oneshot-primary" />
                    Props
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-oneshot-border-light">
                          <th className="text-left p-2 font-medium">Name</th>
                          <th className="text-left p-2 font-medium">Type</th>
                          <th className="text-left p-2 font-medium">Required</th>
                          <th className="text-left p-2 font-medium">Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentIcon.props.map((prop) => (
                          <tr key={prop.name} className="border-b border-oneshot-border-light/50">
                            <td className="p-2 font-mono text-oneshot-primary">{prop.name}</td>
                            <td className="p-2 font-mono text-oneshot-accent">{prop.type}</td>
                            <td className="p-2">
                              {prop.required ? (
                                <span className="text-oneshot-danger">Yes</span>
                              ) : (
                                <span className="text-oneshot-text-muted">No</span>
                              )}
                            </td>
                            <td className="p-2 text-oneshot-text-muted">{prop.description}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </GlassCard>

                {/* Examples */}
                <GlassCard className="p-6">
                  <h3 className="text-lg font-bold mb-4 font-display flex items-center gap-2">
                    <Code size={20} className="text-oneshot-accent" />
                    Examples
                  </h3>
                  <div className="space-y-6">
                    {currentIcon.examples.map((example, index) => (
                      <div key={index} className="border border-oneshot-border-light rounded-lg overflow-hidden">
                        <div className="bg-oneshot-card/50 p-4 border-b border-oneshot-border-light">
                          <h4 className="font-bold text-oneshot-text">{example.title}</h4>
                          <p className="text-sm text-oneshot-text-muted mt-1">{example.description}</p>
                        </div>
                        <div className="relative">
                          <pre className="p-4 text-sm overflow-x-auto bg-oneshot-bg">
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
                      </div>
                    ))}
                  </div>
                </GlassCard>

                {/* Best Practices */}
                <GlassCard className="p-6">
                  <h3 className="text-lg font-bold mb-4 font-display flex items-center gap-2">
                    <Lightbulb size={20} className="text-oneshot-primary" />
                    Best Practices
                  </h3>
                  <ul className="space-y-2">
                    {currentIcon.bestPractices.map((practice, index) => (
                      <li key={index} className="flex items-start gap-2 text-oneshot-text-muted">
                        <span className="text-oneshot-primary mt-1">•</span>
                        <span>{practice}</span>
                      </li>
                    ))}
                  </ul>
                </GlassCard>

                {/* Accessibility */}
                <GlassCard className="p-6">
                  <h3 className="text-lg font-bold mb-4 font-display flex items-center gap-2">
                    <Info size={20} className="text-oneshot-accent" />
                    Accessibility
                  </h3>
                  <ul className="space-y-2">
                    {currentIcon.accessibility.map((guideline, index) => (
                      <li key={index} className="flex items-start gap-2 text-oneshot-text-muted">
                        <span className="text-oneshot-accent mt-1">•</span>
                        <span>{guideline}</span>
                      </li>
                    ))}
                  </ul>
                </GlassCard>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PremiumIconDocumentation;

