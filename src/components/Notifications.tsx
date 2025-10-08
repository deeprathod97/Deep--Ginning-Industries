import React, { useState, useEffect } from 'react';
import { Bell, AlertCircle, CheckCircle, X, Calendar, DollarSign, Package, Users } from 'lucide-react';
import { KapasKharidi, KapasSelling, CottonBales, DealerTransaction } from '../types';
import { getFromLocalStorage, STORAGE_KEYS_EXPORT, formatCurrency, formatDate } from '../utils/storage';

interface Notification {
  id: string;
  type: 'payment' | 'reminder' | 'alert' | 'info';
  title: string;
  message: string;
  date: string;
  read: boolean;
  priority: 'high' | 'medium' | 'low';
}

const Notifications: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread' | 'payment' | 'reminder'>('all');

  useEffect(() => {
    generateNotifications();
  }, []);

  const generateNotifications = () => {
    const kapasKharidi = getFromLocalStorage<KapasKharidi>(STORAGE_KEYS_EXPORT.KAPAS_KHARIDI);
    const kapasSelling = getFromLocalStorage<KapasSelling>(STORAGE_KEYS_EXPORT.KAPAS_SELLING);
    const cottonBales = getFromLocalStorage<CottonBales>(STORAGE_KEYS_EXPORT.COTTON_BALES);
    const dealerTransactions = getFromLocalStorage<DealerTransaction>(STORAGE_KEYS_EXPORT.DEALER_TRANSACTIONS);

    const newNotifications: Notification[] = [];

    // Payment due notifications
    const pendingPayments = [
      ...kapasKharidi.filter(item => item.paymentStatus === 'pending'),
      ...kapasSelling.filter(item => item.paymentStatus === 'pending'),
      ...cottonBales.filter(item => item.paymentStatus === 'pending'),
      ...dealerTransactions.filter(item => item.paymentStatus === 'pending')
    ];

    pendingPayments.forEach((item, index) => {
      const daysSinceTransaction = Math.floor((Date.now() - new Date(item.date).getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysSinceTransaction > 7) {
        newNotifications.push({
          id: `payment-${item.id}-${index}`,
          type: 'payment',
          title: 'Payment Overdue',
          message: `Payment pending for bill ${item.billNumber} - ${formatCurrency(item.totalAmount)} (${daysSinceTransaction} days overdue)`,
          date: new Date().toISOString(),
          read: false,
          priority: 'high'
        });
      } else if (daysSinceTransaction > 3) {
        newNotifications.push({
          id: `reminder-${item.id}-${index}`,
          type: 'reminder',
          title: 'Payment Reminder',
          message: `Payment due for bill ${item.billNumber} - ${formatCurrency(item.totalAmount)}`,
          date: new Date().toISOString(),
          read: false,
          priority: 'medium'
        });
      }
    });

    // Business insights
    const today = new Date();
    const thisMonth = today.getMonth();
    const thisYear = today.getFullYear();

    const thisMonthTransactions = [
      ...kapasKharidi.filter(item => {
        const itemDate = new Date(item.date);
        return itemDate.getMonth() === thisMonth && itemDate.getFullYear() === thisYear;
      }),
      ...kapasSelling.filter(item => {
        const itemDate = new Date(item.date);
        return itemDate.getMonth() === thisMonth && itemDate.getFullYear() === thisYear;
      })
    ];

    if (thisMonthTransactions.length > 0) {
      const totalRevenue = thisMonthTransactions
        .filter(item => 'partyName' in item)
        .reduce((sum, item) => sum + item.totalAmount, 0);
      
      const totalExpense = thisMonthTransactions
        .filter(item => 'farmerName' in item)
        .reduce((sum, item) => sum + item.totalAmount, 0);

      newNotifications.push({
        id: 'monthly-summary',
        type: 'info',
        title: 'Monthly Business Summary',
        message: `This month: Revenue ${formatCurrency(totalRevenue)}, Expenses ${formatCurrency(totalExpense)}, Profit ${formatCurrency(totalRevenue - totalExpense)}`,
        date: new Date().toISOString(),
        read: false,
        priority: 'low'
      });
    }

    // Low activity alert
    const recentTransactions = [
      ...kapasKharidi.filter(item => {
        const daysSince = Math.floor((Date.now() - new Date(item.date).getTime()) / (1000 * 60 * 60 * 24));
        return daysSince <= 7;
      }),
      ...kapasSelling.filter(item => {
        const daysSince = Math.floor((Date.now() - new Date(item.date).getTime()) / (1000 * 60 * 60 * 24));
        return daysSince <= 7;
      })
    ];

    if (recentTransactions.length < 5) {
      newNotifications.push({
        id: 'low-activity',
        type: 'alert',
        title: 'Low Business Activity',
        message: `Only ${recentTransactions.length} transactions in the last 7 days. Consider reaching out to customers.`,
        date: new Date().toISOString(),
        read: false,
        priority: 'medium'
      });
    }

    setNotifications(newNotifications);
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(notif => notif.id !== id));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(notif => ({ ...notif, read: true })));
  };

  const filteredNotifications = notifications.filter(notif => {
    switch (filter) {
      case 'unread':
        return !notif.read;
      case 'payment':
        return notif.type === 'payment';
      case 'reminder':
        return notif.type === 'reminder';
      default:
        return true;
    }
  });

  const getNotificationIcon = (type: string, priority: string) => {
    switch (type) {
      case 'payment':
        return <DollarSign className={`w-5 h-5 ${priority === 'high' ? 'text-red-500' : 'text-orange-500'}`} />;
      case 'reminder':
        return <Calendar className="w-5 h-5 text-blue-500" />;
      case 'alert':
        return <AlertCircle className="w-5 h-5 text-yellow-500" />;
      case 'info':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      default:
        return <Bell className="w-5 h-5 text-gray-500" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'border-l-red-500 bg-red-50';
      case 'medium':
        return 'border-l-yellow-500 bg-yellow-50';
      case 'low':
        return 'border-l-green-500 bg-green-50';
      default:
        return 'border-l-gray-500 bg-gray-50';
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 animate-fadeIn">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Bell className="w-8 h-8 text-indigo-600" />
                {unreadCount > 0 && (
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                    <span className="text-xs font-bold text-white">{unreadCount}</span>
                  </div>
                )}
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
                <p className="text-gray-600 mt-1">Stay updated with your business activities</p>
              </div>
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={markAllAsRead}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Mark All Read
              </button>
              <button
                onClick={generateNotifications}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Refresh
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-gradient-to-r from-red-400 to-red-600 rounded-lg p-4 text-white">
              <h3 className="text-sm font-medium">High Priority</h3>
              <p className="text-2xl font-bold">{notifications.filter(n => n.priority === 'high').length}</p>
            </div>
            <div className="bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-lg p-4 text-white">
              <h3 className="text-sm font-medium">Medium Priority</h3>
              <p className="text-2xl font-bold">{notifications.filter(n => n.priority === 'medium').length}</p>
            </div>
            <div className="bg-gradient-to-r from-blue-400 to-blue-600 rounded-lg p-4 text-white">
              <h3 className="text-sm font-medium">Unread</h3>
              <p className="text-2xl font-bold">{unreadCount}</p>
            </div>
            <div className="bg-gradient-to-r from-green-400 to-green-600 rounded-lg p-4 text-white">
              <h3 className="text-sm font-medium">Total</h3>
              <p className="text-2xl font-bold">{notifications.length}</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-8 animate-fadeIn">
          <div className="flex flex-wrap gap-2">
            {['all', 'unread', 'payment', 'reminder'].map((filterType) => (
              <button
                key={filterType}
                onClick={() => setFilter(filterType as any)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filter === filterType
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {filterType.charAt(0).toUpperCase() + filterType.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Notifications List */}
        <div className="space-y-4">
          {filteredNotifications.map((notification, index) => (
            <div
              key={notification.id}
              className={`bg-white rounded-xl shadow-lg border-l-4 ${getPriorityColor(notification.priority)} p-6 animate-slideInUp ${
                !notification.read ? 'ring-2 ring-indigo-100' : ''
              }`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 mt-1">
                    {getNotificationIcon(notification.type, notification.priority)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h3 className="font-semibold text-gray-900">{notification.title}</h3>
                      {!notification.read && (
                        <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                      )}
                    </div>
                    <p className="text-gray-600 mb-2">{notification.message}</p>
                    <p className="text-sm text-gray-400">{formatDate(notification.date)}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {!notification.read && (
                    <button
                      onClick={() => markAsRead(notification.id)}
                      className="p-2 text-indigo-600 hover:bg-indigo-100 rounded-full transition-colors"
                      title="Mark as read"
                    >
                      <CheckCircle className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => deleteNotification(notification.id)}
                    className="p-2 text-red-600 hover:bg-red-100 rounded-full transition-colors"
                    title="Delete notification"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}

          {filteredNotifications.length === 0 && (
            <div className="bg-white rounded-xl shadow-lg p-12 text-center animate-fadeIn">
              <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Notifications</h3>
              <p className="text-gray-600">You're all caught up! No new notifications to show.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Notifications;