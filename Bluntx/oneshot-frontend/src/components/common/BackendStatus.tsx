import React, { useState, useEffect } from 'react';
import { apiService } from '../../services/api';

interface BackendStatusProps {
  showDetails?: boolean;
}

const BackendStatus: React.FC<BackendStatusProps> = ({ showDetails = false }) => {
  const [status, setStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [lastCheck, setLastCheck] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  const checkBackendStatus = async () => {
    setStatus('checking');
    setError(null);
    
    try {
      // Try to reach the health endpoint
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8001/api'}/health`);
      
      if (response.ok) {
        const data = await response.json();
        setStatus('online');
        setLastCheck(new Date());
      } else {
        setStatus('offline');
        setError(`HTTP ${response.status}: ${response.statusText}`);
        setLastCheck(new Date());
      }
    } catch (err) {
      setStatus('offline');
      setError(err instanceof Error ? err.message : 'Connection failed');
      setLastCheck(new Date());
    }
  };

  useEffect(() => {
    checkBackendStatus();
    
    // Check every 30 seconds
    const interval = setInterval(checkBackendStatus, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const getStatusColor = () => {
    switch (status) {
      case 'online': return 'text-green-400';
      case 'offline': return 'text-red-400';
      case 'checking': return 'text-yellow-400';
      default: return 'text-gray-400';
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'online': return '🟢';
      case 'offline': return '🔴';
      case 'checking': return '🟡';
      default: return '⚪';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'online': return 'Backend Online';
      case 'offline': return 'Backend Offline';
      case 'checking': return 'Checking...';
      default: return 'Unknown';
    }
  };

  if (!showDetails) {
    return (
      <div className="flex items-center space-x-2">
        <span className="text-sm">{getStatusIcon()}</span>
        <span className={`text-xs ${getStatusColor()}`}>
          {getStatusText()}
        </span>
      </div>
    );
  }

  return (
    <div className="bg-oneshot-card rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-bold">Backend Status</h3>
        <button
          onClick={checkBackendStatus}
          disabled={status === 'checking'}
          className="text-xs bg-oneshot-primary text-oneshot-bg px-3 py-1 rounded font-bold hover:bg-green-400 transition-colors disabled:opacity-50"
        >
          {status === 'checking' ? 'Checking...' : 'Refresh'}
        </button>
      </div>
      
      <div className="space-y-3">
        <div className="flex items-center space-x-3">
          <span className="text-2xl">{getStatusIcon()}</span>
          <div>
            <div className={`font-bold ${getStatusColor()}`}>
              {getStatusText()}
            </div>
            {lastCheck && (
              <div className="text-xs text-oneshot-text-muted">
                Last checked: {lastCheck.toLocaleTimeString()}
              </div>
            )}
          </div>
        </div>

        {error && (
          <div className="bg-oneshot-bg rounded p-3">
            <div className="text-sm font-medium text-red-400 mb-1">Error Details:</div>
            <div className="text-xs text-oneshot-text-muted break-words">{error}</div>
          </div>
        )}

        <div className="text-xs text-oneshot-text-muted">
          <div><strong>API URL:</strong> {process.env.REACT_APP_API_URL || 'http://localhost:8001/api'}</div>
          <div><strong>Environment:</strong> {process.env.NODE_ENV}</div>
        </div>

        {status === 'offline' && (
          <div className="bg-yellow-500/20 border border-yellow-500/30 rounded p-3">
            <div className="text-sm font-medium text-yellow-400 mb-2">Troubleshooting:</div>
            <ul className="text-xs text-oneshot-text-muted space-y-1">
              <li>• Check if backend server is running</li>
              <li>• Verify the API URL is correct</li>
              <li>• Check network connectivity</li>
              <li>• Look for CORS issues in browser console</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default BackendStatus;
