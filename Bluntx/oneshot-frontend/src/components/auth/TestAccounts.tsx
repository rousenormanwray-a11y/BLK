import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  getTestAdminUsers, 
  getTestAttendantUsers, 
  getTestAgentUsers,
  getTestUsersByRole,
  isDevelopmentMode 
} from '../../services/testAccount';

const TestAccounts: React.FC = () => {
  const navigate = useNavigate();

  // Only show in development mode
  if (!isDevelopmentMode()) {
    return null;
  }

  const adminUsers = getTestAdminUsers();
  const attendantUsers = getTestAttendantUsers();
  const agentUsers = getTestAgentUsers();
  const regularUsers = getTestUsersByRole('user');

  const handleQuickLogin = (phone: string) => {
    navigate('/login', { 
      state: { 
        phone: phone,
        showQuickLogin: true 
      } 
    });
  };

  const TestAccountCard: React.FC<{ 
    title: string; 
    users: any[]; 
    icon: string; 
    color: string;
    description: string;
  }> = ({ title, users, icon, color, description }) => (
    <div className="bg-oneshot-card rounded-lg sm:rounded-xl p-4 sm:p-6 border border-oneshot-primary/20">
      <div className="flex items-center space-x-3 sm:space-x-4 mb-3 sm:mb-4">
        <div className={`w-10 h-10 sm:w-12 sm:h-12 ${color} rounded-full flex items-center justify-center`}>
          <span className="text-xl sm:text-2xl">{icon}</span>
        </div>
        <div>
          <h3 className="font-bold text-base sm:text-lg lg:text-xl">{title}</h3>
          <p className="text-oneshot-text-muted text-xs sm:text-sm">{description}</p>
        </div>
      </div>
      
      <div className="space-y-2 sm:space-y-3">
        {users.map((user) => (
          <div key={user.id} className="flex items-center justify-between p-3 sm:p-4 bg-oneshot-bg rounded-lg">
            <div className="flex items-center space-x-3 sm:space-x-4">
              <span className="text-lg sm:text-xl">{user.avatar}</span>
              <div>
                <div className="font-medium text-sm sm:text-base">{user.nickname}</div>
                <div className="text-xs sm:text-sm text-oneshot-text-muted">{user.phone}</div>
              </div>
            </div>
            <button
              onClick={() => handleQuickLogin(user.phone)}
              className="px-3 sm:px-4 py-1 sm:py-2 bg-oneshot-primary text-oneshot-bg rounded-lg font-bold text-xs sm:text-sm hover:bg-green-400 transition-colors"
            >
              Login
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-oneshot-bg text-oneshot-text p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8 lg:mb-10">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-2 sm:mb-3">🧪 Test Accounts</h1>
          <p className="text-oneshot-text-muted text-sm sm:text-base lg:text-lg">
            Quick login access for development and testing
          </p>
          <div className="mt-4 sm:mt-6 p-3 sm:p-4 bg-yellow-500/20 border border-yellow-500/30 rounded-lg">
            <p className="text-yellow-400 text-xs sm:text-sm">
              <strong>Note:</strong> Use OTP <code className="bg-yellow-500/30 px-2 py-1 rounded text-xs sm:text-sm">123456</code> for all test accounts
            </p>
          </div>
        </div>

        {/* Test Account Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
          {/* Regular Users */}
          <TestAccountCard
            title="Regular Users"
            users={regularUsers}
            icon="👤"
            color="bg-blue-500/20"
            description="Standard user accounts for testing gameplay features"
          />

          {/* Admin Users */}
          <TestAccountCard
            title="Admin Users"
            users={adminUsers}
            icon="👑"
            color="bg-purple-500/20"
            description="System administrators with full platform access"
          />

          {/* Attendant Users */}
          <TestAccountCard
            title="Attendant Users"
            users={attendantUsers}
            icon="🏢"
            color="bg-green-500/20"
            description="Venue attendants for managing tables and check-ins"
          />

          {/* Agent Users */}
          <TestAccountCard
            title="Agent Users"
            users={agentUsers}
            icon="🏪"
            color="bg-orange-500/20"
            description="Venue agents for managing venue operations"
          />
        </div>

        {/* Quick Access Instructions */}
        <div className="mt-8 bg-oneshot-card rounded-lg p-6 border border-oneshot-primary/20">
          <h3 className="font-bold text-lg mb-4">🚀 Quick Access Instructions</h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-start space-x-3">
              <span className="text-oneshot-primary font-bold">1.</span>
              <p>Click the <strong>"Login"</strong> button for any test account above</p>
            </div>
            <div className="flex items-start space-x-3">
              <span className="text-oneshot-primary font-bold">2.</span>
              <p>Enter the phone number shown for the account</p>
            </div>
            <div className="flex items-start space-x-3">
              <span className="text-oneshot-primary font-bold">3.</span>
              <p>Use OTP: <code className="bg-oneshot-primary/20 px-2 py-1 rounded font-mono">123456</code></p>
            </div>
            <div className="flex items-start space-x-3">
              <span className="text-oneshot-primary font-bold">4.</span>
              <p>You'll be automatically redirected to the appropriate dashboard based on your role</p>
            </div>
          </div>
        </div>

        {/* Role-Based Access Information */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-oneshot-card rounded-lg p-4 border border-blue-500/20">
            <div className="flex items-center space-x-2 mb-2">
              <span className="text-lg">👤</span>
              <h4 className="font-bold">Regular User</h4>
            </div>
            <p className="text-xs text-oneshot-text-muted">
              Access to dashboard, challenges, tournaments, wallet, and social features
            </p>
          </div>

          <div className="bg-oneshot-card rounded-lg p-4 border border-purple-500/20">
            <div className="flex items-center space-x-2 mb-2">
              <span className="text-lg">👑</span>
              <h4 className="font-bold">Admin</h4>
            </div>
            <p className="text-xs text-oneshot-text-muted">
              Full system access, user management, venue management, and analytics
            </p>
          </div>

          <div className="bg-oneshot-card rounded-lg p-4 border border-green-500/20">
            <div className="flex items-center space-x-2 mb-2">
              <span className="text-lg">🏢</span>
              <h4 className="font-bold">Attendant</h4>
            </div>
            <p className="text-xs text-oneshot-text-muted">
              Table management, check-ins, tournament management, and venue operations
            </p>
          </div>

          <div className="bg-oneshot-card rounded-lg p-4 border border-orange-500/20">
            <div className="flex items-center space-x-2 mb-2">
              <span className="text-lg">🏪</span>
              <h4 className="font-bold">Agent</h4>
            </div>
            <p className="text-xs text-oneshot-text-muted">
              Venue dashboard, booking management, revenue tracking, and venue analytics
            </p>
          </div>
        </div>

        {/* Back to Login */}
        <div className="mt-8 text-center">
          <button
            onClick={() => navigate('/login')}
            className="px-6 py-3 bg-oneshot-primary text-oneshot-bg rounded-lg font-bold hover:bg-green-400 transition-colors"
          >
            Back to Login
          </button>
        </div>
      </div>
    </div>
  );
};

export default TestAccounts;
