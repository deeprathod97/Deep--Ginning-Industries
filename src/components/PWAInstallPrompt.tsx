import React, { useState, useEffect } from 'react';
import { Download, X, Smartphone, Monitor, Tablet } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

const PWAInstallPrompt: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [deviceType, setDeviceType] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');

  useEffect(() => {
    // Detect device type
    const detectDeviceType = () => {
      const width = window.innerWidth;
      if (width < 768) {
        setDeviceType('mobile');
      } else if (width < 1024) {
        setDeviceType('tablet');
      } else {
        setDeviceType('desktop');
      }
    };

    detectDeviceType();
    window.addEventListener('resize', detectDeviceType);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      
      // Show install prompt after a delay
      setTimeout(() => {
        setShowInstallPrompt(true);
      }, 3000);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setShowInstallPrompt(false);
      setDeferredPrompt(null);
      
      // Show success message
      showInstallSuccessMessage();
    };

    // Check if app is already installed
    if (window.matchMedia('(display-mode: standalone)').matches || 
        (window.navigator as any).standalone === true) {
      setIsInstalled(true);
    }

    // Check if user has dismissed the prompt recently
    const dismissed = localStorage.getItem('pwa-install-dismissed');
    if (dismissed) {
      const dismissedTime = parseInt(dismissed);
      const now = Date.now();
      const twentyFourHours = 24 * 60 * 60 * 1000;
      
      if (now - dismissedTime < twentyFourHours) {
        setShowInstallPrompt(false);
        return;
      }
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('resize', detectDeviceType);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
      setShowInstallPrompt(false);
    } else {
      handleDismiss();
    }
  };

  const handleDismiss = () => {
    setShowInstallPrompt(false);
    localStorage.setItem('pwa-install-dismissed', Date.now().toString());
  };

  const showInstallSuccessMessage = () => {
    // Create and show success toast
    const toast = document.createElement('div');
    toast.className = 'fixed top-4 right-4 z-50 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg animate-slideInUp';
    toast.innerHTML = `
      <div class="flex items-center space-x-2">
        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
        </svg>
        <span>App installed successfully!</span>
      </div>
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.remove();
    }, 3000);
  };

  const getDeviceIcon = () => {
    switch (deviceType) {
      case 'mobile':
        return <Smartphone className="w-8 h-8 text-green-600" />;
      case 'tablet':
        return <Tablet className="w-8 h-8 text-green-600" />;
      default:
        return <Monitor className="w-8 h-8 text-green-600" />;
    }
  };

  const getInstallInstructions = () => {
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const isAndroid = /Android/.test(navigator.userAgent);
    
    if (isIOS) {
      return (
        <div className="text-sm text-gray-600 mt-3">
          <p className="font-medium mb-2">To install on iOS:</p>
          <ol className="list-decimal list-inside space-y-1 text-xs">
            <li>Tap the Share button in Safari</li>
            <li>Scroll down and tap "Add to Home Screen"</li>
            <li>Tap "Add" to confirm</li>
          </ol>
        </div>
      );
    }
    
    if (isAndroid) {
      return (
        <div className="text-sm text-gray-600 mt-3">
          <p className="font-medium mb-2">To install on Android:</p>
          <ol className="list-decimal list-inside space-y-1 text-xs">
            <li>Tap the menu (⋮) in your browser</li>
            <li>Select "Add to Home screen"</li>
            <li>Tap "Add" to confirm</li>
          </ol>
        </div>
      );
    }
    
    return (
      <div className="text-sm text-gray-600 mt-3">
        <p className="font-medium mb-2">To install on Desktop:</p>
        <ol className="list-decimal list-inside space-y-1 text-xs">
          <li>Click the install icon in your browser's address bar</li>
          <li>Or use the "Install" button below</li>
        </ol>
      </div>
    );
  };

  if (isInstalled || !showInstallPrompt) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 animate-slideInUp max-w-sm">
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 p-6 m-4">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            {getDeviceIcon()}
            <div>
              <h3 className="font-semibold text-gray-900 text-lg">Install App</h3>
              <p className="text-sm text-gray-600">Get the full experience</p>
            </div>
          </div>
          <button
            onClick={handleDismiss}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="mb-4">
          <p className="text-sm text-gray-600 mb-2">
            Install Cotton Ginning Management System for:
          </p>
          <ul className="text-xs text-gray-500 space-y-1">
            <li>• Faster access and better performance</li>
            <li>• Offline functionality</li>
            <li>• Native app experience</li>
            <li>• Push notifications</li>
          </ul>
        </div>

        {deferredPrompt ? (
          <div className="flex space-x-3">
            <button
              onClick={handleInstallClick}
              className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-4 py-2 rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all flex items-center justify-center space-x-2 font-medium"
            >
              <Download className="w-4 h-4" />
              <span>Install</span>
            </button>
            <button
              onClick={handleDismiss}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors font-medium"
            >
              Later
            </button>
          </div>
        ) : (
          <>
            {getInstallInstructions()}
            <button
              onClick={handleDismiss}
              className="w-full mt-4 px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors font-medium text-sm"
            >
              Got it, thanks!
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default PWAInstallPrompt;