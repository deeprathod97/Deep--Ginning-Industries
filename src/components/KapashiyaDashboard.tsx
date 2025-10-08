import React, { useState, useEffect } from 'react';
import { Trash2, FileText, Download, CreditCard, Eye, Search, Filter, Edit, Receipt } from 'lucide-react';
import { Kapashiya } from '../types';
import { getFromLocalStorage, saveToLocalStorage, STORAGE_KEYS_EXPORT, formatCurrency, formatDate, exportToCSV } from '../utils/storage';

const KapashiyaDashboard: React.FC = () => {
  const [data, setData] = useState<Kapashiya[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<'all' | 'pending' | 'paid' | 'partial'>('all');
  const [selectedEntry, setSelectedEntry] = useState<Kapashiya | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [editingEntry, setEditingEntry] = useState<Kapashiya | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const storedData = getFromLocalStorage<Kapashiya>(STORAGE_KEYS_EXPORT.KAPASHIYA);
    setData(storedData);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this bill?')) {
      const updatedData = data.filter(item => item.id !== id);
      setData(updatedData);
      saveToLocalStorage(STORAGE_KEYS_EXPORT.KAPASHIYA, updatedData);
    }
  };

  const handlePrintBill = (entry: Kapashiya) => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Kapashiya Bill - ${entry.billNumber}</title>
            <style>
              body { font-family: 'Arial', sans-serif; margin: 0; padding: 20px; background: #f8f9fa; }
              .bill-container { max-width: 800px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.1); }
              .header { background: linear-gradient(135deg, #D97706, #EA580C); color: white; padding: 30px; text-align: center; }
              .company-name { font-size: 32px; font-weight: bold; margin-bottom: 10px; text-shadow: 2px 2px 4px rgba(0,0,0,0.3); }
              .company-details { font-size: 16px; opacity: 0.9; }
              .bill-info { background: #FEF3C7; padding: 20px; border-left: 5px solid #D97706; }
              .bill-title { font-size: 24px; font-weight: bold; color: #92400E; margin-bottom: 15px; }
              .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0; }
              .info-section { background: #F9FAFB; padding: 20px; border-radius: 8px; border: 1px solid #E5E7EB; }
              .info-title { font-size: 18px; font-weight: bold; color: #374151; margin-bottom: 15px; border-bottom: 2px solid #D97706; padding-bottom: 5px; }
              .packages-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
              .packages-table th { background: #D97706; color: white; padding: 15px; text-align: left; font-weight: bold; }
              .packages-table td { padding: 12px 15px; border-bottom: 1px solid #E5E7EB; }
              .packages-table tr:nth-child(even) { background: #FEF3C7; }
              .total-section { background: linear-gradient(135deg, #D97706, #EA580C); color: white; padding: 25px; text-align: center; margin: 20px 0; border-radius: 8px; }
              .total-amount { font-size: 28px; font-weight: bold; text-shadow: 2px 2px 4px rgba(0,0,0,0.3); }
              .footer { text-align: center; padding: 30px; background: #F9FAFB; border-top: 3px solid #D97706; }
              .signature-line { margin-top: 40px; border-top: 2px solid #374151; width: 300px; margin-left: auto; margin-right: auto; padding-top: 10px; }
              @media print { body { background: white; } .bill-container { box-shadow: none; } }
            </style>
          </head>
          <body>
            <div class="bill-container">
              <div class="header">
                <div class="company-name">Deep Cotton Ginning Industries</div>
                <div class="company-details">
                  Patan Pipardi Road | GST: 248M1IL504MK1Z<br>
                  Mobile: 9737468847 | Email: deeprathod9797@gmail.com
                </div>
              </div>
              
              <div class="bill-info">
                <div class="bill-title">Kapashiya (Cotton Seed) Bill</div>
                <div><strong>Bill Number:</strong> ${entry.billNumber}</div>
                <div><strong>Date:</strong> ${formatDate(entry.date)}</div>
                <div><strong>Payment Status:</strong> ${entry.paymentStatus.toUpperCase()}</div>
              </div>

              <div class="info-grid">
                <div class="info-section">
                  <div class="info-title">Customer Details</div>
                  <p><strong>Name:</strong> ${entry.customerName}</p>
                  <p><strong>Address:</strong> ${entry.address}</p>
                  <p><strong>Mobile:</strong> ${entry.mobile}</p>
                </div>
                
                <div class="info-section">
                  <div class="info-title">Bill Summary</div>
                  <p><strong>Total Packages:</strong> ${entry.packages.reduce((sum, pkg) => sum + pkg.quantity, 0)}</p>
                  <p><strong>Package Types:</strong> ${entry.packages.length}</p>
                  <p><strong>Total Amount:</strong> ${formatCurrency(entry.totalAmount)}</p>
                </div>
              </div>

              <table class="packages-table">
                <thead>
                  <tr>
                    <th>Package Size</th>
                    <th>Quantity</th>
                    <th>Rate per Package</th>
                    <th>Total Amount</th>
                  </tr>
                </thead>
                <tbody>
                  ${entry.packages.map(pkg => `
                    <tr>
                      <td><strong>${pkg.size}</strong></td>
                      <td>${pkg.quantity}</td>
                      <td>${formatCurrency(pkg.price)}</td>
                      <td><strong>${formatCurrency(pkg.total)}</strong></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>

              <div class="total-section">
                <div class="total-amount">Total Amount: ${formatCurrency(entry.totalAmount)}</div>
              </div>

              <div class="footer">
                <p><strong>Thank you for your business!</strong></p>
                <p>For any queries, please contact us at 9737468847</p>
                <div class="signature-line">
                  <strong>Authorized Signature</strong>
                </div>
              </div>
            </div>

            <script>
              window.onload = function() { 
                window.print(); 
                window.onafterprint = function() { window.close(); }
              }
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  const handlePrintSlip = (entry: Kapashiya) => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Kapashiya Slip - ${entry.billNumber}</title>
            <style>
              body { font-family: 'Arial', sans-serif; margin: 0; padding: 15px; background: #f8f9fa; }
              .slip-container { max-width: 400px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 5px 15px rgba(0,0,0,0.1); }
              .header { background: linear-gradient(135deg, #D97706, #EA580C); color: white; padding: 20px; text-align: center; }
              .company-name { font-size: 20px; font-weight: bold; margin-bottom: 5px; }
              .slip-title { font-size: 18px; font-weight: bold; text-align: center; margin: 15px 0; color: #D97706; }
              .slip-details { padding: 15px; }
              .detail-row { display: flex; justify-content: space-between; margin: 8px 0; padding: 5px 0; border-bottom: 1px dotted #ccc; }
              .packages-summary { background: #FEF3C7; padding: 10px; margin: 10px 0; border-radius: 5px; }
              .total-section { background: #D97706; color: white; padding: 15px; text-align: center; margin: 10px 0; border-radius: 5px; }
              .footer { text-align: center; padding: 15px; font-size: 12px; color: #666; }
              @media print { body { background: white; } .slip-container { box-shadow: none; } }
            </style>
          </head>
          <body>
            <div class="slip-container">
              <div class="header">
                <div class="company-name">Deep Cotton Ginning Industries</div>
                <div>Patan Pipardi Road</div>
                <div>Mobile: 9737468847</div>
              </div>
              
              <div class="slip-title">KAPASHIYA SLIP</div>
              
              <div class="slip-details">
                <div class="detail-row">
                  <span><strong>Bill No:</strong></span>
                  <span>${entry.billNumber}</span>
                </div>
                <div class="detail-row">
                  <span><strong>Date:</strong></span>
                  <span>${formatDate(entry.date)}</span>
                </div>
                <div class="detail-row">
                  <span><strong>Customer:</strong></span>
                  <span>${entry.customerName}</span>
                </div>
                <div class="detail-row">
                  <span><strong>Mobile:</strong></span>
                  <span>${entry.mobile}</span>
                </div>
                
                <div class="packages-summary">
                  <strong>Packages:</strong><br>
                  ${entry.packages.map(pkg => `${pkg.size} × ${pkg.quantity} = ${formatCurrency(pkg.total)}`).join('<br>')}
                </div>
              </div>

              <div class="total-section">
                <div style="font-size: 18px; font-weight: bold;">
                  Total: ${formatCurrency(entry.totalAmount)}
                </div>
              </div>

              <div class="footer">
                <p>Status: ${entry.paymentStatus.toUpperCase()}</p>
                <p style="margin-top: 15px;">Signature: ________________</p>
              </div>
            </div>

            <script>
              window.onload = function() { 
                window.print(); 
                window.onafterprint = function() { window.close(); }
              }
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  const handleDownloadSlip = (entry: Kapashiya) => {
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Kapashiya Slip - ${entry.billNumber}</title>
          <style>
            body { font-family: 'Arial', sans-serif; margin: 0; padding: 15px; background: linear-gradient(135deg, #FEF3C7, #FDE68A); }
            .slip-container { max-width: 400px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.15); border: 2px solid #D97706; }
            .header { background: linear-gradient(135deg, #D97706, #EA580C); color: white; padding: 25px; text-align: center; }
            .company-name { font-size: 22px; font-weight: bold; margin-bottom: 8px; text-shadow: 1px 1px 2px rgba(0,0,0,0.3); }
            .slip-title { font-size: 20px; font-weight: bold; text-align: center; margin: 20px 0; color: #D97706; text-transform: uppercase; letter-spacing: 1px; }
            .slip-details { padding: 20px; }
            .detail-row { display: flex; justify-content: space-between; margin: 10px 0; padding: 8px 0; border-bottom: 2px dotted #D97706; }
            .packages-summary { background: linear-gradient(135deg, #FEF3C7, #FDE68A); padding: 15px; margin: 15px 0; border-radius: 8px; border: 1px solid #D97706; }
            .total-section { background: linear-gradient(135deg, #D97706, #EA580C); color: white; padding: 20px; text-align: center; margin: 15px 0; border-radius: 8px; box-shadow: 0 4px 8px rgba(0,0,0,0.2); }
            .footer { text-align: center; padding: 20px; font-size: 14px; color: #666; background: #F9FAFB; }
            .decorative-border { border-top: 3px solid #D97706; border-bottom: 3px solid #D97706; padding: 10px 0; margin: 10px 0; }
          </style>
        </head>
        <body>
          <div class="slip-container">
            <div class="header">
              <div class="company-name">Deep Cotton Ginning Industries</div>
              <div>Patan Pipardi Road | GST: 248M1IL504MK1Z</div>
              <div>Mobile: 9737468847</div>
            </div>
            
            <div class="slip-title">Kapashiya Slip</div>
            
            <div class="slip-details">
              <div class="detail-row">
                <span><strong>Bill Number:</strong></span>
                <span>${entry.billNumber}</span>
              </div>
              <div class="detail-row">
                <span><strong>Date:</strong></span>
                <span>${formatDate(entry.date)}</span>
              </div>
              <div class="detail-row">
                <span><strong>Customer:</strong></span>
                <span>${entry.customerName}</span>
              </div>
              <div class="detail-row">
                <span><strong>Mobile:</strong></span>
                <span>${entry.mobile}</span>
              </div>
              
              <div class="packages-summary">
                <div class="decorative-border">
                  <strong>Package Details:</strong><br><br>
                  ${entry.packages.map(pkg => `<div style="margin: 5px 0;">${pkg.size} × ${pkg.quantity} packages = ${formatCurrency(pkg.total)}</div>`).join('')}
                </div>
              </div>
            </div>

            <div class="total-section">
              <div style="font-size: 20px; font-weight: bold; text-shadow: 1px 1px 2px rgba(0,0,0,0.3);">
                Total Amount: ${formatCurrency(entry.totalAmount)}
              </div>
            </div>

            <div class="footer">
              <div class="decorative-border">
                <p><strong>Payment Status:</strong> ${entry.paymentStatus.toUpperCase()}</p>
                <p style="margin-top: 20px;"><strong>Customer Signature:</strong> ________________</p>
              </div>
            </div>
          </div>
        </body>
      </html>
    `;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kapashiya-slip-${entry.billNumber}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePayment = (entry: Kapashiya, status: 'pending' | 'paid' | 'partial') => {
    const updatedData = data.map(item => 
      item.id === entry.id ? { ...item, paymentStatus: status } : item
    );
    setData(updatedData);
    saveToLocalStorage(STORAGE_KEYS_EXPORT.KAPASHIYA, updatedData);
    setShowPaymentModal(false);
    setSelectedEntry(null);
  };

  const handleEdit = (entry: Kapashiya) => {
    setEditingEntry(entry);
    setShowEditModal(true);
  };

  const handleSaveEdit = (updatedEntry: Kapashiya) => {
    const updatedData = data.map(item => 
      item.id === updatedEntry.id ? updatedEntry : item
    );
    setData(updatedData);
    saveToLocalStorage(STORAGE_KEYS_EXPORT.KAPASHIYA, updatedData);
    setShowEditModal(false);
    setEditingEntry(null);
  };

  const filteredData = data.filter(item => {
    const matchesSearch = item.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.billNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.mobile.includes(searchTerm);
    const matchesFilter = paymentFilter === 'all' || item.paymentStatus === paymentFilter;
    return matchesSearch && matchesFilter;
  });

  const totalAmount = filteredData.reduce((sum, item) => sum + item.totalAmount, 0);
  const totalPackages = filteredData.reduce((sum, item) => sum + item.packages.reduce((pkgSum, pkg) => pkgSum + pkg.quantity, 0), 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 animate-fadeIn">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Kapashiya Dashboard</h1>
              <p className="text-gray-600 mt-1">Manage cotton seed package sales</p>
            </div>
            
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
              <button
                onClick={() => exportToCSV(filteredData, 'kapashiya-data.csv')}
                className="flex items-center space-x-2 bg-amber-600 text-white px-4 py-2 rounded-lg hover:bg-amber-700 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            <div className="bg-gradient-to-r from-amber-400 to-amber-600 rounded-xl p-6 text-white">
              <h3 className="text-lg font-semibold">Total Bills</h3>
              <p className="text-3xl font-bold">{filteredData.length}</p>
            </div>
            <div className="bg-gradient-to-r from-orange-400 to-orange-600 rounded-xl p-6 text-white">
              <h3 className="text-lg font-semibold">Total Packages</h3>
              <p className="text-3xl font-bold">{totalPackages}</p>
            </div>
            <div className="bg-gradient-to-r from-red-400 to-red-600 rounded-xl p-6 text-white">
              <h3 className="text-lg font-semibold">Total Amount</h3>
              <p className="text-3xl font-bold">{formatCurrency(totalAmount)}</p>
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
                  placeholder="Search by customer name, bill number, or mobile..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Filter className="w-5 h-5 text-gray-400" />
              <select
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value as any)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
              >
                <option value="all">All Payments</option>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="partial">Partial</option>
              </select>
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden animate-fadeIn">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-amber-600 to-orange-600 text-white">
                <tr>
                  <th className="px-6 py-4 text-left">Bill No.</th>
                  <th className="px-6 py-4 text-left">Customer Name</th>
                  <th className="px-6 py-4 text-left">Mobile</th>
                  <th className="px-6 py-4 text-left">Packages</th>
                  <th className="px-6 py-4 text-left">Total</th>
                  <th className="px-6 py-4 text-left">Payment</th>
                  <th className="px-6 py-4 text-left">Date</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((entry, index) => (
                  <tr 
                    key={entry.id} 
                    className="border-b border-gray-200 hover:bg-gray-50 transition-colors animate-slideInUp"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <td className="px-6 py-4 font-mono text-sm">{entry.billNumber}</td>
                    <td className="px-6 py-4 font-medium">{entry.customerName}</td>
                    <td className="px-6 py-4">{entry.mobile}</td>
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        {entry.packages.map((pkg, idx) => (
                          <div key={idx}>{pkg.size} × {pkg.quantity}</div>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-semibold">{formatCurrency(entry.totalAmount)}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        entry.paymentStatus === 'paid' 
                          ? 'bg-green-100 text-green-800'
                          : entry.paymentStatus === 'partial'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {entry.paymentStatus.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">{formatDate(entry.date)}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => { setSelectedEntry(entry); setShowPaymentModal(true); }}
                          className="p-2 text-green-600 hover:bg-green-100 rounded-full transition-colors"
                          title="Payment"
                        >
                          <CreditCard className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEdit(entry)}
                          className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handlePrintBill(entry)}
                          className="p-2 text-purple-600 hover:bg-purple-100 rounded-full transition-colors"
                          title="Print Bill"
                        >
                          <FileText className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handlePrintSlip(entry)}
                          className="p-2 text-indigo-600 hover:bg-indigo-100 rounded-full transition-colors"
                          title="Print Slip"
                        >
                          <Receipt className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDownloadSlip(entry)}
                          className="p-2 text-amber-600 hover:bg-amber-100 rounded-full transition-colors"
                          title="Download Slip"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(entry.id)}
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

            {filteredData.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <Eye className="w-12 h-12 mx-auto" />
                </div>
                <p className="text-gray-500">No bills found</p>
              </div>
            )}
          </div>
        </div>

        {/* Payment Modal */}
        {showPaymentModal && selectedEntry && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fadeIn">
            <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 animate-slideInUp">
              <h3 className="text-xl font-semibold mb-4">Update Payment Status</h3>
              <p className="text-gray-600 mb-6">
                Bill: {selectedEntry.billNumber} | Amount: {formatCurrency(selectedEntry.totalAmount)}
              </p>
              
              <div className="space-y-3">
                <button
                  onClick={() => handlePayment(selectedEntry, 'pending')}
                  className="w-full p-3 text-left border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-sm">PENDING</span>
                </button>
                <button
                  onClick={() => handlePayment(selectedEntry, 'partial')}
                  className="w-full p-3 text-left border border-yellow-200 rounded-lg hover:bg-yellow-50 transition-colors"
                >
                  <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-sm">PARTIAL</span>
                </button>
                <button
                  onClick={() => handlePayment(selectedEntry, 'paid')}
                  className="w-full p-3 text-left border border-green-200 rounded-lg hover:bg-green-50 transition-colors"
                >
                  <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-sm">PAID</span>
                </button>
              </div>
              
              <button
                onClick={() => { setShowPaymentModal(false); setSelectedEntry(null); }}
                className="w-full mt-6 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Edit Modal */}
        {showEditModal && editingEntry && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fadeIn">
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto animate-slideInUp">
              <h3 className="text-xl font-semibold mb-6">Edit Kapashiya Bill</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Customer Name</label>
                  <input
                    type="text"
                    value={editingEntry.customerName}
                    onChange={(e) => setEditingEntry({...editingEntry, customerName: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                  <textarea
                    value={editingEntry.address}
                    onChange={(e) => setEditingEntry({...editingEntry, address: e.target.value})}
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Mobile</label>
                  <input
                    type="tel"
                    value={editingEntry.mobile}
                    onChange={(e) => setEditingEntry({...editingEntry, mobile: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Packages</label>
                  <div className="space-y-2">
                    {editingEntry.packages.map((pkg, index) => (
                      <div key={index} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                        <span className="font-medium">{pkg.size}</span>
                        <input
                          type="number"
                          value={pkg.quantity}
                          onChange={(e) => {
                            const newPackages = [...editingEntry.packages];
                            newPackages[index].quantity = parseInt(e.target.value) || 0;
                            newPackages[index].total = newPackages[index].quantity * newPackages[index].price;
                            const totalAmount = newPackages.reduce((sum, p) => sum + p.total, 0);
                            setEditingEntry({...editingEntry, packages: newPackages, totalAmount});
                          }}
                          className="w-20 px-2 py-1 border border-gray-300 rounded"
                          min="0"
                        />
                        <span>× ₹{pkg.price} = ₹{pkg.total}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 p-3 bg-amber-50 rounded-lg">
                    <strong>Total Amount: ₹{editingEntry.totalAmount}</strong>
                  </div>
                </div>
              </div>
              
              <div className="flex space-x-4 mt-6">
                <button
                  onClick={() => handleSaveEdit(editingEntry)}
                  className="flex-1 bg-amber-600 text-white px-4 py-2 rounded-lg hover:bg-amber-700 transition-colors"
                >
                  Save Changes
                </button>
                <button
                  onClick={() => { setShowEditModal(false); setEditingEntry(null); }}
                  className="flex-1 bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default KapashiyaDashboard;