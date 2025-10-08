// Offline storage utilities for PWA functionality

interface OfflineData {
  id: string;
  type: string;
  data: any;
  timestamp: number;
  synced: boolean;
}

class OfflineStorageManager {
  private dbName = 'CottonGinningOfflineDB';
  private dbVersion = 1;
  private db: IDBDatabase | null = null;

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onerror = () => {
        console.error('Failed to open IndexedDB');
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        // Create object stores
        if (!db.objectStoreNames.contains('offlineData')) {
          const store = db.createObjectStore('offlineData', { keyPath: 'id' });
          store.createIndex('type', 'type', { unique: false });
          store.createIndex('timestamp', 'timestamp', { unique: false });
          store.createIndex('synced', 'synced', { unique: false });
        }
      };
    });
  }

  async saveOfflineData(type: string, data: any): Promise<string> {
    if (!this.db) {
      await this.init();
    }

    const id = `${type}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const offlineData: OfflineData = {
      id,
      type,
      data,
      timestamp: Date.now(),
      synced: false
    };

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['offlineData'], 'readwrite');
      const store = transaction.objectStore('offlineData');
      const request = store.add(offlineData);

      request.onsuccess = () => {
        console.log('Data saved offline:', id);
        this.updatePendingCount();
        resolve(id);
      };

      request.onerror = () => {
        console.error('Failed to save offline data');
        reject(request.error);
      };
    });
  }

  async getOfflineData(type?: string): Promise<OfflineData[]> {
    if (!this.db) {
      await this.init();
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['offlineData'], 'readonly');
      const store = transaction.objectStore('offlineData');
      
      let request: IDBRequest;
      if (type) {
        const index = store.index('type');
        request = index.getAll(type);
      } else {
        request = store.getAll();
      }

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  async getUnsyncedData(): Promise<OfflineData[]> {
    if (!this.db) {
      await this.init();
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['offlineData'], 'readonly');
      const store = transaction.objectStore('offlineData');
      const index = store.index('synced');
      const request = index.getAll(false);

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  async markAsSynced(id: string): Promise<void> {
    if (!this.db) {
      await this.init();
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['offlineData'], 'readwrite');
      const store = transaction.objectStore('offlineData');
      const getRequest = store.get(id);

      getRequest.onsuccess = () => {
        const data = getRequest.result;
        if (data) {
          data.synced = true;
          const putRequest = store.put(data);
          
          putRequest.onsuccess = () => {
            console.log('Data marked as synced:', id);
            this.updatePendingCount();
            resolve();
          };
          
          putRequest.onerror = () => {
            reject(putRequest.error);
          };
        } else {
          resolve();
        }
      };

      getRequest.onerror = () => {
        reject(getRequest.error);
      };
    });
  }

  async deleteOfflineData(id: string): Promise<void> {
    if (!this.db) {
      await this.init();
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['offlineData'], 'readwrite');
      const store = transaction.objectStore('offlineData');
      const request = store.delete(id);

      request.onsuccess = () => {
        console.log('Offline data deleted:', id);
        this.updatePendingCount();
        resolve();
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  async clearSyncedData(): Promise<void> {
    const syncedData = await this.getOfflineData();
    const syncedItems = syncedData.filter(item => item.synced);
    
    for (const item of syncedItems) {
      await this.deleteOfflineData(item.id);
    }
  }

  private async updatePendingCount(): Promise<void> {
    try {
      const unsyncedData = await this.getUnsyncedData();
      const count = unsyncedData.length;
      
      // Update localStorage for quick access
      localStorage.setItem('offline-pending-count', count.toString());
      
      // Dispatch custom event for UI updates
      window.dispatchEvent(new CustomEvent('offline-data-changed', { 
        detail: { count } 
      }));
    } catch (error) {
      console.error('Failed to update pending count:', error);
    }
  }

  // Fallback to localStorage if IndexedDB is not available
  async saveToLocalStorage(key: string, data: any): Promise<void> {
    try {
      const existingData = JSON.parse(localStorage.getItem(key) || '[]');
      existingData.push({
        ...data,
        id: `${key}_${Date.now()}`,
        timestamp: Date.now(),
        synced: false
      });
      localStorage.setItem(key, JSON.stringify(existingData));
      
      // Update pending count
      const pendingData = JSON.parse(localStorage.getItem('offline-pending-data') || '[]');
      pendingData.push(data);
      localStorage.setItem('offline-pending-data', JSON.stringify(pendingData));
    } catch (error) {
      console.error('Failed to save to localStorage:', error);
    }
  }

  async getFromLocalStorage(key: string): Promise<any[]> {
    try {
      return JSON.parse(localStorage.getItem(key) || '[]');
    } catch (error) {
      console.error('Failed to get from localStorage:', error);
      return [];
    }
  }
}

// Export singleton instance
export const offlineStorage = new OfflineStorageManager();

// Utility functions for offline operations
export const saveOfflineTransaction = async (type: string, data: any): Promise<void> => {
  try {
    if ('indexedDB' in window) {
      await offlineStorage.saveOfflineData(type, data);
    } else {
      await offlineStorage.saveToLocalStorage(`offline-${type}`, data);
    }
  } catch (error) {
    console.error('Failed to save offline transaction:', error);
    // Fallback to localStorage
    await offlineStorage.saveToLocalStorage(`offline-${type}`, data);
  }
};

export const syncOfflineData = async (): Promise<void> => {
  try {
    const unsyncedData = await offlineStorage.getUnsyncedData();
    
    for (const item of unsyncedData) {
      try {
        // In a real app, you would send this to your server
        console.log('Syncing offline data:', item);
        
        // Mark as synced after successful upload
        await offlineStorage.markAsSynced(item.id);
      } catch (error) {
        console.error('Failed to sync item:', item.id, error);
      }
    }
    
    // Clean up synced data
    await offlineStorage.clearSyncedData();
  } catch (error) {
    console.error('Failed to sync offline data:', error);
  }
};

export const isOnline = (): boolean => {
  return navigator.onLine;
};

export const waitForOnline = (): Promise<void> => {
  return new Promise((resolve) => {
    if (navigator.onLine) {
      resolve();
    } else {
      const handleOnline = () => {
        window.removeEventListener('online', handleOnline);
        resolve();
      };
      window.addEventListener('online', handleOnline);
    }
  });
};