import React, { useState, useEffect } from 'react';
import { Cloud, CloudOff, CheckCircle, XCircle, RefreshCw, AlertTriangle } from 'lucide-react';
import { offlineStorage, syncOfflineData } from '../utils/offlineStorage';

const OfflineSync: React.FC = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSyncing, setIsSyncing] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'success' | 'error'>('idle');

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      autoSync();
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    const handleOfflineDataChanged = (e: any) => {
      setPendingCount(e.detail?.count || 0);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('offline-data-changed', handleOfflineDataChanged);

    loadPendingCount();
    loadLastSyncTime();

    const interval = setInterval(() => {
      if (navigator.onLine) {
        loadPendingCount();
      }
    }, 30000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('offline-data-changed', handleOfflineDataChanged);
      clearInterval(interval);
    };
  }, []);

  const loadPendingCount = async () => {
    try {
      const unsyncedData = await offlineStorage.getUnsyncedData();
      setPendingCount(unsyncedData.length);
    } catch (error) {
      console.error('Failed to load pending count:', error);
    }
  };

  const loadLastSyncTime = () => {
    const lastSync = localStorage.getItem('last-sync-time');
    if (lastSync) {
      setLastSyncTime(new Date(lastSync));
    }
  };

  const autoSync = async () => {
    if (pendingCount > 0) {
      await handleSync();
    }
  };

  const handleSync = async () => {
    setIsSyncing(true);
    setSyncStatus('idle');

    try {
      await syncOfflineData();
      await loadPendingCount();

      const now = new Date();
      setLastSyncTime(now);
      localStorage.setItem('last-sync-time', now.toISOString());

      setSyncStatus('success');
      setTimeout(() => setSyncStatus('idle'), 3000);
    } catch (error) {
      console.error('Sync failed:', error);
      setSyncStatus('error');
      setTimeout(() => setSyncStatus('idle'), 3000);
    } finally {
      setIsSyncing(false);
    }
  };

  const formatLastSync = () => {
    if (!lastSyncTime) return 'Never';

    const now = new Date();
    const diff = now.getTime() - lastSyncTime.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    return 'Just now';
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          {isOnline ? (
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
              <Cloud className="w-5 h-5 text-green-600" />
            </div>
          ) : (
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
              <CloudOff className="w-5 h-5 text-red-600" />
            </div>
          )}
          <div>
            <h3 className="font-semibold text-gray-900">Sync Status</h3>
            <p className="text-sm text-gray-500">
              {isOnline ? 'Connected to cloud' : 'Working offline'}
            </p>
          </div>
        </div>

        {syncStatus === 'success' && (
          <CheckCircle className="w-6 h-6 text-green-600 animate-pulse" />
        )}
        {syncStatus === 'error' && (
          <XCircle className="w-6 h-6 text-red-600 animate-pulse" />
        )}
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <div>
            <p className="text-sm font-medium text-gray-700">Pending Changes</p>
            <p className="text-xs text-gray-500 mt-0.5">Waiting to sync</p>
          </div>
          <span className={`text-2xl font-bold ${pendingCount > 0 ? 'text-orange-600' : 'text-green-600'}`}>
            {pendingCount}
          </span>
        </div>

        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <div>
            <p className="text-sm font-medium text-gray-700">Last Sync</p>
            <p className="text-xs text-gray-500 mt-0.5">{formatLastSync()}</p>
          </div>
          {lastSyncTime && (
            <CheckCircle className="w-5 h-5 text-green-600" />
          )}
        </div>
      </div>

      <button
        onClick={handleSync}
        disabled={!isOnline || isSyncing || pendingCount === 0}
        className="w-full mt-4 flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed transition-all shadow-sm"
      >
        <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
        <span className="font-medium">
          {isSyncing
            ? 'Syncing...'
            : pendingCount > 0
            ? `Sync ${pendingCount} Change${pendingCount > 1 ? 's' : ''}`
            : 'All Synced'}
        </span>
      </button>

      {!isOnline && pendingCount > 0 && (
        <div className="mt-4 flex items-start space-x-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <AlertTriangle className="w-4 h-4 text-yellow-600 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-yellow-700">
            You have {pendingCount} pending change{pendingCount > 1 ? 's' : ''} that will sync automatically when you're back online.
          </p>
        </div>
      )}
    </div>
  );
};

export default OfflineSync;
