import React, { useState, useEffect } from 'react';
import { Trash2, FileText, Download, CreditCard, Eye, Search, Filter } from 'lucide-react';
import { KapasKharidi } from '../types';
import { getFromLocalStorage, saveToLocalStorage, STORAGE_KEYS_EXPORT, formatCurrency, formatDate, exportToCSV } from '../utils/storage';

const KapasKharidiDashboard: React.FC = () => {
  const [data, setData] = useState<KapasKharidi[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<'all' | 'pending' | 'paid' | 'partial'>('all');
  const [selectedEntry, setSelectedEntry] = useState<KapasKharidi | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const storedData = getFromLocalStorage<KapasKharidi>(STORAGE_KEYS_EXPORT.KAPAS_KHARIDI);
    setData(storedData);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this entry?')) {
      const updatedData = data.filter(item => item.id !== id);
      setData(updatedData);
      saveToLocalStorage(STORAGE_KEYS_EXPORT.KAPAS_KHARIDI, updatedData);
    }
  };

  const handlePrint = (entry: KapasKharidi) => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Kapas Purchase Bill - ${entry.billNumber}</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 20px; margin-bottom: 20px; }
              .company-name { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
              .bill-details { margin: 20px 0; }
              .details-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0; }
              .detail-box { border: 1px solid #ddd; padding: 15px; }
              .total-section { background: #f8f9fa; padding: 20px; margin: 20px 0; text-align: center; }
              .footer { margin-top: 30px; text-align: center; }
              @media print { .no-print { display: none; } }
            </style>
          </head>
          <body>
            <div class="header">
              <div class="company-name">Deep Cotton Ginning Industries</div>
              <div>Patan Pipardi Road | GST: 248M1IL504MK1Z</div>
              <div>Mobile: 9737468847 | Email: deeprathod9797@gmail.com</div>
            </div>
            
            <div class="bill-details">
              <h2>Cotton Purchase Bill</h2>
              <p><strong>Bill Number:</strong> ${entry.billNumber}</p>
              <p><strong>Date:</strong> ${formatDate(entry.date)}</p>
            </div>

            <div class="details-grid">
              <div class="detail-box">
                <h3>Farmer Details</h3>
                <p><strong>Name:</strong> ${entry.farmerName}</p>
                <p><strong>Address:</strong> ${entry.address}</p>
                <p><strong>Mobile:</strong> ${entry.mobile}</p>
              </div>
              
              <div class="detail-box">
                <h3>Purchase Details</h3>
                <p><strong>Weight:</strong> ${entry.weight} maunds</p>
                <p><strong>Rate:</strong> ${formatCurrency(entry.pricePerMaund)} per maund</p>
                <p><strong>Payment Status:</strong> ${entry.paymentStatus.toUpperCase()}</p>
              </div>
            </div>

            <div class="total-section">
              <h2>Total Amount: ${formatCurrency(entry.totalAmount)}</h2>
            </div>

            <div class="footer">
              <p>Thank you for your business!</p>
              <p style="margin-top: 20px;">Authorized Signature: ____________________</p>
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

  const handleDownloadPDF = (entry: KapasKharidi) => {
    // For demo purposes, we'll download as HTML. In production, you'd use a PDF library like jsPDF
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Kapas Purchase Bill - ${entry.billNumber}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.6; }
            .header { text-align: center; border-bottom: 2px solid #10B981; padding-bottom: 20px; margin-bottom: 20px; }
            .company-name { font-size: 28px; font-weight: bold; color: #10B981; margin-bottom: 10px; }
            .bill-details { margin: 20px 0; background: #f8f9fa; padding: 15px; border-radius: 8px; }
            .details-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0; }
            .detail-box { border: 1px solid #e5e7eb; padding: 20px; border-radius: 8px; background: white; }
            .total-section { background: linear-gradient(135deg, #10B981, #059669); color: white; padding: 25px; margin: 20px 0; text-align: center; border-radius: 12px; }
            .footer { margin-top: 30px; text-align: center; border-top: 1px solid #e5e7eb; padding-top: 20px; }
            h3 { color: #374151; border-bottom: 1px solid #e5e7eb; padding-bottom: 8px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="company-name">Deep Cotton Ginning Industries</div>
            <div>Patan Pipardi Road | GST: 248M1IL504MK1Z</div>
            <div>Mobile: 9737468847 | Email: deeprathod9797@gmail.com</div>
          </div>
          
          <div class="bill-details">
            <h2 style="margin:0; color: #374151;">Cotton Purchase Bill</h2>
            <p><strong>Bill Number:</strong> ${entry.billNumber}</p>
            <p><strong>Date:</strong> ${formatDate(entry.date)}</p>
          </div>

          <div class="details-grid">
            <div class="detail-box">
              <h3>Farmer Details</h3>
              <p><strong>Name:</strong> ${entry.farmerName}</p>
              <p><strong>Address:</strong> ${entry.address}</p>
              <p><strong>Mobile:</strong> ${entry.mobile}</p>
            </div>
            
            <div class="detail-box">
              <h3>Purchase Details</h3>
              <p><strong>Weight:</strong> ${entry.weight} maunds</p>
              <p><strong>Rate:</strong> ${formatCurrency(entry.pricePerMaund)} per maund</p>
              <p><strong>Payment Status:</strong> ${entry.paymentStatus.toUpperCase()}</p>
            </div>
          </div>

          <div class="total-section">
            <h2 style="margin:0;">Total Amount: ${formatCurrency(entry.totalAmount)}</h2>
          </div>

          <div class="footer">
            <p>Thank you for your business!</p>
            <p style="margin-top: 20px;">Authorized Signature: ____________________</p>
          </div>
        </body>
      </html>
    `;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kapas-bill-${entry.billNumber}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePayment = (entry: KapasKharidi, status: 'pending' | 'paid' | 'partial') => {
    const updatedData = data.map(item => 
      item.id === entry.id ? { ...item, paymentStatus: status } : item
    );
    setData(updatedData);
    saveToLocalStorage(STORAGE_KEYS_EXPORT.KAPAS_KHARIDI, updatedData);
    setShowPaymentModal(false);
    setSelectedEntry(null);
  };

  const filteredData = data.filter(item => {
    const matchesSearch = item.farmerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.billNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.mobile.includes(searchTerm);
    const matchesFilter = paymentFilter === 'all' || item.paymentStatus === paymentFilter;
    return matchesSearch && matchesFilter;
  });

  const totalAmount = filteredData.reduce((sum, item) => sum + item.totalAmount, 0);
  const totalWeight = filteredData.reduce((sum, item) => sum + item.weight, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 animate-fadeIn">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Kapas Purchase Dashboard</h1>
              <p className="text-gray-600 mt-1">Manage cotton purchase records</p>
            </div>
            
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
              <button
                onClick={() => exportToCSV(filteredData, 'kapas-purchase-data.csv')}
                className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            <div className="bg-gradient-to-r from-green-400 to-green-600 rounded-xl p-6 text-white">
              <h3 className="text-lg font-semibold">Total Entries</h3>
              <p className="text-3xl font-bold">{filteredData.length}</p>
            </div>
            <div className="bg-gradient-to-r from-blue-400 to-blue-600 rounded-xl p-6 text-white">
              <h3 className="text-lg font-semibold">Total Weight</h3>
              <p className="text-3xl font-bold">{totalWeight.toFixed(2)} Maunds</p>
            </div>
            <div className="bg-gradient-to-r from-purple-400 to-purple-600 rounded-xl p-6 text-white">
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
                  placeholder="Search by farmer name, bill number, or mobile..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Filter className="w-5 h-5 text-gray-400" />
              <select
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value as any)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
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
              <thead className="bg-gradient-to-r from-green-600 to-emerald-600 text-white">
                <tr>
                  <th className="px-6 py-4 text-left">Bill No.</th>
                  <th className="px-6 py-4 text-left">Farmer Name</th>
                  <th className="px-6 py-4 text-left">Mobile</th>
                  <th className="px-6 py-4 text-left">Weight</th>
                  <th className="px-6 py-4 text-left">Rate</th>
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
                    <td className="px-6 py-4 font-medium">{entry.farmerName}</td>
                    <td className="px-6 py-4">{entry.mobile}</td>
                    <td className="px-6 py-4">{entry.weight} Maunds</td>
                    <td className="px-6 py-4">{formatCurrency(entry.pricePerMaund)}</td>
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
                          onClick={() => handlePrint(entry)}
                          className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors"
                          title="Print Bill"
                        >
                          <FileText className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDownloadPDF(entry)}
                          className="p-2 text-purple-600 hover:bg-purple-100 rounded-full transition-colors"
                          title="Download PDF"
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
                <p className="text-gray-500">No entries found</p>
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
      </div>
    </div>
  );
};

export default KapasKharidiDashboard;