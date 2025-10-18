import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PoolIcons } from '../icons/PoolIcons';
import { useResponsive } from '../../contexts/ResponsiveContext';
import { ResponsiveLayout, ResponsiveGrid, ResponsiveText } from '../common/ResponsiveLayout';
import { useAuth } from '../../contexts/AuthContext';
import { isDevelopmentMode } from '../../services/testAccount';
import { useAdminConfig } from '../../hooks/useAdminConfig';
import DynamicContent, { DynamicContentSection } from '../common/DynamicContent';
import FeatureGate from '../common/FeatureGate';

const DynamicDashboard: React.FC = () => {
  const [showQuickStats, setShowQuickStats] = useState(false);
  const { isMobile, isTablet, isDesktop } = useResponsive();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { config, loading: configLoading } = useAdminConfig();
  
  if (configLoading) {
    return (
      <div className="min-h-screen bg-oneshot-bg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-oneshot-primary mx-auto mb-4"></div>
          <p className="text-oneshot-text-muted">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-oneshot-bg text-oneshot-text">
      <ResponsiveLayout 
        maxWidth={isMobile ? 'full' : isTablet ? 'lg' : 'xl'}
        padding={isMobile ? 'sm' : 'md'}
        spacing={isMobile ? 'sm' : 'md'}
      >
        {/* Enhanced Header with Dynamic Content */}
        <div className="mb-8 animate-slide-up">
          <div className="flex items-center space-x-4 mb-4">
            <div className="w-12 h-12 gradient-primary rounded-full flex items-center justify-center shadow-glow">
              <PoolIcons.Crown className="w-6 h-6 text-oneshot-bg" />
            </div>
            <div>
              <ResponsiveText 
                size={{ mobile: 'lg', tablet: 'xl', desktop: '2xl' }}
                weight="bold"
                className="font-headline text-gradient"
              >
                <DynamicContent 
                  contentKey="dashboard_welcome"
                  defaultValue="How far, King?"
                  className="font-headline text-gradient"
                />
              </ResponsiveText>
              <ResponsiveText 
                size={{ mobile: 'xs', tablet: 'sm', desktop: 'base' }}
                className="text-oneshot-text-muted font-body"
              >
                <DynamicContent 
                  contentKey="dashboard_welcome_subtitle"
                  defaultValue="E be like say today na your day!"
                />
              </ResponsiveText>
            </div>
          </div>
          <ResponsiveText 
            size={{ mobile: 'xs', tablet: 'sm', desktop: 'base' }}
            className="text-oneshot-text-muted font-body"
          >
            <DynamicContent 
              contentKey="dashboard_ready_text"
              defaultValue="Ready to show your moves?"
            />
          </ResponsiveText>
        </div>

        {/* Wallet Balance Section */}
        <FeatureGate featureKey="wallet_system">
          <div className="mb-8">
            <div className="bg-oneshot-card rounded-xl p-6 border border-gray-800 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-oneshot-primary to-oneshot-accent rounded-lg flex items-center justify-center">
                    <PoolIcons.Wallet className="w-5 h-5 text-oneshot-bg" />
                  </div>
                  <div>
                    <ResponsiveText 
                      size={{ mobile: 'sm', tablet: 'base', desktop: 'lg' }}
                      weight="semibold"
                      className="text-oneshot-text"
                    >
                      <DynamicContent 
                        contentKey="dashboard_wallet_balance"
                        defaultValue="Rack Balance"
                      />
                    </ResponsiveText>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/wallet')}
                  className="px-4 py-2 bg-oneshot-primary text-oneshot-bg rounded-lg font-bold text-sm hover:bg-oneshot-primary/90 transition-colors"
                >
                  <DynamicContent 
                    contentKey="wallet_topup"
                    defaultValue="Top Up"
                  />
                </button>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <ResponsiveText 
                    size={{ mobile: 'lg', tablet: 'xl', desktop: '2xl' }}
                    weight="bold"
                    className="text-oneshot-primary"
                  >
                    ₦{user?.wallet?.cash_balance?.toLocaleString() || '0'}
                  </ResponsiveText>
                  <ResponsiveText 
                    size={{ mobile: 'xs', tablet: 'sm', desktop: 'base' }}
                    className="text-oneshot-text-muted"
                  >
                    Cash Balance
                  </ResponsiveText>
                </div>
                <div className="text-center">
                  <ResponsiveText 
                    size={{ mobile: 'lg', tablet: 'xl', desktop: '2xl' }}
                    weight="bold"
                    className="text-oneshot-accent"
                  >
                    {user?.wallet?.points_balance?.toLocaleString() || '0'}
                  </ResponsiveText>
                  <ResponsiveText 
                    size={{ mobile: 'xs', tablet: 'sm', desktop: 'base' }}
                    className="text-oneshot-text-muted"
                  >
                    Points
                  </ResponsiveText>
                </div>
              </div>
            </div>
          </div>
        </FeatureGate>

        {/* Quick Actions with Dynamic Content */}
        <div className="mb-8">
          <ResponsiveText 
            size={{ mobile: 'lg', tablet: 'xl', desktop: '2xl' }}
            weight="bold"
            className="text-oneshot-text mb-6"
          >
            Quick Actions
          </ResponsiveText>
          
          <DynamicContentSection section="dashboard">
            {(content) => (
              <ResponsiveGrid 
                cols={{ mobile: 1, tablet: 2, desktop: 4 }}
                gap="md"
              >
                {content.map((item, index) => {
                  if (item.type === 'json' && Array.isArray(item.content)) {
                    return item.content.map((action: any, actionIndex: number) => (
                      <FeatureGate 
                        key={`${index}-${actionIndex}`}
                        featureKey={action.action || 'general'}
                        fallback={<div className="opacity-50">Feature disabled</div>}
                      >
                        <button
                          onClick={() => {
                            if (action.action === 'booking') navigate('/bookings');
                            else if (action.action === 'challenge') navigate('/challenges');
                            else if (action.action === 'crews') navigate('/crews');
                            else if (action.action === 'leaderboard') navigate('/leaderboard');
                          }}
                          className="w-full p-6 bg-oneshot-card rounded-xl border border-gray-800 hover:border-oneshot-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-oneshot-primary/10 group"
                        >
                          <div className="text-center">
                            <div 
                              className="w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-3 text-white text-xl"
                              style={{ backgroundColor: action.color || '#3B82F6' }}
                            >
                              {action.icon}
                            </div>
                            <ResponsiveText 
                              size={{ mobile: 'sm', tablet: 'base', desktop: 'lg' }}
                              weight="semibold"
                              className="text-oneshot-text mb-2 group-hover:text-oneshot-primary transition-colors"
                            >
                              {action.title}
                            </ResponsiveText>
                            <ResponsiveText 
                              size={{ mobile: 'xs', tablet: 'sm', desktop: 'base' }}
                              className="text-oneshot-text-muted"
                            >
                              {action.description}
                            </ResponsiveText>
                          </div>
                        </button>
                      </FeatureGate>
                    ));
                  }
                  return null;
                })}
              </ResponsiveGrid>
            )}
          </DynamicContentSection>
        </div>

        {/* Recent Activity */}
        <FeatureGate featureKey="feed_system">
          <div className="mb-8">
            <ResponsiveText 
              size={{ mobile: 'lg', tablet: 'xl', desktop: '2xl' }}
              weight="bold"
              className="text-oneshot-text mb-6"
            >
              <DynamicContent 
                contentKey="feed_title"
                defaultValue="Hype Feed"
              />
            </ResponsiveText>
            
            <div className="bg-oneshot-card rounded-xl p-6 border border-gray-800">
              <div className="text-center py-8">
                <PoolIcons.Feed className="w-12 h-12 text-oneshot-text-muted mx-auto mb-4" />
                <ResponsiveText 
                  size={{ mobile: 'base', tablet: 'lg', desktop: 'xl' }}
                  className="text-oneshot-text-muted"
                >
                  <DynamicContent 
                    contentKey="feed_empty"
                    defaultValue="No gist yet. Be the first to make noise!"
                  />
                </ResponsiveText>
                <button
                  onClick={() => navigate('/feed')}
                  className="mt-4 px-6 py-2 bg-oneshot-primary text-oneshot-bg rounded-lg font-bold hover:bg-oneshot-primary/90 transition-colors"
                >
                  View Feed
                </button>
              </div>
            </div>
          </div>
        </FeatureGate>

        {/* Development Mode Indicator */}
        {isDevelopmentMode() && (
          <div className="fixed bottom-4 right-4 bg-yellow-600 text-white px-3 py-1 rounded-full text-xs font-bold">
            DEV MODE
          </div>
        )}
      </ResponsiveLayout>
    </div>
  );
};

export default DynamicDashboard;
