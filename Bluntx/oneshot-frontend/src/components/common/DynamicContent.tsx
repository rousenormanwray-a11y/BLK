import React from 'react';
import { useContentValue } from '../../hooks/useAdminConfig';

interface DynamicContentProps {
  contentKey: string;
  defaultValue?: any;
  fallback?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  children?: (content: any) => React.ReactNode;
  renderAs?: 'text' | 'html' | 'json' | 'component';
}

const DynamicContent: React.FC<DynamicContentProps> = ({
  contentKey,
  defaultValue = '',
  fallback = null,
  className = '',
  style = {},
  children,
  renderAs = 'text'
}) => {
  const { value, loading, error } = useContentValue(contentKey, defaultValue);

  if (loading) {
    return (
      <div className={`animate-pulse ${className}`} style={style}>
        <div className="h-4 bg-gray-700 rounded w-3/4"></div>
      </div>
    );
  }

  if (error) {
    return fallback ? <>{fallback}</> : <span className={className} style={style}>{defaultValue}</span>;
  }

  if (value === null || value === undefined) {
    return fallback ? <>{fallback}</> : <span className={className} style={style}>{defaultValue}</span>;
  }

  // Custom render function
  if (children && typeof children === 'function') {
    return <>{children(value)}</>;
  }

  // Render based on type
  switch (renderAs) {
    case 'html':
      return (
        <div 
          className={className} 
          style={style}
          dangerouslySetInnerHTML={{ __html: value }}
        />
      );

    case 'json':
      return (
        <pre className={className} style={style}>
          {JSON.stringify(value, null, 2)}
        </pre>
      );

    case 'component':
      // For JSON content that should be rendered as components
      if (typeof value === 'object' && value !== null) {
        return (
          <div className={className} style={style}>
            {renderJsonAsComponent(value)}
          </div>
        );
      }
      return <span className={className} style={style}>{String(value)}</span>;

    case 'text':
    default:
      return <span className={className} style={style}>{String(value)}</span>;
  }
};

// Helper function to render JSON as components
const renderJsonAsComponent = (data: any): React.ReactNode => {
  if (Array.isArray(data)) {
    return (
      <div className="space-y-2">
        {data.map((item, index) => (
          <div key={index} className="p-4 bg-oneshot-card rounded-lg">
            {renderJsonAsComponent(item)}
          </div>
        ))}
      </div>
    );
  }

  if (typeof data === 'object' && data !== null) {
    return (
      <div className="space-y-2">
        {Object.entries(data).map(([key, value]) => (
          <div key={key} className="flex items-center space-x-2">
            <span className="font-semibold text-oneshot-primary">{key}:</span>
            <span className="text-oneshot-text">
              {typeof value === 'object' ? JSON.stringify(value) : String(value)}
            </span>
          </div>
        ))}
      </div>
    );
  }

  return <span>{String(data)}</span>;
};

// Specialized components for common use cases
export const DynamicText: React.FC<Omit<DynamicContentProps, 'renderAs'>> = (props) => (
  <DynamicContent {...props} renderAs="text" />
);

export const DynamicHTML: React.FC<Omit<DynamicContentProps, 'renderAs'>> = (props) => (
  <DynamicContent {...props} renderAs="html" />
);

export const DynamicJSON: React.FC<Omit<DynamicContentProps, 'renderAs'>> = (props) => (
  <DynamicContent {...props} renderAs="json" />
);

export const DynamicComponent: React.FC<Omit<DynamicContentProps, 'renderAs'>> = (props) => (
  <DynamicContent {...props} renderAs="component" />
);

// Component for rendering content sections
interface DynamicContentSectionProps {
  section: string;
  className?: string;
  style?: React.CSSProperties;
  children?: (content: any[]) => React.ReactNode;
}

export const DynamicContentSection: React.FC<DynamicContentSectionProps> = ({
  section,
  className = '',
  style = {},
  children
}) => {
  const { value: content, loading, error } = useContentValue(section, []);

  if (loading) {
    return (
      <div className={`animate-pulse ${className}`} style={style}>
        <div className="space-y-2">
          <div className="h-4 bg-gray-700 rounded w-1/2"></div>
          <div className="h-4 bg-gray-700 rounded w-3/4"></div>
          <div className="h-4 bg-gray-700 rounded w-1/3"></div>
        </div>
      </div>
    );
  }

  if (error || !Array.isArray(content)) {
    return <div className={className} style={style}>Failed to load content</div>;
  }

  if (children && typeof children === 'function') {
    return <>{children(content)}</>;
  }

  return (
    <div className={className} style={style}>
      {content.map((item, index) => (
        <div key={index} className="mb-4">
          <DynamicContent
            contentKey={item.key}
            defaultValue={item.content}
            renderAs={item.type as any}
          />
        </div>
      ))}
    </div>
  );
};

export default DynamicContent;
