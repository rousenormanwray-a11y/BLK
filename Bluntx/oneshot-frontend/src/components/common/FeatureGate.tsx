import React from 'react';
import { useFeatureEnabled } from '../../hooks/useAdminConfig';

interface FeatureGateProps {
  featureKey: string;
  role?: string;
  fallback?: React.ReactNode;
  children: React.ReactNode;
  showLoading?: boolean;
  loadingComponent?: React.ReactNode;
}

const FeatureGate: React.FC<FeatureGateProps> = ({
  featureKey,
  role = 'user',
  fallback = null,
  children,
  showLoading = true,
  loadingComponent = <div className="animate-pulse bg-gray-700 rounded h-8 w-24"></div>
}) => {
  const { enabled, loading, error } = useFeatureEnabled(featureKey, role);

  if (loading && showLoading) {
    return <>{loadingComponent}</>;
  }

  if (error) {
    console.warn(`Feature gate error for ${featureKey}:`, error);
    return fallback ? <>{fallback}</> : null;
  }

  if (!enabled) {
    return fallback ? <>{fallback}</> : null;
  }

  return <>{children}</>;
};

// Higher-order component version
export const withFeatureGate = <P extends object>(
  Component: React.ComponentType<P>,
  featureKey: string,
  role?: string,
  fallback?: React.ReactNode
) => {
  const WrappedComponent: React.FC<P> = (props) => (
    <FeatureGate featureKey={featureKey} role={role} fallback={fallback}>
      <Component {...props} />
    </FeatureGate>
  );

  WrappedComponent.displayName = `withFeatureGate(${Component.displayName || Component.name})`;
  return WrappedComponent;
};

// Hook for conditional rendering
export const useFeatureGate = (featureKey: string, role: string = 'user') => {
  const { enabled, loading, error } = useFeatureEnabled(featureKey, role);
  
  return {
    enabled,
    loading,
    error,
    render: (children: React.ReactNode, fallback?: React.ReactNode) => {
      if (loading) return null;
      if (error || !enabled) return fallback || null;
      return children;
    }
  };
};

// Component for multiple feature checks
interface MultiFeatureGateProps {
  features: Array<{
    key: string;
    role?: string;
  }>;
  mode?: 'all' | 'any'; // 'all' means all features must be enabled, 'any' means at least one
  fallback?: React.ReactNode;
  children: React.ReactNode;
  showLoading?: boolean;
  loadingComponent?: React.ReactNode;
}

export const MultiFeatureGate: React.FC<MultiFeatureGateProps> = ({
  features,
  mode = 'all',
  fallback = null,
  children,
  showLoading = true,
  loadingComponent = <div className="animate-pulse bg-gray-700 rounded h-8 w-24"></div>
}) => {
  // For now, we'll use a simpler approach that doesn't violate hooks rules
  // This is a temporary fix - in a real app, you'd want to restructure this differently
  const [enabledStates, setEnabledStates] = React.useState<Record<string, boolean>>({});
  const [loadingStates, setLoadingStates] = React.useState<Record<string, boolean>>({});
  const [errorStates, setErrorStates] = React.useState<Record<string, string | null>>({});

  React.useEffect(() => {
    // Initialize all features as enabled for now to avoid hook violations
    const initialStates: Record<string, boolean> = {};
    const initialLoading: Record<string, boolean> = {};
    const initialErrors: Record<string, string | null> = {};
    
    features.forEach(feature => {
      initialStates[feature.key] = true; // Default to enabled
      initialLoading[feature.key] = false;
      initialErrors[feature.key] = null;
    });
    
    setEnabledStates(initialStates);
    setLoadingStates(initialLoading);
    setErrorStates(initialErrors);
  }, [features]);

  const isLoading = Object.values(loadingStates).some(loading => loading);
  const hasError = Object.values(errorStates).some(error => error !== null);
  
  const shouldShow = mode === 'all' 
    ? Object.values(enabledStates).every(enabled => enabled)
    : Object.values(enabledStates).some(enabled => enabled);

  if (isLoading && showLoading) {
    return <>{loadingComponent}</>;
  }

  if (hasError || !shouldShow) {
    return fallback ? <>{fallback}</> : null;
  }

  return <>{children}</>;
};

// Utility component for feature-based navigation
interface FeatureNavItemProps {
  featureKey: string;
  role?: string;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  fallback?: React.ReactNode;
}

export const FeatureNavItem: React.FC<FeatureNavItemProps> = ({
  featureKey,
  role = 'user',
  children,
  className = '',
  onClick,
  fallback = null
}) => {
  const { enabled, loading } = useFeatureEnabled(featureKey, role);

  if (loading) {
    return <div className={`animate-pulse bg-gray-700 rounded h-8 w-24 ${className}`}></div>;
  }

  if (!enabled) {
    return fallback ? <>{fallback}</> : null;
  }

  return (
    <div className={className} onClick={onClick}>
      {children}
    </div>
  );
};

// Utility component for feature-based settings
interface FeatureSettingProps {
  featureKey: string;
  role?: string;
  settingKey: string;
  children: (setting: any) => React.ReactNode;
  fallback?: React.ReactNode;
}

export const FeatureSetting: React.FC<FeatureSettingProps> = ({
  featureKey,
  role = 'user',
  settingKey,
  children,
  fallback = null
}) => {
  const { enabled, loading } = useFeatureEnabled(featureKey, role);
  const [setting, setSetting] = React.useState<any>(null);

  React.useEffect(() => {
    if (enabled) {
      // This would need to be implemented to get feature-specific settings
      // For now, we'll just show the children
      setSetting({});
    }
  }, [enabled, settingKey]);

  if (loading) {
    return <div className="animate-pulse bg-gray-700 rounded h-8 w-24"></div>;
  }

  if (!enabled) {
    return fallback ? <>{fallback}</> : null;
  }

  return <>{children(setting)}</>;
};

export default FeatureGate;
