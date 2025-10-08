import React, { useState } from 'react';
import { Building2, ShoppingCart, TrendingUp, Package, BarChart3, Home, Menu, X, CreditCard, Users, Bell, Settings as SettingsIcon, Database, Cloud, Shell } from 'lucide-react';
import CompanyInfo from './components/CompanyInfo';
import KapasKharidiForms from './components/KapasKharidi';
import KapasKharidiDashboard from './components/KapasKharidiDashboard';
import KapasSellingForm from './components/KapasSelling';
import KapasSellingDashboard from './components/KapasSellingDashboard';
import CottonBalesForm from './components/CottonBales';
import CottonBalesDashboard from './components/CottonBalesDashboard';
import PaymentSystem from './components/PaymentSystem';
import DealerTransactionForm from './components/DealerTransaction';
import DealerDashboard from './components/DealerDashboard';
import InstallPWA from './components/InstallPWA';
import Analytics from './components/Analytics';
import Notifications from './components/Notifications';
import Settings from './components/Settings';
import CustomerManagement from './components/CustomerManagement';
import KapashiyaForm from './components/Kapashiya';
import KapashiyaDashboard from './components/KapashiyaDashboard';
import OfflineIndicator from './components/OfflineIndicator';
import PWAInstallPrompt from './components/PWAInstallPrompt';
import OfflineDataManager from './components/OfflineDataManager';
import OfflineSync from './components/OfflineSync';
import KapashiyaKhol from './components/KapashiyaKhol';

type ActiveTab =
  | 'company'
  | 'kapas-kharidi'
  | 'kapas-kharidi-dashboard'
  | 'kapas-selling'
  | 'kapas-selling-dashboard'
  | 'cotton-bales'
  | 'cotton-bales-dashboard'
  | 'dealer-transaction'
  | 'dealer-dashboard'
  | 'payments'
  | 'analytics'
  | 'notifications'
  | 'settings'
  | 'customers'
  | 'kapashiya'
  | 'kapashiya-dashboard'
  | 'kapashiya-khol'
  | 'offline-data'
  | 'offline-sync';

function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('company');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const navigationItems = [
    { id: 'company', label: 'Company Info', icon: Building2, color: 'text-green-600' },
    { id: 'kapas-kharidi', label: 'Cotton Purchase', icon: ShoppingCart, color: 'text-green-600' },
    { id: 'kapas-kharidi-dashboard', label: 'Purchase Dashboard', icon: BarChart3, color: 'text-green-500' },
    { id: 'kapas-selling', label: 'Cotton Selling', icon: TrendingUp, color: 'text-blue-600' },
    { id: 'kapas-selling-dashboard', label: 'Selling Dashboard', icon: BarChart3, color: 'text-blue-500' },
    { id: 'cotton-bales', label: 'Cotton Bales', icon: Package, color: 'text-purple-600' },
    { id: 'cotton-bales-dashboard', label: 'Bales Dashboard', icon: BarChart3, color: 'text-purple-500' },
    { id: 'dealer-transaction', label: 'Dealer Transaction', icon: Users, color: 'text-orange-600' },
    { id: 'dealer-dashboard', label: 'Dealer Dashboard', icon: BarChart3, color: 'text-orange-500' },
    { id: 'payments', label: 'Payment System', icon: CreditCard, color: 'text-indigo-600' },
    { id: 'offline-data', label: 'Offline Data', icon: Database, color: 'text-blue-600' },
    { id: 'offline-sync', label: 'Sync Status', icon: Cloud, color: 'text-cyan-600' },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp, color: 'text-purple-600' },
    { id: 'notifications', label: 'Notifications', icon: Bell, color: 'text-red-600' },
    { id: 'settings', label: 'Settings', icon: SettingsIcon, color: 'text-gray-600' },
    { id: 'customers', label: 'Customer Management', icon: Users, color: 'text-indigo-600' },
    { id: 'kapashiya', label: 'Kapashiya Sales', icon: Package, color: 'text-amber-600' },
    { id: 'kapashiya-dashboard', label: 'Kapashiya Dashboard', icon: BarChart3, color: 'text-amber-500' },
    { id: 'kapashiya-khol', label: 'Kapashiya Khol', icon: Shell, color: 'text-orange-600' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'company':
        return <CompanyInfo />;
      case 'kapas-kharidi':
        return <KapasKharidiForms />;
      case 'kapas-kharidi-dashboard':
        return <KapasKharidiDashboard />;
      case 'kapas-selling':
        return <KapasSellingForm />;
      case 'kapas-selling-dashboard':
        return <KapasSellingDashboard />;
      case 'cotton-bales':
        return <CottonBalesForm />;
      case 'cotton-bales-dashboard':
        return <CottonBalesDashboard />;
      case 'dealer-transaction':
        return <DealerTransactionForm />;
      case 'dealer-dashboard':
        return <DealerDashboard />;
      case 'payments':
        return <PaymentSystem />;
      case 'analytics':
        return <Analytics />;
      case 'notifications':
        return <Notifications />;
      case 'settings':
        return <Settings />;
      case 'customers':
        return <CustomerManagement />;
      case 'kapashiya':
        return <KapashiyaForm />;
      case 'kapashiya-dashboard':
        return <KapashiyaDashboard />;
      case 'offline-data':
        return <OfflineDataManager />;
      case 'offline-sync':
        return <OfflineSync />;
      case 'kapashiya-khol':
        return <KapashiyaKhol />;
      default:
        return <CompanyInfo />;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50 relative">
      {/* Mobile Sidebar Backdrop */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
          fixed inset-y-0 left-0 z-50 w-64 sm:w-72 lg:w-80 bg-white shadow-xl transform transition-transform duration-300 ease-in-out
          lg:translate-x-0 lg:static lg:inset-0
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="flex items-center justify-between h-16 sm:h-20 px-4 sm:px-6 bg-gradient-to-r from-green-600 to-emerald-600">
          <div className="flex items-center space-x-2">
            <Home className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
            <span className="text-white font-bold text-sm sm:text-lg">Cotton Ginning</span>
          </div>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="lg:hidden text-white hover:bg-white hover:bg-opacity-20 p-1 sm:p-2 rounded touch-target"
          >
            <X className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </div>

        <nav className="mt-4 sm:mt-8 px-2 sm:px-4 pb-20 lg:pb-4 overflow-y-auto max-h-[calc(100vh-5rem)]">
          <ul className="space-y-1 sm:space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              
              return (
                <li key={item.id}>
                  <button
                    onClick={() => {
                      setActiveTab(item.id as ActiveTab);
                      setIsSidebarOpen(false);
                    }}
                    className={`
                      w-full flex items-center space-x-2 sm:space-x-3 px-2 sm:px-4 py-2 sm:py-3 rounded-xl text-left transition-all duration-200 touch-target
                      ${isActive
                        ? 'bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 text-green-700 shadow-sm'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      }
                    `}
                  >
                    <Icon className={`w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0 ${isActive ? item.color : 'text-gray-400'}`} />
                    <span className="font-medium text-xs sm:text-sm lg:text-base truncate">{item.label}</span>
                    {isActive && <div className="w-2 h-2 bg-green-500 rounded-full ml-auto animate-pulse" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Company Logo in Sidebar */}
        <div className="absolute bottom-4 sm:bottom-6 left-2 sm:left-6 right-2 sm:right-6 hidden lg:block">
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
            <div className="text-center">
              <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-2">
                <Building2 className="w-6 h-6 text-white" />
              </div>
              <p className="text-xs sm:text-sm font-medium text-gray-900">Deep Cotton</p>
              <p className="text-xs text-gray-600">Ginning Industries</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen lg:min-h-0">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between h-16 sm:h-20 px-4 sm:px-6">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden text-gray-600 hover:text-gray-900 focus:outline-none touch-target"
            >
              <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
            
            <div className="flex items-center space-x-2 sm:space-x-4">
              <div className="text-right hidden sm:block">
                <h2 className="text-lg font-semibold text-gray-900">
                  {navigationItems.find(item => item.id === activeTab)?.label}
                </h2>
                <p className="text-sm text-gray-500">Cotton Ginning Management System</p>
              </div>
              
              {/* Mobile title */}
              <div className="text-center sm:hidden">
                <h2 className="text-sm font-semibold text-gray-900 truncate max-w-[200px]">
                  {navigationItems.find(item => item.id === activeTab)?.label}
                </h2>
              </div>
              
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center flex-shrink-0">
                <Building2 className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto pb-16 lg:pb-0">
          {renderContent()}
        </main>
      </div>
      
      {/* Mobile Bottom Navigation */}
      <div className="mobile-nav lg:hidden">
        <div className="flex justify-around items-center">
          {navigationItems.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id as ActiveTab);
                  setIsSidebarOpen(false);
                }}
                className={`
                  flex flex-col items-center space-y-1 px-2 py-2 rounded-lg transition-all duration-200 touch-target
                  ${isActive ? 'text-green-600' : 'text-gray-400'}
                `}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs font-medium truncate max-w-[60px]">
                  {item.label.split(' ')[0]}
                </span>
                {isActive && <div className="w-1 h-1 bg-green-500 rounded-full" />}
              </button>
            );
          })}
          
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="flex flex-col items-center space-y-1 px-2 py-2 rounded-lg transition-all duration-200 text-gray-400 touch-target"
          >
            <Menu className="w-5 h-5" />
            <span className="text-xs font-medium">More</span>
          </button>
        </div>
      </div>
      
      {/* PWA Features */}
      <OfflineIndicator />
      <PWAInstallPrompt />
    </div>
  );
}

export default App;