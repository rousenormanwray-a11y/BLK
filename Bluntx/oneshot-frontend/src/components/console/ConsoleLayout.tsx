import React from 'react';
import { useAuth } from '../../contexts/AuthContext';

interface ConsoleLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  icon: string;
  color: string;
  bgColor: string;
}

const ConsoleLayout: React.FC<ConsoleLayoutProps> = ({
  children,
  title,
  subtitle,
  icon,
  color,
  bgColor
}) => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-oneshot-bg text-oneshot-text">
      {/* Header */}
      <div className="bg-oneshot-card border-b border-oneshot-primary/20 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold" style={{ color }}>
              {icon} {title}
            </h1>
            <p className="text-oneshot-text-muted">{subtitle}</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <div className="text-sm text-oneshot-text-muted">Logged in as</div>
              <div className="font-bold">{user?.nickname || 'User'}</div>
            </div>
            <div 
              className="w-10 h-10 rounded-full flex items-center justify-center"
              style={{ backgroundColor: bgColor }}
            >
              <span className="text-oneshot-bg font-bold">{icon}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        {children}
      </div>
    </div>
  );
};

export default ConsoleLayout;