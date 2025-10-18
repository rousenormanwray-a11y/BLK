import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../contexts/AuthContext';
import { apiService } from '../../services/api';

interface Table {
  id: string;
  name: string;
  status: 'available' | 'occupied' | 'maintenance' | 'reserved';
  players: number;
  timeRemaining: string | null;
  currentUser: string | null;
  bookingId: string | null;
  startTime: string | null;
  endTime: string | null;
}

interface CheckIn {
  id: string;
  user: string;
  table: string;
  checkInTime: string;
  duration: number;
  status: 'active' | 'completed' | 'extended';
}

interface Maintenance {
  id: string;
  table: string;
  issue: string;
  reportedBy: string;
  reportedAt: string;
  status: 'reported' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
}

const AttendantConsole: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'tables' | 'checkin' | 'maintenance' | 'scoring'>('tables');
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [showTableModal, setShowTableModal] = useState(false);
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [qrCode, setQrCode] = useState('');

  // Fetch tables data
  const { data: tables, isLoading: tablesLoading } = useQuery({
    queryKey: ['attendantTables'],
    queryFn: () => apiService.getAttendantTables(),
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch check-ins data
  const { data: checkIns, isLoading: checkInsLoading } = useQuery({
    queryKey: ['attendantCheckIns'],
    queryFn: () => apiService.getCustomerServices(),
    refetchInterval: 60000, // Refresh every minute
  });

  // Fetch maintenance data
  const { data: maintenance, isLoading: maintenanceLoading } = useQuery({
    queryKey: ['attendantMaintenance'],
    queryFn: () => apiService.getCustomerServices(),
    refetchInterval: 2 * 60 * 1000, // Refresh every 2 minutes
  });

  // Handle table actions
  const updateTableMutation = useMutation({
    mutationFn: ({ tableId, action, data }: { tableId: string; action: string; data?: any }) => 
      apiService.post(`/attendant/tables/${tableId}/update`, { action, ...data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendantTables'] });
    },
  });

  const handleTableAction = (tableId: string, action: string, data?: any) => {
    updateTableMutation.mutate({ tableId, action, data });
  };

  // Handle check-in actions
  const checkInMutation = useMutation({
    mutationFn: (data: { userId: string; tableId: string; duration: number }) => 
      apiService.createCheckIn(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendantCheckIns'] });
      queryClient.invalidateQueries({ queryKey: ['attendantTables'] });
    },
  });

  const handleCheckIn = (userId: string, tableId: string, duration: number) => {
    checkInMutation.mutate({ userId, tableId, duration });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'occupied': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'maintenance': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'reserved': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-500/20 text-red-400';
      case 'medium': return 'bg-yellow-500/20 text-yellow-400';
      case 'low': return 'bg-green-500/20 text-green-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };


  const handleQRScan = () => {
    setShowQRScanner(true);
  };

  const handleQRSubmit = () => {
    console.log('QR Code scanned:', qrCode);
    // Process QR code for check-in
    setShowQRScanner(false);
    setQrCode('');
  };

  const formatTime = (timeString: string | null) => {
    if (!timeString) return 'N/A';
    return new Date(timeString).toLocaleTimeString('en-NG', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const availableTables = (tables?.data || []).filter((table: any) => table.status === 'available').length;
  const occupiedTables = (tables?.data || []).filter((table: any) => table.status === 'occupied').length;
  const maintenanceTables = (tables?.data || []).filter((table: any) => table.status === 'maintenance').length;

  return (
    <div className="min-h-screen bg-oneshot-bg text-oneshot-text">
      {/* Header */}
      <div className="bg-oneshot-card border-b border-oneshot-primary/20 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-oneshot-primary">🎱 Attendant Console</h1>
            <p className="text-oneshot-text-muted">Table Management & Operations</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <div className="text-sm text-oneshot-text-muted">Attendant</div>
              <div className="font-bold">{user?.nickname || 'Attendant'}</div>
            </div>
            <div className="w-10 h-10 bg-oneshot-primary rounded-full flex items-center justify-center">
              <span className="text-oneshot-bg font-bold">🎱</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        {/* Navigation Tabs */}
        <div className="flex bg-oneshot-card rounded-lg p-1 mb-6 overflow-x-auto">
          {[
            { id: 'tables', label: 'Tables', icon: '🎱' },
            { id: 'checkin', label: 'Check-in', icon: '✅' },
            { id: 'maintenance', label: 'Maintenance', icon: '🔧' },
            { id: 'scoring', label: 'Scoring', icon: '📊' }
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

        {/* Tables Tab */}
        {activeTab === 'tables' && (
          <div className="space-y-6">
            {/* Table Status Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-oneshot-card p-4 rounded-lg border border-green-500/20 text-center">
                <div className="text-2xl font-bold text-green-400">{availableTables}</div>
                <div className="text-sm text-oneshot-text-muted">Available</div>
              </div>
              <div className="bg-oneshot-card p-4 rounded-lg border border-blue-500/20 text-center">
                <div className="text-2xl font-bold text-blue-400">{occupiedTables}</div>
                <div className="text-sm text-oneshot-text-muted">Occupied</div>
              </div>
              <div className="bg-oneshot-card p-4 rounded-lg border border-red-500/20 text-center">
                <div className="text-2xl font-bold text-red-400">{maintenanceTables}</div>
                <div className="text-sm text-oneshot-text-muted">Maintenance</div>
              </div>
              <div className="bg-oneshot-card p-4 rounded-lg border border-yellow-500/20 text-center">
                <div className="text-2xl font-bold text-yellow-400">{(tables?.data || []).filter((t: any) => t.status === 'reserved').length}</div>
                <div className="text-sm text-oneshot-text-muted">Reserved</div>
              </div>
            </div>

            {/* Tables Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(tables?.data || []).map((table: any) => (
                <div
                  key={table.id}
                  className={`bg-oneshot-card p-4 rounded-lg border-2 cursor-pointer transition-all hover:scale-105 ${getStatusColor(table.status)}`}
                  onClick={() => {
                    setSelectedTable(table);
                    setShowTableModal(true);
                  }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-bold text-lg">{table.name}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${getStatusColor(table.status)}`}>
                      {table.status.toUpperCase()}
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-oneshot-text-muted">Players:</span>
                      <span className="font-medium">{table.players}</span>
                    </div>
                    
                    {table.currentUser && (
                      <div className="flex justify-between">
                        <span className="text-sm text-oneshot-text-muted">User:</span>
                        <span className="font-medium">{table.currentUser}</span>
                      </div>
                    )}
                    
                    {table.timeRemaining && (
                      <div className="flex justify-between">
                        <span className="text-sm text-oneshot-text-muted">Time:</span>
                        <span className="font-medium text-oneshot-accent">{table.timeRemaining}</span>
                      </div>
                    )}
                    
                    {table.startTime && table.endTime && (
                      <div className="flex justify-between">
                        <span className="text-sm text-oneshot-text-muted">Session:</span>
                        <span className="font-medium text-xs">{formatTime(table.startTime)} - {formatTime(table.endTime)}</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-3 flex space-x-2">
                    {table.status === 'available' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTableAction(table.id, 'checkin');
                        }}
                        className="flex-1 bg-oneshot-primary text-oneshot-bg py-2 rounded text-sm font-bold hover:bg-green-400 transition-colors"
                      >
                        Check-in
                      </button>
                    )}
                    {table.status === 'occupied' && (
                      <>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTableAction(table.id, 'extend');
                          }}
                          className="flex-1 bg-oneshot-accent text-oneshot-bg py-2 rounded text-sm font-bold hover:bg-orange-400 transition-colors"
                        >
                          Extend
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTableAction(table.id, 'checkout');
                          }}
                          className="flex-1 bg-oneshot-danger text-oneshot-bg py-2 rounded text-sm font-bold hover:bg-red-400 transition-colors"
                        >
                          Check-out
                        </button>
                      </>
                    )}
                    {table.status === 'maintenance' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTableAction(table.id, 'complete_maintenance');
                        }}
                        className="flex-1 bg-green-500 text-white py-2 rounded text-sm font-bold hover:bg-green-400 transition-colors"
                      >
                        Complete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Check-in Tab */}
        {activeTab === 'checkin' && (
          <div className="space-y-6">
            {/* QR Scanner Section */}
            <div className="bg-oneshot-card p-6 rounded-lg border border-oneshot-primary/20">
              <h3 className="text-lg font-bold mb-4">📱 QR Code Check-in</h3>
              <div className="flex flex-col md:flex-row gap-4">
                <button
                  onClick={handleQRScan}
                  className="flex-1 bg-oneshot-primary text-oneshot-bg py-4 rounded-lg font-bold hover:bg-green-400 transition-colors flex items-center justify-center space-x-2"
                >
                  <span>📱</span>
                  <span>Scan QR Code</span>
                </button>
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="Or enter booking ID manually..."
                    className="w-full p-4 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Active Check-ins */}
            <div className="bg-oneshot-card p-6 rounded-lg border border-oneshot-primary/20">
              <h3 className="text-lg font-bold mb-4">✅ Active Check-ins</h3>
              <div className="space-y-3">
                {(checkIns?.data || []).map((checkIn: any) => (
                  <div key={checkIn.id} className="flex items-center justify-between p-3 bg-oneshot-bg rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                        <span className="text-oneshot-primary font-bold">✅</span>
                      </div>
                      <div>
                        <div className="font-medium">{checkIn.user}</div>
                        <div className="text-sm text-oneshot-text-muted">{checkIn.table} • {checkIn.duration} min</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium">{checkIn.checkInTime}</div>
                      <div className="text-xs text-oneshot-text-muted">{checkIn.status}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Maintenance Tab */}
        {activeTab === 'maintenance' && (
          <div className="space-y-6">
            {/* Report New Issue */}
            <div className="bg-oneshot-card p-6 rounded-lg border border-oneshot-primary/20">
              <h3 className="text-lg font-bold mb-4">🔧 Report Maintenance Issue</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <select className="p-3 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none">
                  <option>Select Table</option>
                  {(tables?.data || []).map((table: any) => (
                    <option key={table.id} value={table.id}>{table.name}</option>
                  ))}
                </select>
                <select className="p-3 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none">
                  <option>Select Priority</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
                <button className="bg-oneshot-primary text-oneshot-bg py-3 rounded-lg font-bold hover:bg-green-400 transition-colors">
                  Report Issue
                </button>
              </div>
            </div>

            {/* Maintenance Issues */}
            <div className="bg-oneshot-card p-6 rounded-lg border border-oneshot-primary/20">
              <h3 className="text-lg font-bold mb-4">📋 Maintenance Issues</h3>
              <div className="space-y-3">
                {(maintenance?.data || []).map((issue: any) => (
                  <div key={issue.id} className="flex items-center justify-between p-3 bg-oneshot-bg rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                        <span className="text-oneshot-primary font-bold">🔧</span>
                      </div>
                      <div>
                        <div className="font-medium">{issue.table}</div>
                        <div className="text-sm text-oneshot-text-muted">{issue.issue}</div>
                        <div className="text-xs text-oneshot-text-muted">Reported by {issue.reportedBy}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${getPriorityColor(issue.priority)}`}>
                        {issue.priority.toUpperCase()}
                      </span>
                      <div className="text-xs text-oneshot-text-muted mt-1">{new Date(issue.reportedAt).toLocaleString('en-NG')}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Scoring Tab */}
        {activeTab === 'scoring' && (
          <div className="space-y-6">
            <div className="bg-oneshot-card p-8 rounded-lg border border-oneshot-primary/20 text-center">
              <div className="text-6xl mb-4">📊</div>
              <h3 className="text-xl font-bold mb-2">Match Scoring</h3>
              <p className="text-oneshot-text-muted">Track and manage ongoing matches</p>
            </div>
          </div>
        )}
      </div>

      {/* Table Detail Modal */}
      {showTableModal && selectedTable && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-oneshot-card rounded-lg p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Table Details</h3>
              <button
                onClick={() => setShowTableModal(false)}
                className="text-oneshot-text-muted hover:text-oneshot-text"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm text-oneshot-text-muted">Table Name</label>
                <div className="font-medium">{selectedTable.name}</div>
              </div>
              <div>
                <label className="text-sm text-oneshot-text-muted">Status</label>
                <div className="font-medium">{selectedTable.status}</div>
              </div>
              {selectedTable.currentUser && (
                <div>
                  <label className="text-sm text-oneshot-text-muted">Current User</label>
                  <div className="font-medium">{selectedTable.currentUser}</div>
                </div>
              )}
              {selectedTable.timeRemaining && (
                <div>
                  <label className="text-sm text-oneshot-text-muted">Time Remaining</label>
                  <div className="font-medium text-oneshot-accent">{selectedTable.timeRemaining}</div>
                </div>
              )}
            </div>

            <div className="flex space-x-3 mt-6">
              {selectedTable.status === 'available' && (
                <button className="flex-1 bg-oneshot-primary text-oneshot-bg py-2 rounded font-bold hover:bg-green-400 transition-colors">
                  Check-in User
                </button>
              )}
              {selectedTable.status === 'occupied' && (
                <>
                  <button className="flex-1 bg-oneshot-accent text-oneshot-bg py-2 rounded font-bold hover:bg-orange-400 transition-colors">
                    Extend Time
                  </button>
                  <button className="flex-1 bg-oneshot-danger text-oneshot-bg py-2 rounded font-bold hover:bg-red-400 transition-colors">
                    Check-out
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* QR Scanner Modal */}
      {showQRScanner && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-oneshot-card rounded-lg p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Scan QR Code</h3>
              <button
                onClick={() => setShowQRScanner(false)}
                className="text-oneshot-text-muted hover:text-oneshot-text"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="bg-oneshot-bg p-8 rounded-lg text-center">
                <div className="text-4xl mb-4">📱</div>
                <div className="text-oneshot-text-muted">Camera overlay would appear here</div>
                <div className="text-sm text-oneshot-text-muted mt-2">Or enter QR code manually:</div>
              </div>
              
              <input
                type="text"
                placeholder="Enter QR code..."
                value={qrCode}
                onChange={(e) => setQrCode(e.target.value)}
                className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted/20 rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none"
              />
            </div>

            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setShowQRScanner(false)}
                className="flex-1 bg-oneshot-text-muted/20 text-oneshot-text-muted py-2 rounded font-bold hover:bg-oneshot-text-muted/30 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleQRSubmit}
                className="flex-1 bg-oneshot-primary text-oneshot-bg py-2 rounded font-bold hover:bg-green-400 transition-colors"
              >
                Process Check-in
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendantConsole;