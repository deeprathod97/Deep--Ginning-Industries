import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Calendar, Users, Package, DollarSign, PieChart, Activity } from 'lucide-react';
import { KapasKharidi, KapasSelling, CottonBales, DealerTransaction } from '../types';
import { getFromLocalStorage, STORAGE_KEYS_EXPORT, formatCurrency, formatDate } from '../utils/storage';

const Analytics: React.FC = () => {
  const [data, setData] = useState({
    kapasKharidi: [] as KapasKharidi[],
    kapasSelling: [] as KapasSelling[],
    cottonBales: [] as CottonBales[],
    dealerTransactions: [] as DealerTransaction[]
  });

  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('month');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setData({
      kapasKharidi: getFromLocalStorage<KapasKharidi>(STORAGE_KEYS_EXPORT.KAPAS_KHARIDI),
      kapasSelling: getFromLocalStorage<KapasSelling>(STORAGE_KEYS_EXPORT.KAPAS_SELLING),
      cottonBales: getFromLocalStorage<CottonBales>(STORAGE_KEYS_EXPORT.COTTON_BALES),
      dealerTransactions: getFromLocalStorage<DealerTransaction>(STORAGE_KEYS_EXPORT.DEALER_TRANSACTIONS)
    });
  };

  const getDateRange = () => {
    const now = new Date();
    const start = new Date();
    
    switch (selectedPeriod) {
      case 'week':
        start.setDate(now.getDate() - 7);
        break;
      case 'month':
        start.setMonth(now.getMonth() - 1);
        break;
      case 'year':
        start.setFullYear(now.getFullYear() - 1);
        break;
    }
    
    return { start, end: now };
  };

  const filterByDateRange = (items: any[]) => {
    const { start, end } = getDateRange();
    return items.filter(item => {
      const itemDate = new Date(item.date);
      return itemDate >= start && itemDate <= end;
    });
  };

  const calculateTotals = () => {
    const filteredKapasKharidi = filterByDateRange(data.kapasKharidi);
    const filteredKapasSelling = filterByDateRange(data.kapasSelling);
    const filteredCottonBales = filterByDateRange(data.cottonBales);
    const filteredDealerTransactions = filterByDateRange(data.dealerTransactions);

    const totalPurchase = filteredKapasKharidi.reduce((sum, item) => sum + item.totalAmount, 0);
    const totalSelling = filteredKapasSelling.reduce((sum, item) => sum + item.totalAmount, 0);
    const totalBales = filteredCottonBales.reduce((sum, item) => sum + item.totalAmount, 0);
    const totalDealer = filteredDealerTransactions.reduce((sum, item) => sum + item.totalAmount, 0);

    const totalRevenue = totalSelling + totalBales;
    const totalExpense = totalPurchase + totalDealer;
    const profit = totalRevenue - totalExpense;

    return {
      totalPurchase,
      totalSelling,
      totalBales,
      totalDealer,
      totalRevenue,
      totalExpense,
      profit,
      transactions: filteredKapasKharidi.length + filteredKapasSelling.length + filteredCottonBales.length + filteredDealerTransactions.length
    };
  };

  const getTopPerformers = () => {
    const filteredKapasKharidi = filterByDateRange(data.kapasKharidi);
    const filteredKapasSelling = filterByDateRange(data.kapasSelling);

    // Top farmers by purchase amount
    const farmerTotals = filteredKapasKharidi.reduce((acc, item) => {
      acc[item.farmerName] = (acc[item.farmerName] || 0) + item.totalAmount;
      return acc;
    }, {} as Record<string, number>);

    // Top parties by selling amount
    const partyTotals = filteredKapasSelling.reduce((acc, item) => {
      acc[item.partyName] = (acc[item.partyName] || 0) + item.totalAmount;
      return acc;
    }, {} as Record<string, number>);

    const topFarmers = Object.entries(farmerTotals)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5);

    const topParties = Object.entries(partyTotals)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5);

    return { topFarmers, topParties };
  };

  const totals = calculateTotals();
  const { topFarmers, topParties } = getTopPerformers();

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 animate-fadeIn">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Business Analytics</h1>
              <p className="text-gray-600 mt-1">Comprehensive business insights and reports</p>
            </div>
            
            <div className="flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-gray-400" />
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value as any)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="week">Last Week</option>
                <option value="month">Last Month</option>
                <option value="year">Last Year</option>
              </select>
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-lg animate-slideInUp">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(totals.totalRevenue)}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg animate-slideInUp" style={{ animationDelay: '0.1s' }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Expenses</p>
                <p className="text-2xl font-bold text-red-600">{formatCurrency(totals.totalExpense)}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg animate-slideInUp" style={{ animationDelay: '0.2s' }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Net Profit</p>
                <p className={`text-2xl font-bold ${totals.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(totals.profit)}
                </p>
              </div>
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${totals.profit >= 0 ? 'bg-green-100' : 'bg-red-100'}`}>
                <BarChart3 className={`w-6 h-6 ${totals.profit >= 0 ? 'text-green-600' : 'text-red-600'}`} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg animate-slideInUp" style={{ animationDelay: '0.3s' }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Transactions</p>
                <p className="text-2xl font-bold text-blue-600">{totals.transactions}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Activity className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Revenue Breakdown */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          <div className="bg-white rounded-2xl shadow-xl p-8 animate-fadeIn">
            <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <PieChart className="w-6 h-6 text-indigo-600 mr-2" />
              Revenue Breakdown
            </h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
                  <span className="font-medium">Cotton Selling</span>
                </div>
                <span className="font-bold text-blue-600">{formatCurrency(totals.totalSelling)}</span>
              </div>
              
              <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-purple-500 rounded-full"></div>
                  <span className="font-medium">Cotton Bales</span>
                </div>
                <span className="font-bold text-purple-600">{formatCurrency(totals.totalBales)}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8 animate-fadeIn">
            <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <PieChart className="w-6 h-6 text-red-600 mr-2" />
              Expense Breakdown
            </h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                  <span className="font-medium">Cotton Purchase</span>
                </div>
                <span className="font-bold text-green-600">{formatCurrency(totals.totalPurchase)}</span>
              </div>
              
              <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-orange-500 rounded-full"></div>
                  <span className="font-medium">Dealer Transactions</span>
                </div>
                <span className="font-bold text-orange-600">{formatCurrency(totals.totalDealer)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Top Performers */}
        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl shadow-xl p-8 animate-fadeIn">
            <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <Users className="w-6 h-6 text-green-600 mr-2" />
              Top Farmers (by Purchase)
            </h3>
            
            <div className="space-y-3">
              {topFarmers.map(([name, amount], index) => (
                <div key={name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <span className="text-sm font-bold text-green-600">#{index + 1}</span>
                    </div>
                    <span className="font-medium">{name}</span>
                  </div>
                  <span className="font-bold text-green-600">{formatCurrency(amount)}</span>
                </div>
              ))}
              {topFarmers.length === 0 && (
                <p className="text-gray-500 text-center py-4">No data available</p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8 animate-fadeIn">
            <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <Package className="w-6 h-6 text-blue-600 mr-2" />
              Top Parties (by Sales)
            </h3>
            
            <div className="space-y-3">
              {topParties.map(([name, amount], index) => (
                <div key={name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-sm font-bold text-blue-600">#{index + 1}</span>
                    </div>
                    <span className="font-medium">{name}</span>
                  </div>
                  <span className="font-bold text-blue-600">{formatCurrency(amount)}</span>
                </div>
              ))}
              {topParties.length === 0 && (
                <p className="text-gray-500 text-center py-4">No data available</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;