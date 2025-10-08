import React, { useState, useEffect } from 'react';
import { Plus, Save, User, MapPin, Phone, Mail, CreditCard, Calendar, Edit, Trash2, Eye, Search, Filter, Users, TrendingUp, DollarSign } from 'lucide-react';
import { Customer, KapasKharidi, KapasSelling, CottonBales, DealerTransaction } from '../types';
import { saveToLocalStorage, getFromLocalStorage, STORAGE_KEYS_EXPORT, formatCurrency, formatDate } from '../utils/storage';

const CustomerManagement: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [showCustomerDetails, setShowCustomerDetails] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'farmer' | 'party' | 'dealer'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    address: '',
    customerType: 'farmer' as 'farmer' | 'party' | 'dealer',
    gstNumber: '',
    creditLimit: '',
    notes: ''
  });

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = () => {
    const storedCustomers = getFromLocalStorage<Customer>(STORAGE_KEYS_EXPORT.CUSTOMERS);
    
    // Update customer statistics
    const updatedCustomers = storedCustomers.map(customer => {
      const stats = calculateCustomerStats(customer);
      return { ...customer, ...stats };
    });
    
    setCustomers(updatedCustomers);
    saveToLocalStorage(STORAGE_KEYS_EXPORT.CUSTOMERS, updatedCustomers);
  };

  const calculateCustomerStats = (customer: Customer) => {
    const kapasKharidi = getFromLocalStorage<KapasKharidi>(STORAGE_KEYS_EXPORT.KAPAS_KHARIDI);
    const kapasSelling = getFromLocalStorage<KapasSelling>(STORAGE_KEYS_EXPORT.KAPAS_SELLING);
    const cottonBales = getFromLocalStorage<CottonBales>(STORAGE_KEYS_EXPORT.COTTON_BALES);
    const dealerTransactions = getFromLocalStorage<DealerTransaction>(STORAGE_KEYS_EXPORT.DEALER_TRANSACTIONS);

    let totalTransactions = 0;
    let totalAmount = 0;
    let lastTransactionDate = '';
    let currentBalance = 0;

    // Check Kapas Kharidi (Farmers)
    if (customer.customerType === 'farmer') {
      const farmerTransactions = kapasKharidi.filter(t => 
        t.farmerName.toLowerCase() === customer.name.toLowerCase() || 
        t.mobile === customer.mobile
      );
      totalTransactions += farmerTransactions.length;
      totalAmount += farmerTransactions.reduce((sum, t) => sum + t.totalAmount, 0);
      currentBalance += farmerTransactions.filter(t => t.paymentStatus !== 'paid').reduce((sum, t) => sum + t.totalAmount, 0);
      
      const lastFarmerTransaction = farmerTransactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
      if (lastFarmerTransaction) lastTransactionDate = lastFarmerTransaction.date;
    }

    // Check Kapas Selling & Cotton Bales (Parties)
    if (customer.customerType === 'party') {
      const sellingTransactions = kapasSelling.filter(t => 
        t.partyName.toLowerCase() === customer.name.toLowerCase() || 
        t.mobile === customer.mobile
      );
      const balesTransactions = cottonBales.filter(t => 
        t.partyName.toLowerCase() === customer.name.toLowerCase() || 
        t.mobile === customer.mobile
      );
      
      totalTransactions += sellingTransactions.length + balesTransactions.length;
      totalAmount += sellingTransactions.reduce((sum, t) => sum + t.totalAmount, 0);
      totalAmount += balesTransactions.reduce((sum, t) => sum + t.totalAmount, 0);
      
      currentBalance += sellingTransactions.filter(t => t.paymentStatus !== 'paid').reduce((sum, t) => sum + t.totalAmount, 0);
      currentBalance += balesTransactions.filter(t => t.paymentStatus !== 'paid').reduce((sum, t) => sum + t.totalAmount, 0);
      
      const allPartyTransactions = [...sellingTransactions, ...balesTransactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      if (allPartyTransactions[0]) lastTransactionDate = allPartyTransactions[0].date;
    }

    // Check Dealer Transactions
    if (customer.customerType === 'dealer') {
      const dealerTrans = dealerTransactions.filter(t => 
        t.dealerName.toLowerCase() === customer.name.toLowerCase() || 
        t.dealerMobile === customer.mobile
      );
      totalTransactions += dealerTrans.length;
      totalAmount += dealerTrans.reduce((sum, t) => sum + t.totalAmount, 0);
      currentBalance += dealerTrans.filter(t => t.paymentStatus !== 'paid').reduce((sum, t) => sum + t.totalAmount, 0);
      
      const lastDealerTransaction = dealerTrans.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
      if (lastDealerTransaction) lastTransactionDate = lastDealerTransaction.date;
    }

    return {
      totalTransactions,
      totalAmount,
      currentBalance,
      lastTransactionDate: lastTransactionDate || undefined
    };
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const customerData: Customer = {
      id: editingCustomer?.id || Date.now().toString(),
      name: formData.name,
      mobile: formData.mobile,
      email: formData.email || undefined,
      address: formData.address,
      customerType: formData.customerType,
      gstNumber: formData.gstNumber || undefined,
      creditLimit: parseFloat(formData.creditLimit) || 0,
      currentBalance: editingCustomer?.currentBalance || 0,
      totalTransactions: editingCustomer?.totalTransactions || 0,
      totalAmount: editingCustomer?.totalAmount || 0,
      joinDate: editingCustomer?.joinDate || new Date().toISOString(),
      lastTransactionDate: editingCustomer?.lastTransactionDate,
      status: 'active',
      notes: formData.notes || undefined
    };

    let updatedCustomers;
    if (editingCustomer) {
      updatedCustomers = customers.map(c => c.id === editingCustomer.id ? customerData : c);
    } else {
      updatedCustomers = [...customers, customerData];
    }

    setCustomers(updatedCustomers);
    saveToLocalStorage(STORAGE_KEYS_EXPORT.CUSTOMERS, updatedCustomers);

    // Reset form
    setFormData({
      name: '',
      mobile: '',
      email: '',
      address: '',
      customerType: 'farmer',
      gstNumber: '',
      creditLimit: '',
      notes: ''
    });
    setShowAddForm(false);
    setEditingCustomer(null);
  };

  const handleEdit = (customer: Customer) => {
    setFormData({
      name: customer.name,
      mobile: customer.mobile,
      email: customer.email || '',
      address: customer.address,
      customerType: customer.customerType,
      gstNumber: customer.gstNumber || '',
      creditLimit: customer.creditLimit.toString(),
      notes: customer.notes || ''
    });
    setEditingCustomer(customer);
    setShowAddForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this customer?')) {
      const updatedCustomers = customers.filter(c => c.id !== id);
      setCustomers(updatedCustomers);
      saveToLocalStorage(STORAGE_KEYS_EXPORT.CUSTOMERS, updatedCustomers);
    }
  };

  const handleStatusToggle = (customer: Customer) => {
    const updatedCustomers = customers.map(c => 
      c.id === customer.id 
        ? { ...c, status: c.status === 'active' ? 'inactive' : 'active' as 'active' | 'inactive' }
        : c
    );
    setCustomers(updatedCustomers);
    saveToLocalStorage(STORAGE_KEYS_EXPORT.CUSTOMERS, updatedCustomers);
  };

  const filteredCustomers = customers.filter(customer => {
    const matchesSearch = customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         customer.mobile.includes(searchTerm) ||
                         (customer.email && customer.email.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = typeFilter === 'all' || customer.customerType === typeFilter;
    const matchesStatus = statusFilter === 'all' || customer.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  const totalCustomers = filteredCustomers.length;
  const activeCustomers = filteredCustomers.filter(c => c.status === 'active').length;
  const totalCreditLimit = filteredCustomers.reduce((sum, c) => sum + c.creditLimit, 0);
  const totalOutstanding = filteredCustomers.reduce((sum, c) => sum + c.currentBalance, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 animate-fadeIn">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Customer Management</h1>
              <p className="text-gray-600 mt-1">Manage all your customers and their information</p>
            </div>
            
            <button
              onClick={() => {
                setShowAddForm(true);
                setEditingCustomer(null);
                setFormData({
                  name: '',
                  mobile: '',
                  email: '',
                  address: '',
                  customerType: 'farmer',
                  gstNumber: '',
                  creditLimit: '',
                  notes: ''
                });
              }}
              className="flex items-center space-x-2 bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              <span>Add Customer</span>
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
            <div className="bg-gradient-to-r from-blue-400 to-blue-600 rounded-xl p-6 text-white">
              <h3 className="text-lg font-semibold">Total Customers</h3>
              <p className="text-3xl font-bold">{totalCustomers}</p>
            </div>
            <div className="bg-gradient-to-r from-green-400 to-green-600 rounded-xl p-6 text-white">
              <h3 className="text-lg font-semibold">Active Customers</h3>
              <p className="text-3xl font-bold">{activeCustomers}</p>
            </div>
            <div className="bg-gradient-to-r from-purple-400 to-purple-600 rounded-xl p-6 text-white">
              <h3 className="text-lg font-semibold">Credit Limit</h3>
              <p className="text-3xl font-bold">{formatCurrency(totalCreditLimit)}</p>
            </div>
            <div className="bg-gradient-to-r from-red-400 to-red-600 rounded-xl p-6 text-white">
              <h3 className="text-lg font-semibold">Outstanding</h3>
              <p className="text-3xl font-bold">{formatCurrency(totalOutstanding)}</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-8 animate-fadeIn">
          <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="w-5 h-5 absolute left-3 top-3 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name, mobile, or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Filter className="w-5 h-5 text-gray-400" />
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as any)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="all">All Types</option>
                <option value="farmer">Farmers</option>
                <option value="party">Parties</option>
                <option value="dealer">Dealers</option>
              </select>
              
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>

        {/* Customer Table */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden animate-fadeIn">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
                <tr>
                  <th className="px-6 py-4 text-left">Name</th>
                  <th className="px-6 py-4 text-left">Type</th>
                  <th className="px-6 py-4 text-left">Mobile</th>
                  <th className="px-6 py-4 text-left">Transactions</th>
                  <th className="px-6 py-4 text-left">Total Amount</th>
                  <th className="px-6 py-4 text-left">Outstanding</th>
                  <th className="px-6 py-4 text-left">Status</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map((customer, index) => (
                  <tr 
                    key={customer.id} 
                    className="border-b border-gray-200 hover:bg-gray-50 transition-colors animate-slideInUp"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-medium text-gray-900">{customer.name}</div>
                        {customer.email && (
                          <div className="text-sm text-gray-500">{customer.email}</div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        customer.customerType === 'farmer' 
                          ? 'bg-green-100 text-green-800'
                          : customer.customerType === 'party'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-orange-100 text-orange-800'
                      }`}>
                        {customer.customerType.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4">{customer.mobile}</td>
                    <td className="px-6 py-4 font-semibold">{customer.totalTransactions}</td>
                    <td className="px-6 py-4 font-semibold">{formatCurrency(customer.totalAmount)}</td>
                    <td className="px-6 py-4">
                      <span className={`font-semibold ${customer.currentBalance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {formatCurrency(customer.currentBalance)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleStatusToggle(customer)}
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          customer.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {customer.status.toUpperCase()}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => {
                            setSelectedCustomer(customer);
                            setShowCustomerDetails(true);
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEdit(customer)}
                          className="p-2 text-green-600 hover:bg-green-100 rounded-full transition-colors"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(customer.id)}
                          className="p-2 text-red-600 hover:bg-red-100 rounded-full transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredCustomers.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <Users className="w-12 h-12 mx-auto" />
                </div>
                <p className="text-gray-500">No customers found</p>
              </div>
            )}
          </div>
        </div>

        {/* Add/Edit Customer Modal */}
        {showAddForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fadeIn">
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto animate-slideInUp">
              <h3 className="text-xl font-semibold mb-6">
                {editingCustomer ? 'Edit Customer' : 'Add New Customer'}
              </h3>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <User className="w-4 h-4 inline mr-1" />
                      Customer Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="Enter customer name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Customer Type *
                    </label>
                    <select
                      name="customerType"
                      value={formData.customerType}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    >
                      <option value="farmer">Farmer</option>
                      <option value="party">Party</option>
                      <option value="dealer">Dealer</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Phone className="w-4 h-4 inline mr-1" />
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      name="mobile"
                      value={formData.mobile}
                      onChange={handleInputChange}
                      required
                      pattern="[0-9]{10}"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="Enter 10-digit mobile number"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Mail className="w-4 h-4 inline mr-1" />
                      Email (Optional)
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="Enter email address"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <CreditCard className="w-4 h-4 inline mr-1" />
                      GST Number (Optional)
                    </label>
                    <input
                      type="text"
                      name="gstNumber"
                      value={formData.gstNumber}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="Enter GST number"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <DollarSign className="w-4 h-4 inline mr-1" />
                      Credit Limit (₹)
                    </label>
                    <input
                      type="number"
                      name="creditLimit"
                      value={formData.creditLimit}
                      onChange={handleInputChange}
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="Enter credit limit"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <MapPin className="w-4 h-4 inline mr-1" />
                    Address *
                  </label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    required
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Enter full address"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notes (Optional)
                  </label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    rows={2}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Additional notes about the customer"
                  />
                </div>
                
                <div className="flex space-x-4 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-indigo-600 text-white px-4 py-3 rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center space-x-2"
                  >
                    <Save className="w-5 h-5" />
                    <span>{editingCustomer ? 'Update Customer' : 'Add Customer'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddForm(false);
                      setEditingCustomer(null);
                    }}
                    className="flex-1 bg-gray-500 text-white px-4 py-3 rounded-lg hover:bg-gray-600 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Customer Details Modal */}
        {showCustomerDetails && selectedCustomer && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fadeIn">
            <div className="bg-white rounded-2xl p-8 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto animate-slideInUp">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-2xl font-semibold text-gray-900">{selectedCustomer.name}</h3>
                  <p className="text-gray-600">{selectedCustomer.customerType.toUpperCase()} • {selectedCustomer.mobile}</p>
                </div>
                <button
                  onClick={() => setShowCustomerDetails(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-semibold text-gray-900">Contact Information</h4>
                  <div className="space-y-2">
                    <p><strong>Mobile:</strong> {selectedCustomer.mobile}</p>
                    {selectedCustomer.email && <p><strong>Email:</strong> {selectedCustomer.email}</p>}
                    <p><strong>Address:</strong> {selectedCustomer.address}</p>
                    {selectedCustomer.gstNumber && <p><strong>GST:</strong> {selectedCustomer.gstNumber}</p>}
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-semibold text-gray-900">Business Information</h4>
                  <div className="space-y-2">
                    <p><strong>Join Date:</strong> {formatDate(selectedCustomer.joinDate)}</p>
                    <p><strong>Credit Limit:</strong> {formatCurrency(selectedCustomer.creditLimit)}</p>
                    <p><strong>Current Balance:</strong> 
                      <span className={selectedCustomer.currentBalance > 0 ? 'text-red-600' : 'text-green-600'}>
                        {formatCurrency(selectedCustomer.currentBalance)}
                      </span>
                    </p>
                    <p><strong>Total Transactions:</strong> {selectedCustomer.totalTransactions}</p>
                    <p><strong>Total Amount:</strong> {formatCurrency(selectedCustomer.totalAmount)}</p>
                    {selectedCustomer.lastTransactionDate && (
                      <p><strong>Last Transaction:</strong> {formatDate(selectedCustomer.lastTransactionDate)}</p>
                    )}
                  </div>
                </div>
              </div>

              {selectedCustomer.notes && (
                <div className="mt-6">
                  <h4 className="font-semibold text-gray-900 mb-2">Notes</h4>
                  <p className="text-gray-600 bg-gray-50 p-4 rounded-lg">{selectedCustomer.notes}</p>
                </div>
              )}

              <div className="flex justify-end mt-6">
                <button
                  onClick={() => setShowCustomerDetails(false)}
                  className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerManagement;