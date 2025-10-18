import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Palette, 
  TextAa, 
  Sparkle, 
  ShoppingCart, 
  Eye, 
  Play,
  Trophy,
  Users,
  MapPin,
  Star
} from 'phosphor-react';
import {
  // Theme System
  PremiumThemeSwitcher,
  ThemeProvider,
  useTheme,
  
  // Typography System
  PremiumTypography,
  DisplayText,
  Heading1,
  Heading2,
  Heading3,
  BodyText,
  LeadText,
  CaptionText,
  ButtonText,
  NigerianHeading,
  CulturalText,
  
  // Micro Animations
  microAnimations,
  EnhancedLoadingSpinner,
  NigerianLoadingAnimation,
  SuccessAnimation,
  ErrorAnimation,
  FloatingActionButton,
  SkeletonLoader,
  AnimatedProgressBar,
  useMicroAnimations,
  
  // Enhanced Cards
  GlassCard,
  PremiumCard,
  
  // Onboarding
  PremiumOnboarding,
  
  // Shop
  PremiumShop,
  
  // Accessibility
  AccessibilityProvider,
  AccessibilityPanel,
  ScreenReaderOnly,
  SkipLink,
  
  // Other Components
  AnimatedButton,
  PremiumBadge
} from './index';

const UIEnhancementsDemo: React.FC = () => {
  const [activeDemo, setActiveDemo] = useState('overview');
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showShop, setShowShop] = useState(false);
  const [demoProgress, setDemoProgress] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);

  const { triggerSuccess, triggerError } = useMicroAnimations();

  const demoSections = [
    { id: 'overview', label: 'Overview', icon: <Sparkle className="w-4 h-4" /> },
    { id: 'themes', label: 'Themes', icon: <Palette className="w-4 h-4" /> },
    { id: 'typography', label: 'Typography', icon: <TextAa className="w-4 h-4" /> },
    { id: 'animations', label: 'Animations', icon: <Play className="w-4 h-4" /> },
    { id: 'onboarding', label: 'Onboarding', icon: <Users className="w-4 h-4" /> },
    { id: 'shop', label: 'Shop', icon: <ShoppingCart className="w-4 h-4" /> },
    { id: 'accessibility', label: 'Accessibility', icon: <Eye className="w-4 h-4" /> }
  ];

  const handleDemoAction = (action: string) => {
    switch (action) {
      case 'success':
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
        break;
      case 'error':
        setShowError(true);
        setTimeout(() => setShowError(false), 3000);
        break;
      case 'progress':
        setDemoProgress(prev => Math.min(100, prev + 20));
        break;
      default:
        break;
    }
  };

  if (showOnboarding) {
    return (
      <PremiumOnboarding
        onComplete={(data) => {
          console.log('Onboarding completed:', data);
          setShowOnboarding(false);
        }}
        onSkip={() => setShowOnboarding(false)}
      />
    );
  }

  if (showShop) {
    return (
      <div className="relative">
        <button
          onClick={() => setShowShop(false)}
          className="fixed top-4 right-4 z-50 p-2 bg-oneshot-primary text-white rounded-full hover:bg-oneshot-primary/90 transition-colors"
        >
          ×
        </button>
        <PremiumShop />
      </div>
    );
  }

  return (
    <AccessibilityProvider>
      <ThemeProvider>
        <div className="min-h-screen bg-oneshot-bg">
          <SkipLink href="#main-content">Skip to main content</SkipLink>
          
          <div className="container mx-auto px-4 py-8">
            {/* Header */}
            <div className="text-center mb-12">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <NigerianHeading className="mb-4">
                  OneShot UI Enhancements
                </NigerianHeading>
                <LeadText className="mb-6">
                  Experience the next generation of pool app design with premium UI components, 
                  Nigerian-inspired themes, and accessibility-first features.
                </LeadText>
                <div className="flex justify-center gap-4">
                  <AnimatedButton onClick={() => setShowOnboarding(true)}>
                    Try Onboarding
                  </AnimatedButton>
                  <AnimatedButton variant="secondary" onClick={() => setShowShop(true)}>
                    Explore Shop
                  </AnimatedButton>
                </div>
              </motion.div>
            </div>

            {/* Navigation */}
            <GlassCard className="p-4 mb-8">
              <div className="flex flex-wrap gap-2">
                {demoSections.map((section) => (
                  <AnimatedButton
                    key={section.id}
                    variant={activeDemo === section.id ? 'primary' : 'secondary'}
                    onClick={() => setActiveDemo(section.id)}
                    className="flex items-center gap-2"
                  >
                    {section.icon}
                    {section.label}
                  </AnimatedButton>
                ))}
              </div>
            </GlassCard>

            {/* Demo Content */}
            <main id="main-content">
              {activeDemo === 'overview' && <OverviewDemo />}
              {activeDemo === 'themes' && <ThemesDemo />}
              {activeDemo === 'typography' && <TypographyDemo />}
              {activeDemo === 'animations' && <AnimationsDemo onAction={handleDemoAction} progress={demoProgress} />}
              {activeDemo === 'onboarding' && <OnboardingDemo onStart={() => setShowOnboarding(true)} />}
              {activeDemo === 'shop' && <ShopDemo onStart={() => setShowShop(true)} />}
              {activeDemo === 'accessibility' && <AccessibilityDemo />}
            </main>

            {/* Success/Error Animations */}
            <SuccessAnimation showConfetti={showSuccess}>
              {showSuccess && (
                <div className="fixed top-4 right-4 z-50">
                  <GlassCard className="p-4">
                    <div className="flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-oneshot-success" />
                      <span className="text-oneshot-success font-medium">Success!</span>
                    </div>
                  </GlassCard>
                </div>
              )}
            </SuccessAnimation>

            <ErrorAnimation>
              {showError && (
                <div className="fixed top-4 right-4 z-50">
                  <GlassCard className="p-4">
                    <div className="flex items-center gap-2">
                      <span className="text-oneshot-danger font-medium">Error occurred!</span>
                    </div>
                  </GlassCard>
                </div>
              )}
            </ErrorAnimation>

            {/* Accessibility Panel */}
            <AccessibilityPanel />
          </div>
        </div>
      </ThemeProvider>
    </AccessibilityProvider>
  );
};

// Demo Components
const OverviewDemo: React.FC = () => (
  <div className="space-y-8">
    <GlassCard className="p-8">
      <Heading2 className="mb-4">🎨 Visual Design Enhancements</Heading2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-oneshot-primary to-oneshot-accent rounded-full flex items-center justify-center mx-auto mb-4">
            <Palette className="w-8 h-8 text-white" />
          </div>
          <Heading3 className="mb-2">Theme System</Heading3>
          <BodyText color="muted">
            Dark/light mode toggle with Nigerian-inspired color palettes and smooth transitions
          </BodyText>
        </div>
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-oneshot-accent to-oneshot-warning rounded-full flex items-center justify-center mx-auto mb-4">
            <Sparkle className="w-8 h-8 text-white" />
          </div>
          <Heading3 className="mb-2">Glassmorphism</Heading3>
          <BodyText color="muted">
            Enhanced glass cards with depth, blur effects, and premium visual appeal
          </BodyText>
        </div>
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-oneshot-success to-oneshot-info rounded-full flex items-center justify-center mx-auto mb-4">
            <Play className="w-8 h-8 text-white" />
          </div>
          <Heading3 className="mb-2">Micro-animations</Heading3>
          <BodyText color="muted">
            Subtle hover effects, loading states, and success animations for better UX
          </BodyText>
        </div>
      </div>
    </GlassCard>

    <GlassCard className="p-8">
      <Heading2 className="mb-4">🔤 Typography System</Heading2>
      <div className="space-y-4">
        <DisplayText gradient>Display Text</DisplayText>
        <Heading1>Heading 1</Heading1>
        <Heading2>Heading 2</Heading2>
        <Heading3>Heading 3</Heading3>
        <LeadText>Lead text for important content</LeadText>
        <BodyText>Body text for regular content</BodyText>
        <CulturalText>Nigerian cultural text styling</CulturalText>
        <CaptionText>Caption text for small details</CaptionText>
      </div>
    </GlassCard>

    <GlassCard className="p-8">
      <Heading2 className="mb-4">📱 App Flow & User Story</Heading2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <Heading3 className="mb-3">Onboarding Experience</Heading3>
          <ul className="space-y-2">
            <li className="flex items-center gap-2">
              <Star className="w-4 h-4 text-oneshot-success" />
              <BodyText>Interactive tutorial</BodyText>
            </li>
            <li className="flex items-center gap-2">
              <Star className="w-4 h-4 text-oneshot-success" />
              <BodyText>Skill assessment</BodyText>
            </li>
            <li className="flex items-center gap-2">
              <Star className="w-4 h-4 text-oneshot-success" />
              <BodyText>Personalization setup</BodyText>
            </li>
          </ul>
        </div>
        <div>
          <Heading3 className="mb-3">Shop Experience</Heading3>
          <ul className="space-y-2">
            <li className="flex items-center gap-2">
              <Star className="w-4 h-4 text-oneshot-success" />
              <BodyText>3D product views</BodyText>
            </li>
            <li className="flex items-center gap-2">
              <Star className="w-4 h-4 text-oneshot-success" />
              <BodyText>AR try-on features</BodyText>
            </li>
            <li className="flex items-center gap-2">
              <Star className="w-4 h-4 text-oneshot-success" />
              <BodyText>Nigerian payment methods</BodyText>
            </li>
          </ul>
        </div>
      </div>
    </GlassCard>
  </div>
);

const ThemesDemo: React.FC = () => {
  const { currentTheme, setTheme } = useTheme();
  
  return (
    <div className="space-y-8">
      <GlassCard className="p-8">
        <Heading2 className="mb-6">Theme System</Heading2>
        <div className="max-w-md">
          <PremiumThemeSwitcher
            currentTheme={currentTheme}
            onThemeChange={setTheme}
            showPreview={true}
          />
        </div>
      </GlassCard>

      <GlassCard className="p-8">
        <Heading3 className="mb-4">Theme Variants</Heading3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {['default', 'light', 'nigerian', 'ankara', 'royal'].map((theme) => (
            <PremiumCard
              key={theme}
              className={`p-4 cursor-pointer ${
                currentTheme === theme ? 'ring-2 ring-oneshot-primary' : ''
              }`}
              onClick={() => setTheme(theme)}
              hoverable
            >
              <Heading3 className="mb-2 capitalize">{theme}</Heading3>
              <BodyText color="muted">
                {theme === 'default' && 'Clean and modern dark design'}
                {theme === 'light' && 'Clean and modern light design'}
                {theme === 'nigerian' && 'Green, white, and green with cultural patterns'}
                {theme === 'ankara' && 'Traditional Nigerian fabric patterns'}
                {theme === 'royal' && 'Luxurious gold and purple theme'}
              </BodyText>
            </PremiumCard>
          ))}
        </div>
      </GlassCard>
    </div>
  );
};

const TypographyDemo: React.FC = () => (
  <div className="space-y-8">
    <GlassCard className="p-8">
      <Heading2 className="mb-6">Typography Hierarchy</Heading2>
      <div className="space-y-6">
        <div>
          <DisplayText gradient className="mb-2">Display Text</DisplayText>
          <CaptionText>For hero sections and major headings</CaptionText>
        </div>
        <div>
          <Heading1 className="mb-2">Heading 1</Heading1>
          <CaptionText>For page titles and main sections</CaptionText>
        </div>
        <div>
          <Heading2 className="mb-2">Heading 2</Heading2>
          <CaptionText>For section headers</CaptionText>
        </div>
        <div>
          <Heading3 className="mb-2">Heading 3</Heading3>
          <CaptionText>For subsection headers</CaptionText>
        </div>
        <div>
          <LeadText className="mb-2">Lead Text</LeadText>
          <CaptionText>For important introductory content</CaptionText>
        </div>
        <div>
          <BodyText className="mb-2">Body Text</BodyText>
          <CaptionText>For regular content and paragraphs</CaptionText>
        </div>
        <div>
          <CulturalText className="mb-2">Cultural Text</CulturalText>
          <CaptionText>For Nigerian-inspired content</CaptionText>
        </div>
        <div>
          <CaptionText className="mb-2">Caption Text</CaptionText>
          <CaptionText>For small details and metadata</CaptionText>
        </div>
      </div>
    </GlassCard>

    <GlassCard className="p-8">
      <Heading3 className="mb-4">Font Weights</Heading3>
      <div className="space-y-3">
        <PremiumTypography variant="body" weight="light">Light (300)</PremiumTypography>
        <PremiumTypography variant="body" weight="normal">Normal (400)</PremiumTypography>
        <PremiumTypography variant="body" weight="medium">Medium (500)</PremiumTypography>
        <PremiumTypography variant="body" weight="semibold">Semibold (600)</PremiumTypography>
        <PremiumTypography variant="body" weight="bold">Bold (700)</PremiumTypography>
        <PremiumTypography variant="body" weight="extrabold">Extra Bold (800)</PremiumTypography>
      </div>
    </GlassCard>

    <GlassCard className="p-8">
      <Heading3 className="mb-4">Text Colors</Heading3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {['primary', 'secondary', 'muted', 'accent', 'success', 'warning', 'danger', 'info'].map((color) => (
          <div key={color} className="text-center">
            <PremiumTypography variant="body" color={color as any} className="mb-1">
              {color.charAt(0).toUpperCase() + color.slice(1)}
            </PremiumTypography>
            <CaptionText>{color}</CaptionText>
          </div>
        ))}
      </div>
    </GlassCard>
  </div>
);

const AnimationsDemo: React.FC<{ onAction: (action: string) => void; progress: number }> = ({ onAction, progress }) => (
  <div className="space-y-8">
    <GlassCard className="p-8">
      <Heading2 className="mb-6">Micro-animations</Heading2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="text-center">
          <motion.div
            className="w-16 h-16 bg-oneshot-primary rounded-full flex items-center justify-center mx-auto mb-4"
            whileHover={microAnimations.hover}
            whileTap={microAnimations.tap}
          >
            <Play className="w-8 h-8 text-white" />
          </motion.div>
          <Heading3 className="mb-2">Hover & Tap</Heading3>
          <BodyText color="muted">Interactive button animations</BodyText>
        </div>
        <div className="text-center">
          <motion.div
            className="w-16 h-16 bg-oneshot-accent rounded-full flex items-center justify-center mx-auto mb-4"
            animate={microAnimations.pulse}
          >
            <Sparkle className="w-8 h-8 text-white" />
          </motion.div>
          <Heading3 className="mb-2">Pulse</Heading3>
          <BodyText color="muted">Attention-grabbing pulse effect</BodyText>
        </div>
        <div className="text-center">
          <motion.div
            className="w-16 h-16 bg-oneshot-success rounded-full flex items-center justify-center mx-auto mb-4"
            animate={microAnimations.bounce}
          >
            <Trophy className="w-8 h-8 text-white" />
          </motion.div>
          <Heading3 className="mb-2">Bounce</Heading3>
          <BodyText color="muted">Playful bounce animation</BodyText>
        </div>
      </div>
    </GlassCard>

    <GlassCard className="p-8">
      <Heading3 className="mb-4">Loading States</Heading3>
      <div className="flex items-center gap-8">
        <div className="text-center">
          <EnhancedLoadingSpinner size="md" className="mb-2" />
          <CaptionText>Loading Spinner</CaptionText>
        </div>
        <div className="text-center">
          <NigerianLoadingAnimation className="mb-2" />
          <CaptionText>Nigerian Animation</CaptionText>
        </div>
        <div className="text-center">
          <SkeletonLoader width="100px" height="20px" className="mb-2" />
          <CaptionText>Skeleton Loader</CaptionText>
        </div>
      </div>
    </GlassCard>

    <GlassCard className="p-8">
      <Heading3 className="mb-4">Progress & Feedback</Heading3>
      <div className="space-y-6">
        <div>
          <div className="flex justify-between items-center mb-2">
            <CaptionText>Progress Bar</CaptionText>
            <AnimatedButton size="sm" onClick={() => onAction('progress')}>
              Add Progress
            </AnimatedButton>
          </div>
          <AnimatedProgressBar progress={progress} showPercentage />
        </div>
        <div className="flex gap-4">
          <AnimatedButton onClick={() => onAction('success')}>
            Trigger Success
          </AnimatedButton>
          <AnimatedButton variant="secondary" onClick={() => onAction('error')}>
            Trigger Error
          </AnimatedButton>
        </div>
      </div>
    </GlassCard>
  </div>
);

const OnboardingDemo: React.FC<{ onStart: () => void }> = ({ onStart }) => (
  <GlassCard className="p-8">
    <Heading2 className="mb-6">Interactive Onboarding</Heading2>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div>
        <Heading3 className="mb-4">Features</Heading3>
        <ul className="space-y-3">
          <li className="flex items-center gap-3">
            <div className="w-6 h-6 bg-oneshot-success rounded-full flex items-center justify-center">
              <Star className="w-3 h-3 text-white" />
            </div>
            <BodyText>Welcome screen with Nigerian cultural elements</BodyText>
          </li>
          <li className="flex items-center gap-3">
            <div className="w-6 h-6 bg-oneshot-success rounded-full flex items-center justify-center">
              <Star className="w-3 h-3 text-white" />
            </div>
            <BodyText>Skill level assessment</BodyText>
          </li>
          <li className="flex items-center gap-3">
            <div className="w-6 h-6 bg-oneshot-success rounded-full flex items-center justify-center">
              <Star className="w-3 h-3 text-white" />
            </div>
            <BodyText>Interest selection</BodyText>
          </li>
          <li className="flex items-center gap-3">
            <div className="w-6 h-6 bg-oneshot-success rounded-full flex items-center justify-center">
              <Star className="w-3 h-3 text-white" />
            </div>
            <BodyText>Location setup</BodyText>
          </li>
          <li className="flex items-center gap-3">
            <div className="w-6 h-6 bg-oneshot-success rounded-full flex items-center justify-center">
              <Star className="w-3 h-3 text-white" />
            </div>
            <BodyText>Preferences configuration</BodyText>
          </li>
        </ul>
      </div>
      <div className="text-center">
        <div className="w-32 h-32 bg-gradient-to-r from-oneshot-primary to-oneshot-accent rounded-full flex items-center justify-center mx-auto mb-6">
          <Users className="w-16 h-16 text-white" />
        </div>
        <Heading3 className="mb-4">Try the Onboarding Flow</Heading3>
        <BodyText color="muted" className="mb-6">
          Experience the complete onboarding journey with skill assessment, 
          personalization, and Nigerian cultural elements.
        </BodyText>
        <AnimatedButton onClick={onStart} className="w-full">
          Start Onboarding
        </AnimatedButton>
      </div>
    </div>
  </GlassCard>
);

const ShopDemo: React.FC<{ onStart: () => void }> = ({ onStart }) => (
  <GlassCard className="p-8">
    <Heading2 className="mb-6">Premium Shop Experience</Heading2>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div>
        <Heading3 className="mb-4">Shop Features</Heading3>
        <ul className="space-y-3">
          <li className="flex items-center gap-3">
            <div className="w-6 h-6 bg-oneshot-success rounded-full flex items-center justify-center">
              <Star className="w-3 h-3 text-white" />
            </div>
            <BodyText>3D product visualization</BodyText>
          </li>
          <li className="flex items-center gap-3">
            <div className="w-6 h-6 bg-oneshot-success rounded-full flex items-center justify-center">
              <Star className="w-3 h-3 text-white" />
            </div>
            <BodyText>AR try-on experience</BodyText>
          </li>
          <li className="flex items-center gap-3">
            <div className="w-6 h-6 bg-oneshot-success rounded-full flex items-center justify-center">
              <Star className="w-3 h-3 text-white" />
            </div>
            <BodyText>Nigerian payment methods</BodyText>
          </li>
          <li className="flex items-center gap-3">
            <div className="w-6 h-6 bg-oneshot-success rounded-full flex items-center justify-center">
              <Star className="w-3 h-3 text-white" />
            </div>
            <BodyText>Wishlist and cart management</BodyText>
          </li>
          <li className="flex items-center gap-3">
            <div className="w-6 h-6 bg-oneshot-success rounded-full flex items-center justify-center">
              <Star className="w-3 h-3 text-white" />
            </div>
            <BodyText>Product reviews and ratings</BodyText>
          </li>
        </ul>
      </div>
      <div className="text-center">
        <div className="w-32 h-32 bg-gradient-to-r from-oneshot-accent to-oneshot-warning rounded-full flex items-center justify-center mx-auto mb-6">
          <ShoppingCart className="w-16 h-16 text-white" />
        </div>
        <Heading3 className="mb-4">Explore the Shop</Heading3>
        <BodyText color="muted" className="mb-6">
          Browse premium pool equipment with 3D views, AR try-on, 
          and Nigerian payment integration.
        </BodyText>
        <AnimatedButton onClick={onStart} className="w-full">
          Open Shop
        </AnimatedButton>
      </div>
    </div>
  </GlassCard>
);

const AccessibilityDemo: React.FC = () => (
  <div className="space-y-8">
    <GlassCard className="p-8">
      <Heading2 className="mb-6">Accessibility Features</Heading2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-oneshot-primary to-oneshot-success rounded-full flex items-center justify-center mx-auto mb-4">
            <Eye className="w-8 h-8 text-white" />
          </div>
          <Heading3 className="mb-2">High Contrast</Heading3>
          <BodyText color="muted">
            Enhanced contrast mode for better visibility
          </BodyText>
        </div>
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-oneshot-accent to-oneshot-info rounded-full flex items-center justify-center mx-auto mb-4">
            <TextAa className="w-8 h-8 text-white" />
          </div>
          <Heading3 className="mb-2">Font Scaling</Heading3>
          <BodyText color="muted">
            Adjustable font sizes for readability
          </BodyText>
        </div>
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-oneshot-warning to-oneshot-danger rounded-full flex items-center justify-center mx-auto mb-4">
            <Play className="w-8 h-8 text-white" />
          </div>
          <Heading3 className="mb-2">Reduced Motion</Heading3>
          <BodyText color="muted">
            Minimize animations for motion sensitivity
          </BodyText>
        </div>
      </div>
    </GlassCard>

    <GlassCard className="p-8">
      <Heading3 className="mb-4">Screen Reader Support</Heading3>
      <div className="space-y-4">
        <div className="p-4 bg-oneshot-card rounded-lg">
          <ScreenReaderOnly>This text is only visible to screen readers</ScreenReaderOnly>
          <BodyText>This content is visible to all users</BodyText>
        </div>
        <div className="p-4 bg-oneshot-card rounded-lg">
          <BodyText>
            All interactive elements include proper ARIA labels and descriptions
            for screen reader compatibility.
          </BodyText>
        </div>
      </div>
    </GlassCard>

    <GlassCard className="p-8">
      <Heading3 className="mb-4">Keyboard Navigation</Heading3>
      <div className="space-y-4">
        <BodyText>
          The entire interface is navigable using only the keyboard. 
          Use Tab to move between elements and Enter/Space to activate them.
        </BodyText>
        <div className="flex gap-2">
          <AnimatedButton>Focusable Button 1</AnimatedButton>
          <AnimatedButton variant="secondary">Focusable Button 2</AnimatedButton>
          <AnimatedButton variant="secondary">Focusable Button 3</AnimatedButton>
        </div>
      </div>
    </GlassCard>
  </div>
);

export default UIEnhancementsDemo;
