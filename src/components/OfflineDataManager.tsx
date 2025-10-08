import React, { useState, useEffect } from 'react';
import { Database, Download, Upload, Trash2, Clock, CheckCircle, XCircle, RefreshCw, AlertCircle } from 'lucide-react';
import { offlineStorage, syncOfflineData } from '../utils/offlineStorage';

interface OfflineDataItem {
  id: string;
  type: string;
  data: any;
  timestamp: number;
  synced: boolean;
}

const OfflineDataManager: React.FC = () => {
  const [offlineData, setOfflineData] = useState<OfflineDataItem[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'synced' | 'pending'>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    synced: 0,
    pending: 0,
    totalSize: 0
  });

  useEffect(() => {
    loadOfflineData();

    const handleOfflineDataChanged = () => {
      loadOfflineData();
    };

    window.addEventListener('offline-data-changed', handleOfflineDataChanged);

    return () => {
      window.removeEventListener('offline-data-changed', handleOfflineDataChanged);
    };
  }, []);

  const loadOfflineData = async () => {
    setIsLoading(true);
    try {
      const data = await offlineStorage.getOfflineData();
      setOfflineData(data);

      const synced = data.filter(item => item.synced).length;
      const pending = data.filter(item => !item.synced).length;
      const totalSize = JSON.stringify(data).length;

      setStats({
        total: data.length,
        synced,
        pending,
        totalSize
      });
    } catch (error) {
      console.error('Failed to load offline data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      await syncOfflineData();
      await loadOfflineData();
    } catch (error) {
      console.error('Failed to sync data:', error);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this offline data?')) {
      try {
        await offlineStorage.deleteOfflineData(id);
        await loadOfflineData();
      } catch (error) {
        console.error('Failed to delete offline data:', error);
      }
    }
  };

  const handleClearSynced = async () => {
    if (confirm('Are you sure you want to clear all synced data?')) {
      try {
        await offlineStorage.clearSyncedData();
        await loadOfflineData();
      } catch (error) {
        console.error('Failed to clear synced data:', error);
      }
    }
  };

  const filteredData = offlineData.filter(item => {
    if (filter === 'synced') return item.synced;
    if (filter === 'pending') return !item.synced;
    return true;
  });

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      'kapas-kharidi': 'Cotton Purchase',
      'kapas-selling': 'Cotton Selling',
      'cotton-bales': 'Cotton Bales',
      'dealer-transaction': 'Dealer Transaction',
      'payment': 'Payment',
      'kapashiya': 'Kapashiya Sales'
    };
    return labels[type] || type;
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      'kapas-kharidi': 'bg-green-100 text-green-700',
      'kapas-selling': 'bg-blue-100 text-blue-700',
      'cotton-bales': 'bg-purple-100 text-purple-700',
      'dealer-transaction': 'bg-orange-100 text-orange-700',
      'payment': 'bg-indigo-100 text-indigo-700',
      'kapashiya': 'bg-amber-100 text-amber-700'
    };
    return colors[type] || 'bg-gray-100 text-gray-700';
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
              <Database className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Offline Data Manager</h1>
              <p className="text-sm text-gray-500">Manage and sync your offline data</p>
            </div>
          </div>
          <button
            onClick={handleSync}
            disabled={isSyncing || stats.pending === 0}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync All'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl p-4 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Records</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <Database className="w-8 h-8 text-blue-600" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending Sync</p>
                <p className="text-2xl font-bold text-orange-600">{stats.pending}</p>
              </div>
              <Clock className="w-8 h-8 text-orange-600" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Synced</p>
                <p className="text-2xl font-bold text-green-600">{stats.synced}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Storage Used</p>
                <p className="text-2xl font-bold text-purple-600">{formatBytes(stats.totalSize)}</p>
              </div>
              <Download className="w-8 h-8 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              All ({stats.total})
            </button>
            <button
              onClick={() => setFilter('pending')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === 'pending'
                  ? 'bg-orange-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Pending ({stats.pending})
            </button>
            <button
              onClick={() => setFilter('synced')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === 'synced'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Synced ({stats.synced})
            </button>
          </div>

          {stats.synced > 0 && (
            <button
              onClick={handleClearSynced}
              className="flex items-center space-x-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear Synced</span>
            </button>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <RefreshCw className="w-8 h-8 text-gray-400 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading offline data...</p>
        </div>
      ) : filteredData.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <Database className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 text-lg font-medium">No offline data found</p>
          <p className="text-gray-500 text-sm mt-2">
            {filter === 'pending'
              ? 'All data has been synced'
              : filter === 'synced'
              ? 'No synced data available'
              : 'Your offline data will appear here'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredData.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getTypeColor(item.type)}`}>
                      {getTypeLabel(item.type)}
                    </span>
                    {item.synced ? (
                      <span className="flex items-center space-x-1 text-green-600 text-xs">
                        <CheckCircle className="w-4 h-4" />
                        <span>Synced</span>
                      </span>
                    ) : (
                      <span className="flex items-center space-x-1 text-orange-600 text-xs">
                        <Clock className="w-4 h-4" />
                        <span>Pending</span>
                      </span>
                    )}
                  </div>

                  <div className="text-sm text-gray-600 mb-2">
                    <Clock className="w-3 h-3 inline mr-1" />
                    {formatDate(item.timestamp)}
                  </div>

                  <details className="text-xs text-gray-500 bg-gray-50 rounded p-2">
                    <summary className="cursor-pointer font-medium text-gray-700">View Data</summary>
                    <pre className="mt-2 overflow-x-auto">
                      {JSON.stringify(item.data, null, 2)}
                    </pre>
                  </details>
                </div>

                <button
                  onClick={() => handleDelete(item.id)}
                  className="ml-4 p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {!navigator.onLine && (
        <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-yellow-900 font-medium">You are offline</h3>
              <p className="text-yellow-700 text-sm mt-1">
                Changes will be saved locally and synced automatically when you're back online.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OfflineDataManager;
