import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, Download, RefreshCw } from 'lucide-react';

const OfflineIndicator: React.FC = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showOfflineMessage, setShowOfflineMessage] = useState(false);
  const [pendingData, setPendingData] = useState(0);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowOfflineMessage(false);
      // Sync pending data when coming back online
      syncPendingData();
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShowOfflineMessage(true);
      // Hide message after 5 seconds
      setTimeout(() => setShowOfflineMessage(false), 5000);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Check for pending offline data
    checkPendingData();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const checkPendingData = () => {
    // Check localStorage for pending data
    const offlineData = localStorage.getItem('offline-pending-data');
    if (offlineData) {
      try {
        const data = JSON.parse(offlineData);
        setPendingData(data.length || 0);
      } catch (error) {
        console.error('Error parsing offline data:', error);
      }
    }
  };

  const syncPendingData = async () => {
    if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
      try {
        const registration = await navigator.serviceWorker.ready;
        await registration.sync.register('background-sync');
        console.log('Background sync registered');
        
        // Clear pending data count after sync
        setTimeout(() => {
          setPendingData(0);
          localStorage.removeItem('offline-pending-data');
        }, 2000);
      } catch (error) {
        console.error('Background sync registration failed:', error);
      }
    }
  };

  const handleRetry = () => {
    window.location.reload();
  };

  if (!showOfflineMessage && isOnline && pendingData === 0) {
    return null;
  }

  return (
    <>
      {/* Offline Status Bar */}
      <div className={`fixed top-0 left-0 right-0 z-50 transition-transform duration-300 ${
        !isOnline ? 'translate-y-0' : '-translate-y-full'
      }`}>
        <div className="bg-red-600 text-white px-4 py-2 text-center text-sm font-medium">
          <div className="flex items-center justify-center space-x-2">
            <WifiOff className="w-4 h-4" />
            <span>You're offline. Some features may not be available.</span>
          </div>
        </div>
      </div>

      {/* Online Status with Pending Data */}
      {isOnline && pendingData > 0 && (
        <div className="fixed top-0 left-0 right-0 z-50">
          <div className="bg-yellow-600 text-white px-4 py-2 text-center text-sm font-medium">
            <div className="flex items-center justify-center space-x-2">
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Syncing {pendingData} pending changes...</span>
            </div>
          </div>
        </div>
      )}

      {/* Offline Message Toast */}
      {showOfflineMessage && (
        <div className="fixed bottom-4 right-4 z-50 animate-slideInUp">
          <div className="bg-red-600 text-white rounded-lg shadow-lg p-4 max-w-sm">
            <div className="flex items-start space-x-3">
              <WifiOff className="w-5 h-5 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <h4 className="font-medium">Connection Lost</h4>
                <p className="text-sm text-red-100 mt-1">
                  You're now offline. Your data will be saved locally and synced when connection is restored.
                </p>
                <button
                  onClick={handleRetry}
                  className="mt-2 text-sm bg-red-700 hover:bg-red-800 px-3 py-1 rounded transition-colors"
                >
                  Retry Connection
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Connection Status Indicator */}
      <div className="fixed bottom-4 left-4 z-40">
        <div className={`flex items-center space-x-2 px-3 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
          isOnline 
            ? 'bg-green-100 text-green-800 border border-green-200' 
            : 'bg-red-100 text-red-800 border border-red-200'
        }`}>
          {isOnline ? (
            <>
              <Wifi className="w-4 h-4" />
              <span className="hidden sm:inline">Online</span>
            </>
          ) : (
            <>
              <WifiOff className="w-4 h-4" />
              <span className="hidden sm:inline">Offline</span>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default OfflineIndicator;