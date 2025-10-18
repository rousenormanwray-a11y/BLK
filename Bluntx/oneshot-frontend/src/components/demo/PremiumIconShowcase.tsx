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

const PremiumIconShowcase: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'gaming' | 'venues' | 'avatars'>('all');

  const categories = [
    { id: 'all', label: 'All Icons', icon: '🎨' },
    { id: 'gaming', label: 'Gaming', icon: '🎱' },
    { id: 'venues', label: 'Venues', icon: '🏢' },
    { id: 'avatars', label: 'Avatars', icon: '👤' }
  ];

  const iconSections = [
    {
      id: 'gaming',
      title: 'Gaming Icons',
      description: 'Premium billiards and gaming-themed icons with Nigerian-inspired elements',
      icons: [
        {
          name: 'Premium Trophy Icon',
          component: <PremiumTrophyIcon size={48} />,
          variants: [
            { name: 'Classic', component: <PremiumTrophyIcon size={32} variant="classic" /> },
            { name: 'Premium', component: <PremiumTrophyIcon size={32} variant="premium" /> },
            { name: 'Nigerian', component: <PremiumTrophyIcon size={32} variant="nigerian" /> },
            { name: 'Obelisk', component: <PremiumTrophyIcon size={32} variant="obelisk" /> }
          ]
        },
        {
          name: 'Premium Pool Ball Icon',
          component: <PremiumPoolBallIcon size={48} />,
          variants: [
            { name: '8-Ball', component: <PremiumPoolBallIcon size={32} variant="8-ball" /> },
            { name: 'Cue Ball', component: <PremiumPoolBallIcon size={32} variant="cue-ball" /> },
            { name: 'Striped', component: <PremiumPoolBallIcon size={32} variant="striped" number={9} /> },
            { name: 'Solid', component: <PremiumPoolBallIcon size={32} variant="solid" number={3} /> },
            { name: 'Nigerian', component: <PremiumPoolBallIcon size={32} variant="nigerian" /> }
          ]
        },
        {
          name: 'Premium Cue Stick Icon',
          component: <PremiumCueStickIcon size={48} />,
          variants: [
            { name: 'Classic', component: <PremiumCueStickIcon size={32} variant="classic" /> },
            { name: 'Premium', component: <PremiumCueStickIcon size={32} variant="premium" /> },
            { name: 'Nigerian', component: <PremiumCueStickIcon size={32} variant="nigerian" /> },
            { name: 'Gold', component: <PremiumCueStickIcon size={32} variant="gold" /> }
          ]
        }
      ]
    },
    {
      id: 'venues',
      title: 'Venue Icons',
      description: 'Premium venue icons showcasing Lagos pool halls and premium gaming spaces',
      icons: [
        {
          name: 'Premium Venue Icon',
          component: <PremiumVenueIcon size={48} />,
          variants: [
            { name: 'Pool Hall', component: <PremiumVenueIcon size={32} variant="pool-hall" /> },
            { name: 'Lounge', component: <PremiumVenueIcon size={32} variant="lounge" /> },
            { name: 'Premium', component: <PremiumVenueIcon size={32} variant="premium" /> }
          ]
        }
      ]
    },
    {
      id: 'avatars',
      title: 'Avatar Icons',
      description: 'Premium avatar styles with Ankara patterns and Nigerian cultural elements',
      icons: [
        {
          name: 'Premium Avatar Icon',
          component: <PremiumAvatarIcon size={48} />,
          variants: [
            { name: 'Ankara', component: <PremiumAvatarIcon size={32} variant="ankara" /> },
            { name: 'Gradient', component: <PremiumAvatarIcon size={32} variant="gradient" /> },
            { name: 'Crown', component: <PremiumAvatarIcon size={32} variant="crown" /> }
          ]
        }
      ]
    }
  ];

  const filteredSections = selectedCategory === 'all' 
    ? iconSections 
    : iconSections.filter(section => section.id === selectedCategory);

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
                <span className="text-2xl">🎨</span>
              </div>
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold mb-2 font-headline text-gradient">
                  Premium Icon Showcase
                </h1>
                <p className="text-oneshot-text-muted lg:text-lg font-body">
                  High-quality, Nigerian-inspired premium icons for the OneShot gaming platform
                </p>
              </div>
            </div>
          </motion.div>

          {/* Category Filter */}
          <motion.div 
            className="mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <GlassCard className="p-4">
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id as any)}
                    className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center space-x-2 ${
                      selectedCategory === category.id
                        ? 'bg-oneshot-primary text-black'
                        : 'bg-oneshot-bg text-oneshot-text-muted hover:bg-oneshot-surface'
                    }`}
                  >
                    <span>{category.icon}</span>
                    <span>{category.label}</span>
                  </button>
                ))}
              </div>
            </GlassCard>
          </motion.div>

          {/* Icon Sections */}
          <div className="space-y-8">
            {filteredSections.map((section, sectionIndex) => (
              <motion.div
                key={section.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 + sectionIndex * 0.1 }}
              >
                <GlassCard className="p-6">
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold mb-2 font-display">{section.title}</h2>
                    <p className="text-oneshot-text-muted font-body">{section.description}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {section.icons.map((icon, iconIndex) => (
                      <motion.div
                        key={icon.name}
                        className="bg-oneshot-bg rounded-xl p-6 border border-oneshot-border-subtle"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.4, delay: 0.3 + iconIndex * 0.1 }}
                        whileHover={{ scale: 1.02 }}
                      >
                        <div className="text-center mb-4">
                          <div className="flex justify-center mb-3">
                            {icon.component}
                          </div>
                          <h3 className="font-semibold text-lg font-display mb-2">{icon.name}</h3>
                        </div>

                        <div className="space-y-3">
                          <h4 className="text-sm font-medium text-oneshot-text-muted font-body">Variants:</h4>
                          <div className="grid grid-cols-2 gap-3">
                            {icon.variants.map((variant, variantIndex) => (
                              <motion.div
                                key={variant.name}
                                className="flex flex-col items-center p-3 bg-oneshot-surface rounded-lg border border-oneshot-border-subtle"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.3, delay: 0.4 + variantIndex * 0.05 }}
                                whileHover={{ scale: 1.05 }}
                              >
                                <div className="mb-2">
                                  {variant.component}
                                </div>
                                <span className="text-xs font-medium text-oneshot-text-muted font-body">
                                  {variant.name}
                                </span>
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>

          {/* Usage Instructions */}
          <motion.div
            className="mt-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
          >
            <GlassCard className="p-6">
              <h2 className="text-2xl font-bold mb-4 font-display">Usage Instructions</h2>
              <div className="space-y-4 text-oneshot-text-muted font-body">
                <p>
                  All premium icons are available through the UI components library. Import them like this:
                </p>
                <div className="bg-oneshot-bg p-4 rounded-lg border border-oneshot-border-subtle">
                  <code className="text-oneshot-primary font-mono text-sm">
                    {`import { 
  PremiumTrophyIcon, 
  PremiumAvatarIcon, 
  PremiumVenueIcon, 
  PremiumPoolBallIcon, 
  PremiumCueStickIcon 
} from '../ui';`}
                  </code>
                </div>
                <p>
                  Each icon supports customizable size, className, and variant props for maximum flexibility.
                </p>
              </div>
            </GlassCard>
          </motion.div>
        </div>
      </div>
    </PageTransition>
  );
};

export default PremiumIconShowcase;
