import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Save, Download, Upload, Trash2, RefreshCw, Moon, Sun, Palette } from 'lucide-react';
import { STORAGE_KEYS_EXPORT, exportToCSV, getFromLocalStorage } from '../utils/storage';

interface AppSettings {
  theme: 'light' | 'dark' | 'auto';
  colorScheme: 'green' | 'blue' | 'purple' | 'orange';
  autoBackup: boolean;
  notifications: boolean;
  companyName: string;
  gstNumber: string;
  mobile: string;
  email: string;
  address: string;
}

const Settings: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings>({
    theme: 'light',
    colorScheme: 'green',
    autoBackup: true,
    notifications: true,
    companyName: 'Deep Cotton Ginning Industries',
    gstNumber: '248M1IL504MK1Z',
    mobile: '9737468847',
    email: 'deeprathod9797@gmail.com',
    address: 'Patan Pipardi Road'
  });

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = () => {
    const savedSettings = localStorage.getItem('app-settings');
    if (savedSettings) {
      setSettings({ ...settings, ...JSON.parse(savedSettings) });
    }
  };

  const saveSettings = () => {
    setIsLoading(true);
    localStorage.setItem('app-settings', JSON.stringify(settings));
    
    // Apply theme changes
    document.documentElement.setAttribute('data-theme', settings.theme);
    document.documentElement.setAttribute('data-color-scheme', settings.colorScheme);
    
    setTimeout(() => {
      setIsLoading(false);
      alert('Settings saved successfully!');
    }, 1000);
  };

  const exportAllData = () => {
    const allData = {
      kapasKharidi: getFromLocalStorage(STORAGE_KEYS_EXPORT.KAPAS_KHARIDI),
      kapasSelling: getFromLocalStorage(STORAGE_KEYS_EXPORT.KAPAS_SELLING),
      cottonBales: getFromLocalStorage(STORAGE_KEYS_EXPORT.COTTON_BALES),
      dealerTransactions: getFromLocalStorage(STORAGE_KEYS_EXPORT.DEALER_TRANSACTIONS),
      payments: getFromLocalStorage(STORAGE_KEYS_EXPORT.PAYMENTS),
      paymentInstallments: getFromLocalStorage(STORAGE_KEYS_EXPORT.PAYMENT_INSTALLMENTS),
      settings: settings,
      exportDate: new Date().toISOString()
    };

    const dataStr = JSON.stringify(allData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cotton-ginning-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        
        if (confirm('This will replace all existing data. Are you sure?')) {
          Object.keys(STORAGE_KEYS_EXPORT).forEach(key => {
            const storageKey = STORAGE_KEYS_EXPORT[key as keyof typeof STORAGE_KEYS_EXPORT];
            if (data[key]) {
              localStorage.setItem(storageKey, JSON.stringify(data[key]));
            }
          });
          
          if (data.settings) {
            setSettings(data.settings);
            localStorage.setItem('app-settings', JSON.stringify(data.settings));
          }
          
          alert('Data imported successfully! Please refresh the page.');
        }
      } catch (error) {
        alert('Invalid backup file format!');
      }
    };
    reader.readAsText(file);
  };

  const clearAllData = () => {
    if (confirm('This will delete ALL data permanently. Are you sure?')) {
      if (confirm('This action cannot be undone. Continue?')) {
        Object.values(STORAGE_KEYS_EXPORT).forEach(key => {
          localStorage.removeItem(key);
        });
        localStorage.removeItem('app-settings');
        alert('All data cleared successfully! Please refresh the page.');
      }
    }
  };

  const resetToDefaults = () => {
    if (confirm('Reset all settings to default values?')) {
      const defaultSettings: AppSettings = {
        theme: 'light',
        colorScheme: 'green',
        autoBackup: true,
        notifications: true,
        companyName: 'Deep Cotton Ginning Industries',
        gstNumber: '248M1IL504MK1Z',
        mobile: '9737468847',
        email: 'deeprathod9797@gmail.com',
        address: 'Patan Pipardi Road'
      };
      setSettings(defaultSettings);
    }
  };

  const colorSchemes = [
    { name: 'green', label: 'Green', color: 'bg-green-500' },
    { name: 'blue', label: 'Blue', color: 'bg-blue-500' },
    { name: 'purple', label: 'Purple', color: 'bg-purple-500' },
    { name: 'orange', label: 'Orange', color: 'bg-orange-500' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 animate-fadeIn">
          <div className="flex items-center space-x-3 mb-6">
            <SettingsIcon className="w-8 h-8 text-gray-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
              <p className="text-gray-600 mt-1">Manage your application preferences</p>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Appearance Settings */}
          <div className="bg-white rounded-2xl shadow-xl p-8 animate-slideInLeft">
            <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <Palette className="w-6 h-6 text-purple-600 mr-2" />
              Appearance
            </h2>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Theme</label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { value: 'light', label: 'Light', icon: Sun },
                    { value: 'dark', label: 'Dark', icon: Moon },
                    { value: 'auto', label: 'Auto', icon: RefreshCw }
                  ].map(({ value, label, icon: Icon }) => (
                    <button
                      key={value}
                      onClick={() => setSettings(prev => ({ ...prev, theme: value as any }))}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        settings.theme === value
                          ? 'border-indigo-500 bg-indigo-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <Icon className="w-5 h-5 mx-auto mb-1" />
                      <span className="text-sm font-medium">{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Color Scheme</label>
                <div className="grid grid-cols-2 gap-3">
                  {colorSchemes.map(({ name, label, color }) => (
                    <button
                      key={name}
                      onClick={() => setSettings(prev => ({ ...prev, colorScheme: name as any }))}
                      className={`p-3 rounded-lg border-2 transition-all flex items-center space-x-2 ${
                        settings.colorScheme === name
                          ? 'border-indigo-500 bg-indigo-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className={`w-4 h-4 rounded-full ${color}`}></div>
                      <span className="text-sm font-medium">{label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Company Settings */}
          <div className="bg-white rounded-2xl shadow-xl p-8 animate-slideInRight">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Company Information</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Company Name</label>
                <input
                  type="text"
                  value={settings.companyName}
                  onChange={(e) => setSettings(prev => ({ ...prev, companyName: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">GST Number</label>
                <input
                  type="text"
                  value={settings.gstNumber}
                  onChange={(e) => setSettings(prev => ({ ...prev, gstNumber: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Mobile Number</label>
                <input
                  type="tel"
                  value={settings.mobile}
                  onChange={(e) => setSettings(prev => ({ ...prev, mobile: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  value={settings.email}
                  onChange={(e) => setSettings(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                <textarea
                  value={settings.address}
                  onChange={(e) => setSettings(prev => ({ ...prev, address: e.target.value }))}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* App Preferences */}
          <div className="bg-white rounded-2xl shadow-xl p-8 animate-slideInLeft">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Preferences</h2>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h3 className="font-medium text-gray-900">Auto Backup</h3>
                  <p className="text-sm text-gray-600">Automatically backup data daily</p>
                </div>
                <button
                  onClick={() => setSettings(prev => ({ ...prev, autoBackup: !prev.autoBackup }))}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.autoBackup ? 'bg-indigo-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.autoBackup ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h3 className="font-medium text-gray-900">Notifications</h3>
                  <p className="text-sm text-gray-600">Show payment reminders and alerts</p>
                </div>
                <button
                  onClick={() => setSettings(prev => ({ ...prev, notifications: !prev.notifications }))}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.notifications ? 'bg-indigo-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.notifications ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Data Management */}
          <div className="bg-white rounded-2xl shadow-xl p-8 animate-slideInRight">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Data Management</h2>

            <div className="space-y-4">
              <button
                onClick={exportAllData}
                className="w-full flex items-center justify-center space-x-2 bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 transition-colors"
              >
                <Download className="w-5 h-5" />
                <span>Export All Data</span>
              </button>

              <div>
                <input
                  type="file"
                  accept=".json"
                  onChange={importData}
                  className="hidden"
                  id="import-file"
                />
                <label
                  htmlFor="import-file"
                  className="w-full flex items-center justify-center space-x-2 bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
                >
                  <Upload className="w-5 h-5" />
                  <span>Import Data</span>
                </label>
              </div>

              <button
                onClick={resetToDefaults}
                className="w-full flex items-center justify-center space-x-2 bg-yellow-600 text-white px-4 py-3 rounded-lg hover:bg-yellow-700 transition-colors"
              >
                <RefreshCw className="w-5 h-5" />
                <span>Reset to Defaults</span>
              </button>

              <button
                onClick={clearAllData}
                className="w-full flex items-center justify-center space-x-2 bg-red-600 text-white px-4 py-3 rounded-lg hover:bg-red-700 transition-colors"
              >
                <Trash2 className="w-5 h-5" />
                <span>Clear All Data</span>
              </button>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="mt-8 text-center">
          <button
            onClick={saveSettings}
            disabled={isLoading}
            className="flex items-center space-x-2 bg-indigo-600 text-white px-8 py-3 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed mx-auto"
          >
            <Save className="w-5 h-5" />
            <span>{isLoading ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;