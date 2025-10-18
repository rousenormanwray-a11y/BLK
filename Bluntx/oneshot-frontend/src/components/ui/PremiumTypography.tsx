import React from 'react';
import { motion } from 'framer-motion';

// Typography variants with Nigerian-inspired design
export type TypographyVariant = 
  | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
  | 'body' | 'body-sm' | 'body-lg'
  | 'caption' | 'overline' | 'button'
  | 'display' | 'lead' | 'quote';

export type TypographyWeight = 'light' | 'normal' | 'medium' | 'semibold' | 'bold' | 'extrabold';
export type TypographyColor = 'primary' | 'secondary' | 'muted' | 'accent' | 'success' | 'warning' | 'danger' | 'info';

interface PremiumTypographyProps {
  variant?: TypographyVariant;
  weight?: TypographyWeight;
  color?: TypographyColor;
  children: React.ReactNode;
  className?: string;
  animate?: boolean;
  gradient?: boolean;
  shadow?: boolean;
  as?: keyof JSX.IntrinsicElements;
  onClick?: () => void;
}

const variantClasses = {
  h1: 'text-4xl md:text-5xl lg:text-6xl font-headline font-bold leading-tight tracking-tight',
  h2: 'text-3xl md:text-4xl lg:text-5xl font-headline font-bold leading-tight tracking-tight',
  h3: 'text-2xl md:text-3xl lg:text-4xl font-headline font-semibold leading-tight tracking-tight',
  h4: 'text-xl md:text-2xl lg:text-3xl font-headline font-semibold leading-snug tracking-tight',
  h5: 'text-lg md:text-xl lg:text-2xl font-headline font-medium leading-snug tracking-tight',
  h6: 'text-base md:text-lg lg:text-xl font-headline font-medium leading-snug tracking-tight',
  display: 'text-5xl md:text-6xl lg:text-7xl font-headline font-extrabold leading-none tracking-tighter',
  lead: 'text-lg md:text-xl lg:text-2xl font-body font-normal leading-relaxed',
  body: 'text-base font-body font-normal leading-relaxed',
  'body-sm': 'text-sm font-body font-normal leading-relaxed',
  'body-lg': 'text-lg font-body font-normal leading-relaxed',
  caption: 'text-xs font-body font-medium leading-relaxed uppercase tracking-wider',
  overline: 'text-xs font-body font-semibold leading-relaxed uppercase tracking-widest',
  button: 'text-sm font-body font-semibold leading-none tracking-wide',
  quote: 'text-lg md:text-xl font-body font-medium leading-relaxed italic'
};

const weightClasses = {
  light: 'font-light',
  normal: 'font-normal',
  medium: 'font-medium',
  semibold: 'font-semibold',
  bold: 'font-bold',
  extrabold: 'font-extrabold'
};

const colorClasses = {
  primary: 'text-oneshot-text',
  secondary: 'text-oneshot-text-muted',
  muted: 'text-oneshot-text-muted',
  accent: 'text-oneshot-accent',
  success: 'text-oneshot-success',
  warning: 'text-oneshot-warning',
  danger: 'text-oneshot-danger',
  info: 'text-oneshot-info'
};

const gradientClasses = {
  primary: 'bg-gradient-to-r from-oneshot-primary to-oneshot-accent bg-clip-text text-transparent',
  nigerian: 'bg-gradient-to-r from-green-500 via-white to-green-500 bg-clip-text text-transparent',
  sunset: 'bg-gradient-to-r from-oneshot-accent to-oneshot-warning bg-clip-text text-transparent',
  ocean: 'bg-gradient-to-r from-oneshot-info to-oneshot-primary bg-clip-text text-transparent'
};

export const PremiumTypography: React.FC<PremiumTypographyProps> = ({
  variant = 'body',
  weight,
  color = 'primary',
  children,
  className = '',
  animate = false,
  gradient = false,
  shadow = false,
  as,
  onClick
}) => {
  const Component = as || (variant.startsWith('h') ? variant : 'p') as keyof JSX.IntrinsicElements;
  
  const baseClasses = `
    ${variantClasses[variant]}
    ${weight ? weightClasses[weight] : ''}
    ${gradient ? gradientClasses.primary : colorClasses[color]}
    ${shadow ? 'drop-shadow-lg' : ''}
    ${onClick ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}
    ${className}
  `.trim();

  if (animate) {
    return (
      <motion.div
        className={baseClasses}
        onClick={onClick}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <Component className={baseClasses} onClick={onClick}>
      {children}
    </Component>
  );
};

// Specialized typography components for common use cases
export const DisplayText: React.FC<Omit<PremiumTypographyProps, 'variant'>> = (props) => (
  <PremiumTypography variant="display" {...props} />
);

export const Heading1: React.FC<Omit<PremiumTypographyProps, 'variant'>> = (props) => (
  <PremiumTypography variant="h1" {...props} />
);

export const Heading2: React.FC<Omit<PremiumTypographyProps, 'variant'>> = (props) => (
  <PremiumTypography variant="h2" {...props} />
);

export const Heading3: React.FC<Omit<PremiumTypographyProps, 'variant'>> = (props) => (
  <PremiumTypography variant="h3" {...props} />
);

export const BodyText: React.FC<Omit<PremiumTypographyProps, 'variant'>> = (props) => (
  <PremiumTypography variant="body" {...props} />
);

export const LeadText: React.FC<Omit<PremiumTypographyProps, 'variant'>> = (props) => (
  <PremiumTypography variant="lead" {...props} />
);

export const CaptionText: React.FC<Omit<PremiumTypographyProps, 'variant'>> = (props) => (
  <PremiumTypography variant="caption" {...props} />
);

export const ButtonText: React.FC<Omit<PremiumTypographyProps, 'variant'>> = (props) => (
  <PremiumTypography variant="button" {...props} />
);

// Nigerian-inspired typography components
export const NigerianHeading: React.FC<Omit<PremiumTypographyProps, 'variant' | 'gradient'>> = (props) => (
  <PremiumTypography 
    variant="h1" 
    gradient 
    className="bg-gradient-to-r from-green-500 via-white to-green-500 bg-clip-text text-transparent"
    {...props} 
  />
);

export const CulturalText: React.FC<Omit<PremiumTypographyProps, 'variant'>> = (props) => (
  <PremiumTypography 
    variant="body" 
    className="font-medium text-oneshot-accent"
    {...props} 
  />
);

// Typography utility hooks
export const useTypography = () => {
  const getResponsiveSize = (base: string, md?: string, lg?: string) => {
    return `${base} ${md ? `md:${md}` : ''} ${lg ? `lg:${lg}` : ''}`.trim();
  };

  const getLineHeight = (variant: TypographyVariant) => {
    const lineHeights = {
      h1: 'leading-tight',
      h2: 'leading-tight', 
      h3: 'leading-tight',
      h4: 'leading-snug',
      h5: 'leading-snug',
      h6: 'leading-snug',
      display: 'leading-none',
      lead: 'leading-relaxed',
      body: 'leading-relaxed',
      'body-sm': 'leading-relaxed',
      'body-lg': 'leading-relaxed',
      caption: 'leading-relaxed',
      overline: 'leading-relaxed',
      button: 'leading-none',
      quote: 'leading-relaxed'
    };
    return lineHeights[variant];
  };

  return {
    getResponsiveSize,
    getLineHeight,
    variantClasses,
    weightClasses,
    colorClasses,
    gradientClasses
  };
};

export default PremiumTypography;
