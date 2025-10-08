import React, { useState, useEffect } from 'react';
import { CreditCard, DollarSign, Calendar, FileText, Plus, Trash2, Eye, Search, Filter, Download, Receipt } from 'lucide-react';
import { Payment, PaymentInstallment, KapasKharidi, KapasSelling, CottonBales } from '../types';
import { getFromLocalStorage, saveToLocalStorage, STORAGE_KEYS_EXPORT, formatCurrency, formatDate, exportToCSV } from '../utils/storage';

const PaymentSystem: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [installments, setInstallments] = useState<PaymentInstallment[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'paid' | 'partial'>('all');
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [showInstallmentModal, setShowInstallmentModal] = useState(false);
  const [newInstallment, setNewInstallment] = useState({
    amount: '',
    method: 'cash' as 'cash' | 'bank' | 'upi' | 'cheque',
    reference: '',
    notes: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    // Load all bill data and create payment records
    const kapasKharidi = getFromLocalStorage<KapasKharidi>(STORAGE_KEYS_EXPORT.KAPAS_KHARIDI);
    const kapasSelling = getFromLocalStorage<KapasSelling>(STORAGE_KEYS_EXPORT.KAPAS_SELLING);
    const cottonBales = getFromLocalStorage<CottonBales>(STORAGE_KEYS_EXPORT.COTTON_BALES);
    const dealerTransactions = getFromLocalStorage<DealerTransaction>(STORAGE_KEYS_EXPORT.DEALER_TRANSACTIONS);
    
    const existingPayments = getFromLocalStorage<Payment>(STORAGE_KEYS_EXPORT.PAYMENTS);
    const existingInstallments = getFromLocalStorage<PaymentInstallment>(STORAGE_KEYS_EXPORT.PAYMENT_INSTALLMENTS);

    // Create payment records for bills that don't have them
    const allPayments: Payment[] = [...existingPayments];

    // Add Kapas Kharidi payments
    kapasKharidi.forEach(bill => {
      if (!existingPayments.find(p => p.billId === bill.id)) {
        const installmentsForBill = existingInstallments.filter(i => 
          existingPayments.find(p => p.id === i.paymentId && p.billId === bill.id)
        );
        const paidAmount = installmentsForBill.reduce((sum, inst) => sum + inst.amount, 0);
        
        allPayments.push({
          id: `payment-${bill.id}`,
          billId: bill.id,
          billNumber: bill.billNumber,
          billType: 'kapas-kharidi',
          partyName: bill.farmerName,
          totalAmount: bill.totalAmount,
          paidAmount,
          remainingAmount: bill.totalAmount - paidAmount,
          paymentDate: bill.date,
          paymentMethod: 'cash',
          status: bill.paymentStatus
        });
      }
    });

    // Add Kapas Selling payments
    kapasSelling.forEach(bill => {
      if (!existingPayments.find(p => p.billId === bill.id)) {
        const installmentsForBill = existingInstallments.filter(i => 
          existingPayments.find(p => p.id === i.paymentId && p.billId === bill.id)
        );
        const paidAmount = installmentsForBill.reduce((sum, inst) => sum + inst.amount, 0);
        
        allPayments.push({
          id: `payment-${bill.id}`,
          billId: bill.id,
          billNumber: bill.billNumber,
          billType: 'kapas-selling',
          partyName: bill.partyName,
          totalAmount: bill.totalAmount,
          paidAmount,
          remainingAmount: bill.totalAmount - paidAmount,
          paymentDate: bill.date,
          paymentMethod: 'cash',
          status: bill.paymentStatus
        });
      }
    });

    // Add Cotton Bales payments
    cottonBales.forEach(bill => {
      if (!existingPayments.find(p => p.billId === bill.id)) {
        const installmentsForBill = existingInstallments.filter(i => 
          existingPayments.find(p => p.id === i.paymentId && p.billId === bill.id)
        );
        const paidAmount = installmentsForBill.reduce((sum, inst) => sum + inst.amount, 0);
        
        allPayments.push({
          id: `payment-${bill.id}`,
          billId: bill.id,
          billNumber: bill.billNumber,
          billType: 'cotton-bales',
          partyName: bill.partyName,
          totalAmount: bill.totalAmount,
          paidAmount,
          remainingAmount: bill.totalAmount - paidAmount,
          paymentDate: bill.date,
          paymentMethod: 'cash',
          status: bill.paymentStatus
        });
      }
    });

    // Add Dealer Transaction payments
    dealerTransactions.forEach(bill => {
      if (!existingPayments.find(p => p.billId === bill.id)) {
        const installmentsForBill = existingInstallments.filter(i => 
          existingPayments.find(p => p.id === i.paymentId && p.billId === bill.id)
        );
        const paidAmount = installmentsForBill.reduce((sum, inst) => sum + inst.amount, 0);
        
        allPayments.push({
          id: `payment-${bill.id}`,
          billId: bill.id,
          billNumber: bill.billNumber,
          billType: 'dealer-transaction' as any,
          partyName: bill.dealerName,
          totalAmount: bill.totalAmount,
          paidAmount,
          remainingAmount: bill.totalAmount - paidAmount,
          paymentDate: bill.date,
          paymentMethod: 'cash',
          status: bill.paymentStatus
        });
      }
    });

    setPayments(allPayments);
    setInstallments(existingInstallments);
    saveToLocalStorage(STORAGE_KEYS_EXPORT.PAYMENTS, allPayments);
  };

  const handleAddInstallment = () => {
    if (!selectedPayment || !newInstallment.amount) return;

    const installment: PaymentInstallment = {
      id: Date.now().toString(),
      paymentId: selectedPayment.id,
      amount: parseFloat(newInstallment.amount),
      date: new Date().toISOString(),
      method: newInstallment.method,
      reference: newInstallment.reference,
      notes: newInstallment.notes
    };

    const updatedInstallments = [...installments, installment];
    const updatedPayments = payments.map(payment => {
      if (payment.id === selectedPayment.id) {
        const newPaidAmount = payment.paidAmount + installment.amount;
        const newRemainingAmount = payment.totalAmount - newPaidAmount;
        const newStatus = newRemainingAmount <= 0 ? 'paid' : newRemainingAmount < payment.totalAmount ? 'partial' : 'pending';
        
        return {
          ...payment,
          paidAmount: newPaidAmount,
          remainingAmount: newRemainingAmount,
          status: newStatus
        };
      }
      return payment;
    });

    setInstallments(updatedInstallments);
    setPayments(updatedPayments);
    saveToLocalStorage(STORAGE_KEYS_EXPORT.PAYMENT_INSTALLMENTS, updatedInstallments);
    saveToLocalStorage(STORAGE_KEYS_EXPORT.PAYMENTS, updatedPayments);

    // Update original bill status
    updateBillPaymentStatus(selectedPayment.billId, selectedPayment.billType, updatedPayments.find(p => p.id === selectedPayment.id)?.status || 'pending');

    setNewInstallment({ amount: '', method: 'cash', reference: '', notes: '' });
    setShowInstallmentModal(false);
    setSelectedPayment(null);
  };

  const updateBillPaymentStatus = (billId: string, billType: string, status: 'pending' | 'paid' | 'partial') => {
    if (billType === 'kapas-kharidi') {
      const bills = getFromLocalStorage<KapasKharidi>(STORAGE_KEYS_EXPORT.KAPAS_KHARIDI);
      const updatedBills = bills.map(bill => bill.id === billId ? { ...bill, paymentStatus: status } : bill);
      saveToLocalStorage(STORAGE_KEYS_EXPORT.KAPAS_KHARIDI, updatedBills);
    } else if (billType === 'kapas-selling') {
      const bills = getFromLocalStorage<KapasSelling>(STORAGE_KEYS_EXPORT.KAPAS_SELLING);
      const updatedBills = bills.map(bill => bill.id === billId ? { ...bill, paymentStatus: status } : bill);
      saveToLocalStorage(STORAGE_KEYS_EXPORT.KAPAS_SELLING, updatedBills);
    } else if (billType === 'cotton-bales') {
      const bills = getFromLocalStorage<CottonBales>(STORAGE_KEYS_EXPORT.COTTON_BALES);
      const updatedBills = bills.map(bill => bill.id === billId ? { ...bill, paymentStatus: status } : bill);
      saveToLocalStorage(STORAGE_KEYS_EXPORT.COTTON_BALES, updatedBills);
    } else if (billType === 'dealer-transaction') {
      const bills = getFromLocalStorage<DealerTransaction>(STORAGE_KEYS_EXPORT.DEALER_TRANSACTIONS);
      const updatedBills = bills.map(bill => bill.id === billId ? { ...bill, paymentStatus: status } : bill);
      saveToLocalStorage(STORAGE_KEYS_EXPORT.DEALER_TRANSACTIONS, updatedBills);
    }
  };

  const handleDeleteInstallment = (installmentId: string) => {
    if (confirm('Are you sure you want to delete this installment?')) {
      const installmentToDelete = installments.find(i => i.id === installmentId);
      if (!installmentToDelete) return;

      const updatedInstallments = installments.filter(i => i.id !== installmentId);
      const updatedPayments = payments.map(payment => {
        if (payment.id === installmentToDelete.paymentId) {
          const newPaidAmount = payment.paidAmount - installmentToDelete.amount;
          const newRemainingAmount = payment.totalAmount - newPaidAmount;
          const newStatus = newRemainingAmount <= 0 ? 'paid' : newRemainingAmount < payment.totalAmount ? 'partial' : 'pending';
          
          return {
            ...payment,
            paidAmount: newPaidAmount,
            remainingAmount: newRemainingAmount,
            status: newStatus
          };
        }
        return payment;
      });

      setInstallments(updatedInstallments);
      setPayments(updatedPayments);
      saveToLocalStorage(STORAGE_KEYS_EXPORT.PAYMENT_INSTALLMENTS, updatedInstallments);
      saveToLocalStorage(STORAGE_KEYS_EXPORT.PAYMENTS, updatedPayments);
    }
  };

  const handlePrintSlip = (payment: Payment) => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Payment Slip - ${payment.billNumber}</title>
            <style>
              body { font-family: 'Arial', sans-serif; margin: 0; padding: 15px; background: #f8f9fa; }
              .slip-container { max-width: 400px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 5px 15px rgba(0,0,0,0.1); }
              .header { background: linear-gradient(135deg, #6366F1, #4F46E5); color: white; padding: 20px; text-align: center; }
              .company-name { font-size: 20px; font-weight: bold; margin-bottom: 5px; }
              .slip-title { font-size: 18px; font-weight: bold; text-align: center; margin: 15px 0; color: #6366F1; }
              .slip-details { padding: 15px; }
              .detail-row { display: flex; justify-content: space-between; margin: 8px 0; padding: 5px 0; border-bottom: 1px dotted #ccc; }
              .total-section { background: #6366F1; color: white; padding: 15px; text-align: center; margin: 10px 0; border-radius: 5px; }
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
              
              <div class="slip-title">PAYMENT SLIP</div>
              
              <div class="slip-details">
                <div class="detail-row">
                  <span><strong>Bill No:</strong></span>
                  <span>${payment.billNumber}</span>
                </div>
                <div class="detail-row">
                  <span><strong>Date:</strong></span>
                  <span>${formatDate(payment.paymentDate)}</span>
                </div>
                <div class="detail-row">
                  <span><strong>Party:</strong></span>
                  <span>${payment.partyName}</span>
                </div>
                <div class="detail-row">
                  <span><strong>Type:</strong></span>
                  <span>${payment.billType.replace('-', ' ').toUpperCase()}</span>
                </div>
                <div class="detail-row">
                  <span><strong>Total Amount:</strong></span>
                  <span>${formatCurrency(payment.totalAmount)}</span>
                </div>
                <div class="detail-row">
                  <span><strong>Paid Amount:</strong></span>
                  <span>${formatCurrency(payment.paidAmount)}</span>
                </div>
                <div class="detail-row">
                  <span><strong>Remaining:</strong></span>
                  <span>${formatCurrency(payment.remainingAmount)}</span>
                </div>
              </div>

              <div class="total-section">
                <div style="font-size: 18px; font-weight: bold;">
                  Status: ${payment.status.toUpperCase()}
                </div>
              </div>

              <div class="footer">
                <p>Payment Method: ${payment.paymentMethod.toUpperCase()}</p>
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

  const filteredPayments = payments.filter(payment => {
    const matchesSearch = payment.partyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         payment.billNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = statusFilter === 'all' || payment.status === statusFilter;
    return matchesSearch && matchesFilter;
  });

  const totalAmount = filteredPayments.reduce((sum, payment) => sum + payment.totalAmount, 0);
  const totalPaid = filteredPayments.reduce((sum, payment) => sum + payment.paidAmount, 0);
  const totalPending = filteredPayments.reduce((sum, payment) => sum + payment.remainingAmount, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 animate-fadeIn">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Payment Management</h1>
              <p className="text-gray-600 mt-1">Track payments and installments</p>
            </div>
            
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
              <button
                onClick={() => exportToCSV(filteredPayments, 'payment-data.csv')}
                className="flex items-center space-x-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
            <div className="bg-gradient-to-r from-blue-400 to-blue-600 rounded-xl p-6 text-white">
              <h3 className="text-lg font-semibold">Total Bills</h3>
              <p className="text-3xl font-bold">{filteredPayments.length}</p>
            </div>
            <div className="bg-gradient-to-r from-green-400 to-green-600 rounded-xl p-6 text-white">
              <h3 className="text-lg font-semibold">Total Amount</h3>
              <p className="text-3xl font-bold">{formatCurrency(totalAmount)}</p>
            </div>
            <div className="bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-xl p-6 text-white">
              <h3 className="text-lg font-semibold">Paid Amount</h3>
              <p className="text-3xl font-bold">{formatCurrency(totalPaid)}</p>
            </div>
            <div className="bg-gradient-to-r from-red-400 to-red-600 rounded-xl p-6 text-white">
              <h3 className="text-lg font-semibold">Pending Amount</h3>
              <p className="text-3xl font-bold">{formatCurrency(totalPending)}</p>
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
                  placeholder="Search by party name or bill number..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Filter className="w-5 h-5 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="partial">Partial</option>
                <option value="paid">Paid</option>
              </select>
            </div>
          </div>
        </div>

        {/* Payment Table */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden animate-fadeIn">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
                <tr>
                  <th className="px-6 py-4 text-left">Bill No.</th>
                  <th className="px-6 py-4 text-left">Type</th>
                  <th className="px-6 py-4 text-left">Party Name</th>
                  <th className="px-6 py-4 text-left">Total Amount</th>
                  <th className="px-6 py-4 text-left">Paid Amount</th>
                  <th className="px-6 py-4 text-left">Remaining</th>
                  <th className="px-6 py-4 text-left">Status</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.map((payment, index) => (
                  <tr 
                    key={payment.id} 
                    className="border-b border-gray-200 hover:bg-gray-50 transition-colors animate-slideInUp"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <td className="px-6 py-4 font-mono text-sm">{payment.billNumber}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        payment.billType === 'kapas-kharidi' 
                          ? 'bg-green-100 text-green-800'
                          : payment.billType === 'kapas-selling'
                          ? 'bg-blue-100 text-blue-800'
                          : payment.billType === 'cotton-bales'
                          ? 'bg-purple-100 text-purple-800'
                          : 'bg-orange-100 text-orange-800'
                      }`}>
                        {payment.billType === 'kapas-kharidi' ? 'Purchase' : 
                         payment.billType === 'kapas-selling' ? 'Selling' : 
                         payment.billType === 'cotton-bales' ? 'Bales' : 'Dealer'}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-medium">{payment.partyName}</td>
                    <td className="px-6 py-4 font-semibold">{formatCurrency(payment.totalAmount)}</td>
                    <td className="px-6 py-4 text-green-600 font-semibold">{formatCurrency(payment.paidAmount)}</td>
                    <td className="px-6 py-4 text-red-600 font-semibold">{formatCurrency(payment.remainingAmount)}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        payment.status === 'paid' 
                          ? 'bg-green-100 text-green-800'
                          : payment.status === 'partial'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {payment.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => { setSelectedPayment(payment); setShowInstallmentModal(true); }}
                          className="p-2 text-green-600 hover:bg-green-100 rounded-full transition-colors"
                          title="Add Payment"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            const paymentInstallments = installments.filter(i => i.paymentId === payment.id);
                            if (paymentInstallments.length > 0) {
                              alert(`Payment History:\n${paymentInstallments.map(i => 
                                `${formatDate(i.date)}: ${formatCurrency(i.amount)} (${i.method})`
                              ).join('\n')}`);
                            } else {
                              alert('No payment history found.');
                            }
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors"
                          title="View History"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handlePrintSlip(payment)}
                          className="p-2 text-purple-600 hover:bg-purple-100 rounded-full transition-colors"
                          title="Print Slip"
                        >
                          <Receipt className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredPayments.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <CreditCard className="w-12 h-12 mx-auto" />
                </div>
                <p className="text-gray-500">No payment records found</p>
              </div>
            )}
          </div>
        </div>

        {/* Add Installment Modal */}
        {showInstallmentModal && selectedPayment && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fadeIn">
            <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 animate-slideInUp">
              <h3 className="text-xl font-semibold mb-4">Add Payment</h3>
              <p className="text-gray-600 mb-6">
                Bill: {selectedPayment.billNumber} | Remaining: {formatCurrency(selectedPayment.remainingAmount)}
              </p>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Amount</label>
                  <input
                    type="number"
                    value={newInstallment.amount}
                    onChange={(e) => setNewInstallment(prev => ({ ...prev, amount: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Enter payment amount"
                    max={selectedPayment.remainingAmount}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
                  <select
                    value={newInstallment.method}
                    onChange={(e) => setNewInstallment(prev => ({ ...prev, method: e.target.value as any }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value="cash">Cash</option>
                    <option value="bank">Bank Transfer</option>
                    <option value="upi">UPI</option>
                    <option value="cheque">Cheque</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Reference (Optional)</label>
                  <input
                    type="text"
                    value={newInstallment.reference}
                    onChange={(e) => setNewInstallment(prev => ({ ...prev, reference: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Transaction ID, Cheque No, etc."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Notes (Optional)</label>
                  <textarea
                    value={newInstallment.notes}
                    onChange={(e) => setNewInstallment(prev => ({ ...prev, notes: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    rows={3}
                    placeholder="Additional notes"
                  />
                </div>
              </div>
              
              <div className="flex space-x-4 mt-6">
                <button
                  onClick={handleAddInstallment}
                  className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Add Payment
                </button>
                <button
                  onClick={() => { 
                    setShowInstallmentModal(false); 
                    setSelectedPayment(null);
                    setNewInstallment({ amount: '', method: 'cash', reference: '', notes: '' });
                  }}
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

export default PaymentSystem;