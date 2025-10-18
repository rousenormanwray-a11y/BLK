import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useBreadcrumb } from '../../contexts/BreadcrumbContext';
import FraudDetectionDashboard from './FraudDetectionDashboard';

interface User {
  id: string;
  nickname: string;
  email: string;
  phone: string;
  role: string;
  isActive: boolean;
  lastLogin: string;
  totalGames: number;
  walletBalance: number;
}

interface SystemStats {
  totalUsers: number;
  activeUsers: number;
  totalRevenue: number;
  todayRevenue: number;
  totalBookings: number;
  activeBookings: number;
  totalChallenges: number;
  activeChallenges: number;
}

interface AuditLog {
  id: string;
  action: string;
  user: string;
  timestamp: string;
  details: string;
  ipAddress: string;
}

const AdminPanel: React.FC = () => {
  const { user } = useAuth();
  const { setCustomBreadcrumbs, clearCustomBreadcrumbs } = useBreadcrumb();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'users' | 'venues' | 'bookings' | 'challenges' | 'analytics' | 'settings' | 'audit' | 'fraud'>('dashboard');
  const [users, setUsers] = useState<User[]>([]);
  const [systemStats] = useState<SystemStats>({
    totalUsers: 1247,
    activeUsers: 89,
    totalRevenue: 2450000,
    todayRevenue: 125000,
    totalBookings: 3456,
    activeBookings: 24,
    totalChallenges: 892,
    activeChallenges: 12
  });
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showUserModal, setShowUserModal] = useState(false);

  // Set custom breadcrumbs based on active tab
  useEffect(() => {
    if (activeTab !== 'dashboard') {
      const tabLabels: { [key: string]: string } = {
        'users': 'User Management',
        'venues': 'Venue Management', 
        'bookings': 'Booking Management',
        'challenges': 'Challenge Management',
        'analytics': 'Analytics',
        'settings': 'Gear',
        'audit': 'Audit Log'
      };

      setCustomBreadcrumbs([
        {
          label: 'Admin Console',
          path: '/admin',
          icon: (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
            </svg>
          )
        },
        {
          label: tabLabels[activeTab] || activeTab,
          path: `/admin/${activeTab}`
        }
      ]);
    } else {
      clearCustomBreadcrumbs();
    }

    // Cleanup on unmount
    return () => clearCustomBreadcrumbs();
  }, [activeTab, setCustomBreadcrumbs, clearCustomBreadcrumbs]);

  // Fetch real data from APIs
  const { data: usersData, isLoading: usersLoading, refetch: refetchUsers } = useQuery({
    queryKey: ['adminUsers'],
    queryFn: () => apiService.getUsers(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const { data: auditLogsData, isLoading: auditLogsLoading, refetch: refetchAuditLogs } = useQuery({
    queryKey: ['auditLogs'],
    queryFn: () => apiService.getActivityLog(),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Update state when data is fetched
  useEffect(() => {
    if (usersData?.success && usersData?.data?.users) {
      setUsers(usersData.data.users);
    }
  }, [usersData]);

  useEffect(() => {
    if (auditLogsData?.success && auditLogsData?.data?.logs) {
      setAuditLogs(auditLogsData.data.logs);
    }
  }, [auditLogsData]);

  const filteredUsers = users.filter(user => 
    user.nickname.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.phone.includes(searchTerm)
  );

  const handleUserAction = async (userId: string, action: string) => {
    try {
      let response;
      switch (action) {
        case 'ban':
          response = await apiService.banUser(userId);
          break;
        case 'unban':
          response = await apiService.unbanUser(userId);
          break;
        case 'impersonate':
          response = await apiService.impersonateUser(userId);
          break;
        case 'promote':
          response = await apiService.updateUser(userId, { is_admin: true });
          break;
        case 'demote':
          response = await apiService.updateUser(userId, { is_admin: false });
          break;
        default:
          console.log(`Unknown action: ${action}`);
          return;
      }

      if (response?.success) {
        // Refresh users data
        refetchUsers();
        console.log(`Successfully ${action}ed user ${userId}`);
      } else {
        console.error(`Failed to ${action} user:`, response?.message);
      }
    } catch (error) {
      console.error(`Error ${action}ing user:`, error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-NG');
  };

  // Show loading state while fetching data
  if (usersLoading || auditLogsLoading) {
    return (
      <div className="min-h-screen bg-oneshot-bg flex items-center justify-center">
        <PremiumLoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-oneshot-bg text-oneshot-text">
      {/* Header */}
      <div className="bg-oneshot-card border-b border-oneshot-primary/20 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-oneshot-primary">👑 Admin Console</h1>
            <p className="text-oneshot-text-muted">System Administration & Management</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <div className="text-sm text-oneshot-text-muted">Logged in as</div>
              <div className="font-bold">{user?.nickname || 'Admin'}</div>
            </div>
            <div className="w-10 h-10 bg-oneshot-primary rounded-full flex items-center justify-center">
              <span className="text-oneshot-bg font-bold">👑</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        {/* Navigation Tabs */}
        <div className="flex bg-oneshot-card rounded-lg p-1 mb-6 overflow-x-auto">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: '📊' },
            { id: 'users', label: 'Users', icon: '👥' },
            { id: 'venues', label: 'Venues', icon: '🏢' },
            { id: 'bookings', label: 'Bookings', icon: '📅' },
            { id: 'challenges', label: 'Challenges', icon: '⚔️' },
            { id: 'analytics', label: 'Analytics', icon: '📈' },
            { id: 'fraud', label: 'Fraud Detection', icon: '🛡️' },
            { id: 'settings', label: 'Gear', icon: '⚙️' },
            { id: 'audit', label: 'Audit Log', icon: '📋' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md font-bold text-sm transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-oneshot-primary text-oneshot-bg'
                  : 'text-oneshot-text-muted hover:text-oneshot-text hover:bg-oneshot-primary/10'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-oneshot-card p-6 rounded-lg border border-oneshot-primary/20">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-oneshot-primary">{systemStats.totalUsers.toLocaleString()}</div>
                    <div className="text-sm text-oneshot-text-muted">Total Users</div>
                  </div>
                  <div className="text-3xl">👥</div>
                </div>
                <div className="mt-2 text-xs text-green-400">+{systemStats.activeUsers} active today</div>
              </div>

              <div className="bg-oneshot-card p-6 rounded-lg border border-oneshot-primary/20">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-green-400">{formatCurrency(systemStats.totalRevenue)}</div>
                    <div className="text-sm text-oneshot-text-muted">Total Revenue</div>
                  </div>
                  <div className="text-3xl">💰</div>
                </div>
                <div className="mt-2 text-xs text-oneshot-accent">+{formatCurrency(systemStats.todayRevenue)} today</div>
              </div>

              <div className="bg-oneshot-card p-6 rounded-lg border border-oneshot-primary/20">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-blue-400">{systemStats.totalBookings.toLocaleString()}</div>
                    <div className="text-sm text-oneshot-text-muted">Total Bookings</div>
                  </div>
                  <div className="text-3xl">📅</div>
                </div>
                <div className="mt-2 text-xs text-oneshot-accent">{systemStats.activeBookings} active now</div>
              </div>

              <div className="bg-oneshot-card p-6 rounded-lg border border-oneshot-primary/20">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-purple-400">{systemStats.totalChallenges.toLocaleString()}</div>
                    <div className="text-sm text-oneshot-text-muted">Total Challenges</div>
                  </div>
                  <div className="text-3xl">⚔️</div>
                </div>
                <div className="mt-2 text-xs text-oneshot-accent">{systemStats.activeChallenges} ongoing</div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-oneshot-card p-6 rounded-lg border border-oneshot-primary/20">
                <h3 className="text-lg font-bold mb-4">🚨 System Alerts</h3>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                    <div className="text-red-400">⚠️</div>
                    <div>
                      <div className="font-medium">High Server Load</div>
                      <div className="text-sm text-oneshot-text-muted">CPU usage at 85%</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                    <div className="text-yellow-400">🔔</div>
                    <div>
                      <div className="font-medium">Payment Gateway Issue</div>
                      <div className="text-sm text-oneshot-text-muted">Flutterwave API timeout</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-oneshot-card p-6 rounded-lg border border-oneshot-primary/20">
                <h3 className="text-lg font-bold mb-4">📊 Quick Actions</h3>
                <div className="grid grid-cols-2 gap-3">
                  <button className="p-3 bg-oneshot-primary/10 border border-oneshot-primary/20 rounded-lg hover:bg-oneshot-primary/20 transition-colors">
                    <div className="text-2xl mb-2">👤</div>
                    <div className="text-sm font-medium">Add User</div>
                  </button>
                  <button className="p-3 bg-oneshot-primary/10 border border-oneshot-primary/20 rounded-lg hover:bg-oneshot-primary/20 transition-colors">
                    <div className="text-2xl mb-2">🏢</div>
                    <div className="text-sm font-medium">Add Venue</div>
                  </button>
                  <button className="p-3 bg-oneshot-primary/10 border border-oneshot-primary/20 rounded-lg hover:bg-oneshot-primary/20 transition-colors">
                    <div className="text-2xl mb-2">💰</div>
                    <div className="text-sm font-medium">Process Refund</div>
                  </button>
                  <button className="p-3 bg-oneshot-primary/10 border border-oneshot-primary/20 rounded-lg hover:bg-oneshot-primary/20 transition-colors">
                    <div className="text-2xl mb-2">📋</div>
                    <div className="text-sm font-medium">View Reports</div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            {/* Search and Filters */}
            <div className="bg-oneshot-card p-4 rounded-lg border border-oneshot-primary/20">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="Search users by name, email, or phone..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                  />
                </div>
                <div className="flex gap-2">
                  <select className="p-3 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none">
                    <option>All Roles</option>
                    <option>User</option>
                    <option>Admin</option>
                    <option>Attendant</option>
                    <option>Agent</option>
                  </select>
                  <select className="p-3 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none">
                    <option>All Status</option>
                    <option>Active</option>
                    <option>Inactive</option>
                    <option>Banned</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Users Table */}
            <div className="bg-oneshot-card rounded-lg border border-oneshot-primary/20 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-oneshot-bg border-b border-oneshot-text-muted/20">
                    <tr>
                      <th className="text-left p-4 font-bold">User</th>
                      <th className="text-left p-4 font-bold">Role</th>
                      <th className="text-left p-4 font-bold">Status</th>
                      <th className="text-left p-4 font-bold">Games</th>
                      <th className="text-left p-4 font-bold">Balance</th>
                      <th className="text-left p-4 font-bold">Last Login</th>
                      <th className="text-left p-4 font-bold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user) => (
                      <tr key={user.id} className="border-b border-oneshot-text-muted/10 hover:bg-oneshot-bg/50">
                        <td className="p-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                              <span className="text-oneshot-primary font-bold">
                                {user.nickname.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div>
                              <div className="font-medium">{user.nickname}</div>
                              <div className="text-sm text-oneshot-text-muted">{user.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                            user.role === 'admin' ? 'bg-purple-500/20 text-purple-400' :
                            user.role === 'attendant' ? 'bg-green-500/20 text-green-400' :
                            user.role === 'agent' ? 'bg-orange-500/20 text-orange-400' :
                            'bg-blue-500/20 text-blue-400'
                          }`}>
                            {user.role.toUpperCase()}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                            user.isActive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                          }`}>
                            {user.isActive ? 'ACTIVE' : 'INACTIVE'}
                          </span>
                        </td>
                        <td className="p-4 font-medium">{user.totalGames}</td>
                        <td className="p-4 font-medium text-oneshot-primary">{formatCurrency(user.walletBalance)}</td>
                        <td className="p-4 text-sm text-oneshot-text-muted">{formatDate(user.lastLogin)}</td>
                        <td className="p-4">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => {
                                setSelectedUser(user);
                                setShowUserModal(true);
                              }}
                              className="px-3 py-1 bg-oneshot-primary/10 text-oneshot-primary rounded text-sm font-medium hover:bg-oneshot-primary/20 transition-colors"
                            >
                              View
                            </button>
                            <button
                              onClick={() => handleUserAction(user.id, 'impersonate')}
                              className="px-3 py-1 bg-oneshot-accent/10 text-oneshot-accent rounded text-sm font-medium hover:bg-oneshot-accent/20 transition-colors"
                            >
                              Impersonate
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Other tabs placeholder */}
        {activeTab === 'venues' && (
          <div className="bg-oneshot-card p-8 rounded-lg border border-oneshot-primary/20 text-center">
            <div className="text-6xl mb-4">🏢</div>
            <h3 className="text-xl font-bold mb-2">Venue Management</h3>
            <p className="text-oneshot-text-muted">Manage venues, tables, and venue settings</p>
          </div>
        )}

        {activeTab === 'bookings' && (
          <div className="bg-oneshot-card p-8 rounded-lg border border-oneshot-primary/20 text-center">
            <div className="text-6xl mb-4">📅</div>
            <h3 className="text-xl font-bold mb-2">Booking Management</h3>
            <p className="text-oneshot-text-muted">View and manage all table bookings</p>
          </div>
        )}

        {activeTab === 'challenges' && (
          <div className="bg-oneshot-card p-8 rounded-lg border border-oneshot-primary/20 text-center">
            <div className="text-6xl mb-4">⚔️</div>
            <h3 className="text-xl font-bold mb-2">Challenge Management</h3>
            <p className="text-oneshot-text-muted">Monitor and resolve challenges and disputes</p>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="bg-oneshot-card p-8 rounded-lg border border-oneshot-primary/20 text-center">
            <div className="text-6xl mb-4">📈</div>
            <h3 className="text-xl font-bold mb-2">Analytics Dashboard</h3>
            <p className="text-oneshot-text-muted">Comprehensive system analytics and reports</p>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="bg-oneshot-card p-8 rounded-lg border border-oneshot-primary/20 text-center">
            <div className="text-6xl mb-4">⚙️</div>
            <h3 className="text-xl font-bold mb-2">System Gear</h3>
            <p className="text-oneshot-text-muted">Configure system-wide settings and preferences</p>
          </div>
        )}

        {/* Fraud Detection Tab */}
        {activeTab === 'fraud' && (
          <div className="space-y-6">
            <div className="bg-oneshot-card p-6 rounded-lg border border-oneshot-primary/20">
              <h3 className="text-lg font-bold mb-4">🛡️ Fraud Detection</h3>
              <p className="text-oneshot-text-muted mb-4">Monitor and manage fraud detection alerts</p>
              <FraudDetectionDashboard />
            </div>
          </div>
        )}

        {/* Audit Log Tab */}
        {activeTab === 'audit' && (
          <div className="space-y-6">
            <div className="bg-oneshot-card p-6 rounded-lg border border-oneshot-primary/20">
              <h3 className="text-lg font-bold mb-4">📋 Audit Log</h3>
              <div className="space-y-3">
                {auditLogs.map((log) => (
                  <div key={log.id} className="flex items-center justify-between p-3 bg-oneshot-bg rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-oneshot-primary rounded-full"></div>
                      <div>
                        <div className="font-medium">{log.action.replace('_', ' ')}</div>
                        <div className="text-sm text-oneshot-text-muted">{log.details}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium">{log.user}</div>
                      <div className="text-xs text-oneshot-text-muted">{formatDate(log.timestamp)}</div>
                      <div className="text-xs text-oneshot-text-muted">{log.ipAddress}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* User Detail Modal */}
      {showUserModal && selectedUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-oneshot-card rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">User Details</h3>
              <button
                onClick={() => setShowUserModal(false)}
                className="text-oneshot-text-muted hover:text-oneshot-text"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm text-oneshot-text-muted">Nickname</label>
                <div className="font-medium">{selectedUser.nickname}</div>
              </div>
              <div>
                <label className="text-sm text-oneshot-text-muted">Email</label>
                <div className="font-medium">{selectedUser.email}</div>
              </div>
              <div>
                <label className="text-sm text-oneshot-text-muted">Phone</label>
                <div className="font-medium">{selectedUser.phone}</div>
              </div>
              <div>
                <label className="text-sm text-oneshot-text-muted">Role</label>
                <div className="font-medium">{selectedUser.role}</div>
              </div>
              <div>
                <label className="text-sm text-oneshot-text-muted">Wallet Balance</label>
                <div className="font-medium text-oneshot-primary">{formatCurrency(selectedUser.walletBalance)}</div>
              </div>
            </div>

            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => handleUserAction(selectedUser.id, 'impersonate')}
                className="flex-1 bg-oneshot-primary text-oneshot-bg py-2 rounded font-bold hover:bg-green-400 transition-colors"
              >
                Impersonate User
              </button>
              <button
                onClick={() => handleUserAction(selectedUser.id, 'ban')}
                className="flex-1 bg-oneshot-danger text-oneshot-bg py-2 rounded font-bold hover:bg-red-400 transition-colors"
              >
                Ban User
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;