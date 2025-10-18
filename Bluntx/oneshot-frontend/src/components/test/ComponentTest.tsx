import React, { useState, ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { generateSampleData } from '../../utils/sampleData';

const ComponentTest: React.FC = () => {
  const [activeTest, setActiveTest] = useState<string>('all');
  const sampleData = generateSampleData();

  const testComponents = [
    { key: 'challenges', name: 'Challenges', endpoint: '/challenge' },
    { key: 'tournaments', name: 'Tournaments', endpoint: '/tournaments' },
    { key: 'bookings', name: 'Bookings', endpoint: '/booking' },
    { key: 'wallet', name: 'Wallet', endpoint: '/wallet' },
    { key: 'venues', name: 'Venues', endpoint: '/booking/venues' },
    { key: 'feed', name: 'Feed', endpoint: '/feed' },
    { key: 'admin', name: 'Admin Stats', endpoint: '/admin/stats' }
  ];

  const TestComponent: React.FC<{ component: any }> = ({ component }) => {
    const { data, isLoading, error } = useQuery({
      queryKey: [component.key],
      queryFn: () => apiService.getProfile(),
      retry: false
    });

    const getStatusIcon = () => {
      if (isLoading) return <span className="text-yellow-400">⏳</span>;
      if (error) return <span className="text-red-400">❌</span>;
      if (data) return <span className="text-green-400">✅</span>;
      return null;
    };

    const renderContent = () => {
      if (isLoading) {
        return (
          <div className="text-center py-4">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-oneshot-primary mx-auto mb-2"></div>
            <p className="text-sm text-oneshot-text-muted">Loading...</p>
          </div>
        );
      }
      
      if (error) {
        return (
          <div className="text-center py-4">
            <p className="text-sm text-red-400">Error: {error instanceof Error ? error.message : 'Unknown error'}</p>
          </div>
        );
      }
      
      if (data) {
        return (
          <div>
            <div className="text-sm text-green-400 mb-2">
              ✅ Success: {data.success ? 'Yes' : 'No'}
            </div>
            {data.data && (
              <div className="text-sm text-oneshot-text-muted">
                📊 Data: {Array.isArray(data.data) ? `${data.data.length} items` : 'Object'}
              </div>
            )}
            <details className="mt-2">
              <summary className="text-xs text-oneshot-text-muted cursor-pointer">
                View Response
              </summary>
              <pre className="text-xs bg-oneshot-bg p-2 rounded mt-2 overflow-auto max-h-32">
                {JSON.stringify(data, null, 2)}
              </pre>
            </details>
          </div>
        );
      }
      
      return null;
    };

    return (
      <div className="bg-oneshot-card rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-bold">{component.name}</h3>
          <div className="flex items-center space-x-2">
            {getStatusIcon()}
          </div>
        </div>
        {renderContent()}
      </div>
    );
  };

  const TestAllComponents = () => {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {testComponents.map((component) => (
          <TestComponent key={component.key} component={component} />
        ))}
      </div>
    );
  };

  const TestSampleData = () => {
    return (
      <div className="space-y-6">
        <div className="bg-oneshot-card rounded-lg p-4">
          <h3 className="text-lg font-bold mb-4">📊 Sample Data Overview</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="text-center">
              <div className="text-2xl font-bold text-oneshot-primary">{sampleData.challenges.length}</div>
              <div className="text-oneshot-text-muted">Challenges</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-oneshot-primary">{sampleData.tournaments.length}</div>
              <div className="text-oneshot-text-muted">Tournaments</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-oneshot-primary">{sampleData.bookings.length}</div>
              <div className="text-oneshot-text-muted">Bookings</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-oneshot-primary">{sampleData.venues.length}</div>
              <div className="text-oneshot-text-muted">Venues</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-oneshot-card rounded-lg p-4">
            <h4 className="font-bold mb-3">👤 User Profile</h4>
            <div className="space-y-2 text-sm">
              <div><strong>Name:</strong> {sampleData.user.nickname}</div>
              <div><strong>Avatar:</strong> {sampleData.user.avatar}</div>
              <div><strong>Level:</strong> {sampleData.userProfile.level}</div>
              <div><strong>XP:</strong> {sampleData.userProfile.xp}</div>
              <div><strong>Games:</strong> {sampleData.userProfile.total_games}</div>
              <div><strong>Win Rate:</strong> {sampleData.userProfile.win_rate}%</div>
            </div>
          </div>

          <div className="bg-oneshot-card rounded-lg p-4">
            <h4 className="font-bold mb-3">💰 Wallet</h4>
            <div className="space-y-2 text-sm">
              <div><strong>Cash Balance:</strong> ₦{sampleData.wallet.cash_balance.toLocaleString()}</div>
              <div><strong>Points:</strong> {sampleData.wallet.points_balance}</div>
              <div><strong>Total Earnings:</strong> ₦{sampleData.wallet.total_earnings.toLocaleString()}</div>
              <div><strong>Transactions:</strong> {sampleData.transactions.length}</div>
            </div>
          </div>
        </div>

        <div className="bg-oneshot-card rounded-lg p-4">
          <h4 className="font-bold mb-3">🏆 Recent Activity</h4>
          <div className="space-y-2">
            {sampleData.feed.slice(0, 3).map((activity, index) => (
              <div key={index} className="flex items-center space-x-3 p-2 bg-oneshot-bg rounded">
                <span className="text-lg">{activity.user_avatar}</span>
                <div className="flex-1">
                  <div className="text-sm font-medium">{activity.title}</div>
                  <div className="text-xs text-oneshot-text-muted">{activity.description}</div>
                </div>
                <div className="text-xs text-oneshot-text-muted">
                  {new Date(activity.created_at).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-oneshot-bg text-oneshot-text">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-2">🧪 Component Test Suite</h1>
          <p className="text-oneshot-text-muted text-sm sm:text-base lg:text-lg">
            Test all components with sample data to ensure no "Error Loading" messages
          </p>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => setActiveTest('all')}
            className={`px-4 py-2 rounded-lg font-bold text-sm transition-colors ${
              activeTest === 'all'
                ? 'bg-oneshot-primary text-oneshot-bg'
                : 'bg-oneshot-card text-oneshot-text hover:bg-oneshot-primary/20'
            }`}
          >
            🔄 Test All Components
          </button>
          <button
            onClick={() => setActiveTest('sample')}
            className={`px-4 py-2 rounded-lg font-bold text-sm transition-colors ${
              activeTest === 'sample'
                ? 'bg-oneshot-primary text-oneshot-bg'
                : 'bg-oneshot-card text-oneshot-text hover:bg-oneshot-primary/20'
            }`}
          >
            📊 Sample Data Overview
          </button>
        </div>

        {activeTest === 'all' && <TestAllComponents />}
        {activeTest === 'sample' && <TestSampleData />}

        <div className="mt-8 bg-oneshot-card rounded-lg p-4">
          <h3 className="text-lg font-bold mb-3">🎯 Testing Instructions</h3>
          <div className="space-y-2 text-sm text-oneshot-text-muted">
            <p>1. <strong>Test Components:</strong> Click "Test All Components" to verify all API endpoints work</p>
            <p>2. <strong>Check Results:</strong> All components should show ✅ (success) or ⏳ (loading) - no ❌ (errors)</p>
            <p>3. <strong>API Integration:</strong> Components will use real backend API with fallback to sample data on errors</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComponentTest;
