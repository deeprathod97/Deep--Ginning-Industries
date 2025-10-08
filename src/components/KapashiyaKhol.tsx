import React, { useState } from 'react';
import { Plus, Save, User, MapPin, Phone, Package, Minus, DollarSign, Edit3, CreditCard, Printer } from 'lucide-react';
import { saveToLocalStorage, getFromLocalStorage, generateBillNumber } from '../utils/storage';

interface KapashiyaKholPackage {
  size: string;
  quantity: number;
  price: number;
  total: number;
}

interface KapashiyaKholEntry {
  id: string;
  billNumber: string;
  partyName: string;
  mobile: string;
  address: string;
  packages: KapashiyaKholPackage[];
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  paymentStatus: 'pending' | 'partial' | 'paid';
  date: string;
}

const STORAGE_KEY = 'kapashiya-khol-data';

const priceOptions = [
  { size: '10kg', price: 430 },
  { size: '20kg', price: 860 },
  { size: '25kg', price: 1075 },
  { size: '30kg', price: 1290 },
  { size: '35kg', price: 1505 },
  { size: '40kg', price: 1720 },
  { size: '45kg', price: 1935 },
  { size: '50kg', price: 2150 },
  { size: '60kg', price: 2580 }
];

const KapashiyaKhol: React.FC = () => {
  const [formData, setFormData] = useState({
    partyName: '',
    mobile: '',
    address: ''
  });

  const [packages, setPackages] = useState(
    priceOptions.map(opt => ({ ...opt, quantity: 0 }))
  );

  const [paymentAmount, setPaymentAmount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [entries, setEntries] = useState<KapashiyaKholEntry[]>(
    getFromLocalStorage<KapashiyaKholEntry>(STORAGE_KEY)
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<KapashiyaKholEntry | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleQuantityChange = (index: number, quantity: number) => {
    const newPackages = [...packages];
    newPackages[index].quantity = Math.max(0, quantity);
    setPackages(newPackages);
  };

  const calculateTotalAmount = (): number => {
    return packages.reduce((total, pkg) => total + (pkg.quantity * pkg.price), 0);
  };

  const getSelectedPackages = (): KapashiyaKholPackage[] => {
    return packages
      .filter(pkg => pkg.quantity > 0)
      .map(pkg => ({
        size: pkg.size,
        quantity: pkg.quantity,
        price: pkg.price,
        total: pkg.quantity * pkg.price
      }));
  };

  const resetForm = () => {
    setFormData({ partyName: '', mobile: '', address: '' });
    setPackages(priceOptions.map(opt => ({ ...opt, quantity: 0 })));
    setPaymentAmount(0);
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const selectedPackages = getSelectedPackages();
    if (selectedPackages.length === 0) {
      alert('Please select at least one package!');
      return;
    }

    setIsLoading(true);

    try {
      const totalAmount = calculateTotalAmount();
      const paidAmount = paymentAmount;
      const remainingAmount = totalAmount - paidAmount;

      const newEntry: KapashiyaKholEntry = {
        id: editingId || Date.now().toString(),
        billNumber: editingId
          ? entries.find(e => e.id === editingId)?.billNumber || generateBillNumber('KK')
          : generateBillNumber('KK'),
        partyName: formData.partyName,
        mobile: formData.mobile,
        address: formData.address,
        packages: selectedPackages,
        totalAmount,
        paidAmount,
        remainingAmount,
        paymentStatus: remainingAmount === 0 ? 'paid' : paidAmount > 0 ? 'partial' : 'pending',
        date: new Date().toISOString()
      };

      let updatedData: KapashiyaKholEntry[];
      if (editingId) {
        updatedData = entries.map(entry => (entry.id === editingId ? newEntry : entry));
      } else {
        updatedData = [...entries, newEntry];
      }

      saveToLocalStorage(STORAGE_KEY, updatedData);
      setEntries(updatedData);
      resetForm();
      alert(editingId ? 'Entry updated successfully!' : 'Entry saved successfully!');
    } catch (error) {
      alert('Error saving data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (entry: KapashiyaKholEntry) => {
    setEditingId(entry.id);
    setFormData({
      partyName: entry.partyName,
      mobile: entry.mobile,
      address: entry.address
    });

    const newPackages = priceOptions.map(opt => {
      const entryPkg = entry.packages.find(p => p.size === opt.size);
      return {
        ...opt,
        quantity: entryPkg?.quantity || 0
      };
    });
    setPackages(newPackages);
    setPaymentAmount(entry.paidAmount);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePayment = (entry: KapashiyaKholEntry) => {
    setSelectedEntry(entry);
    setShowPaymentModal(true);
  };

  const processPayment = () => {
    if (!selectedEntry) return;

    const additionalPayment = paymentAmount;
    const newPaidAmount = selectedEntry.paidAmount + additionalPayment;
    const newRemainingAmount = selectedEntry.totalAmount - newPaidAmount;

    const updatedEntry: KapashiyaKholEntry = {
      ...selectedEntry,
      paidAmount: newPaidAmount,
      remainingAmount: newRemainingAmount,
      paymentStatus: newRemainingAmount === 0 ? 'paid' : 'partial'
    };

    const updatedData = entries.map(entry =>
      entry.id === selectedEntry.id ? updatedEntry : entry
    );

    saveToLocalStorage(STORAGE_KEY, updatedData);
    setEntries(updatedData);
    setShowPaymentModal(false);
    setPaymentAmount(0);
    setSelectedEntry(null);
    alert('Payment recorded successfully!');
  };

  const handlePrint = (entry: KapashiyaKholEntry) => {
    const printWindow = window.open('', '', 'width=800,height=600');
    if (!printWindow) return;

    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Bill - ${entry.billNumber}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #000; padding-bottom: 10px; }
          .company-name { font-size: 24px; font-weight: bold; color: #f59e0b; }
          .bill-info { margin-bottom: 20px; }
          .customer-info { margin-bottom: 20px; background: #f9fafb; padding: 15px; border-radius: 8px; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
          th { background-color: #f59e0b; color: white; }
          .total { font-size: 18px; font-weight: bold; text-align: right; margin-top: 20px; }
          .payment-status { padding: 5px 10px; border-radius: 5px; display: inline-block; }
          .status-paid { background: #10b981; color: white; }
          .status-partial { background: #f59e0b; color: white; }
          .status-pending { background: #ef4444; color: white; }
          .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #6b7280; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="company-name">Deep Cotton Ginning Industries</div>
          <div>Kapashiya Khol Bill</div>
        </div>

        <div class="bill-info">
          <strong>Bill Number:</strong> ${entry.billNumber}<br>
          <strong>Date:</strong> ${new Date(entry.date).toLocaleDateString('en-IN')} ${new Date(entry.date).toLocaleTimeString('en-IN')}
        </div>

        <div class="customer-info">
          <h3>Party Details</h3>
          <strong>Name:</strong> ${entry.partyName}<br>
          <strong>Mobile:</strong> ${entry.mobile}<br>
          <strong>Address:</strong> ${entry.address}
        </div>

        <table>
          <thead>
            <tr>
              <th>Package Size</th>
              <th>Quantity</th>
              <th>Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${entry.packages.map(pkg => `
              <tr>
                <td>${pkg.size}</td>
                <td>${pkg.quantity}</td>
                <td>₹${pkg.price.toLocaleString('en-IN')}</td>
                <td>₹${pkg.total.toLocaleString('en-IN')}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="total">
          <div>Total Amount: ₹${entry.totalAmount.toLocaleString('en-IN')}</div>
          <div>Paid Amount: ₹${entry.paidAmount.toLocaleString('en-IN')}</div>
          <div style="color: #ef4444;">Remaining: ₹${entry.remainingAmount.toLocaleString('en-IN')}</div>
        </div>

        <div class="footer">
          <p>Thank you for your business!</p>
          <p>Deep Cotton Ginning Industries - Cotton Ginning Management System</p>
        </div>

        <script>
          window.onload = function() {
            window.print();
            window.onafterprint = function() { window.close(); }
          }
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
  };

  const totalAmount = calculateTotalAmount();
  const selectedPackages = getSelectedPackages();
  const remainingAmount = totalAmount - paymentAmount;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-100 p-4 sm:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-orange-600 to-amber-600 px-6 sm:px-8 py-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <Package className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Kapashiya Khol</h1>
                <p className="text-orange-100">Cotton Seed Shell Management</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 sm:p-8">
            <div className="grid lg:grid-cols-2 gap-8">
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                  <User className="w-5 h-5 text-orange-600" />
                  <span>Party Details</span>
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Party Name *
                    </label>
                    <input
                      type="text"
                      name="partyName"
                      value={formData.partyName}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="Enter party name"
                    />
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
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="Enter 10-digit mobile"
                    />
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
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="Enter address"
                    />
                  </div>
                </div>

                <div className="bg-gradient-to-r from-orange-50 to-amber-50 rounded-lg p-6 border border-orange-200">
                  <h4 className="font-semibold text-gray-900 mb-4">Payment Details</h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <DollarSign className="w-4 h-4 inline mr-1" />
                        Payment Amount
                      </label>
                      <input
                        type="number"
                        value={paymentAmount}
                        onChange={(e) => setPaymentAmount(Math.max(0, Number(e.target.value)))}
                        min="0"
                        max={totalAmount}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                        placeholder="Enter payment amount"
                      />
                    </div>

                    {totalAmount > 0 && (
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Total Amount:</span>
                          <span className="font-medium">₹{totalAmount.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Paying Now:</span>
                          <span className="font-medium text-green-600">₹{paymentAmount.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between border-t pt-2">
                          <span>Remaining:</span>
                          <span className="font-bold text-red-600">₹{remainingAmount.toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                  <Package className="w-5 h-5 text-orange-600" />
                  <span>Package Selection</span>
                </h3>

                <div className="grid gap-3 max-h-[600px] overflow-y-auto pr-2">
                  {packages.map((pkg, index) => (
                    <div key={pkg.size} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900">{pkg.size}</h4>
                          <p className="text-sm text-gray-600">₹{pkg.price.toLocaleString('en-IN')}</p>
                        </div>

                        <div className="flex items-center space-x-2">
                          <button
                            type="button"
                            onClick={() => handleQuantityChange(index, pkg.quantity - 1)}
                            className="w-8 h-8 bg-red-100 text-red-600 rounded-full flex items-center justify-center hover:bg-red-200"
                          >
                            <Minus className="w-4 h-4" />
                          </button>

                          <input
                            type="number"
                            value={pkg.quantity}
                            onChange={(e) => handleQuantityChange(index, parseInt(e.target.value) || 0)}
                            min="0"
                            className="w-16 text-center border border-gray-300 rounded px-2 py-1"
                          />

                          <button
                            type="button"
                            onClick={() => handleQuantityChange(index, pkg.quantity + 1)}
                            className="w-8 h-8 bg-green-100 text-green-600 rounded-full flex items-center justify-center hover:bg-green-200"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {pkg.quantity > 0 && (
                        <div className="mt-2 pt-2 border-t text-sm">
                          <div className="flex justify-between font-medium">
                            <span>Subtotal:</span>
                            <span className="text-orange-600">₹{(pkg.quantity * pkg.price).toLocaleString('en-IN')}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 pt-8 border-t border-gray-200 mt-8">
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                >
                  Cancel Edit
                </button>
              )}
              <button
                type="submit"
                disabled={isLoading || selectedPackages.length === 0}
                className="flex items-center space-x-2 bg-gradient-to-r from-orange-600 to-amber-600 text-white px-8 py-3 rounded-lg hover:from-orange-700 hover:to-amber-700 disabled:opacity-50"
              >
                <Save className="w-5 h-5" />
                <span>{isLoading ? 'Saving...' : editingId ? 'Update Entry' : 'Save Entry'}</span>
              </button>
            </div>
          </form>
        </div>

        {entries.length > 0 && (
          <div className="mt-8 bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="bg-gradient-to-r from-orange-600 to-amber-600 px-6 py-4">
              <h2 className="text-xl font-bold text-white">All Entries</h2>
            </div>

            <div className="p-6">
              <div className="grid gap-4">
                {entries.map((entry) => (
                  <div key={entry.id} className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">{entry.partyName}</h3>
                        <p className="text-sm text-gray-600">Bill: {entry.billNumber}</p>
                        <p className="text-xs text-gray-500">{new Date(entry.date).toLocaleString('en-IN')}</p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          entry.paymentStatus === 'paid'
                            ? 'bg-green-100 text-green-700'
                            : entry.paymentStatus === 'partial'
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {entry.paymentStatus.toUpperCase()}
                      </span>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-gray-600">Mobile: {entry.mobile}</p>
                        <p className="text-sm text-gray-600">Address: {entry.address}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm">Total: ₹{entry.totalAmount.toLocaleString('en-IN')}</p>
                        <p className="text-sm text-green-600">Paid: ₹{entry.paidAmount.toLocaleString('en-IN')}</p>
                        <p className="text-sm text-red-600 font-bold">Due: ₹{entry.remainingAmount.toLocaleString('en-IN')}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => handleEdit(entry)}
                        className="flex items-center space-x-1 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 text-sm"
                      >
                        <Edit3 className="w-4 h-4" />
                        <span>Edit</span>
                      </button>
                      {entry.remainingAmount > 0 && (
                        <button
                          onClick={() => handlePayment(entry)}
                          className="flex items-center space-x-1 px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 text-sm"
                        >
                          <CreditCard className="w-4 h-4" />
                          <span>Payment</span>
                        </button>
                      )}
                      <button
                        onClick={() => handlePrint(entry)}
                        className="flex items-center space-x-1 px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 text-sm"
                      >
                        <Printer className="w-4 h-4" />
                        <span>Print Bill</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {showPaymentModal && selectedEntry && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl p-6 max-w-md w-full">
              <h3 className="text-xl font-bold mb-4">Record Payment</h3>
              <div className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600">Party: {selectedEntry.partyName}</p>
                  <p className="text-sm text-gray-600">Remaining Amount: ₹{selectedEntry.remainingAmount.toLocaleString('en-IN')}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Amount *
                  </label>
                  <input
                    type="number"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(Number(e.target.value))}
                    min="0"
                    max={selectedEntry.remainingAmount}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                    placeholder="Enter payment amount"
                  />
                </div>
                <div className="flex space-x-4">
                  <button
                    onClick={() => {
                      setShowPaymentModal(false);
                      setPaymentAmount(0);
                      setSelectedEntry(null);
                    }}
                    className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={processPayment}
                    disabled={paymentAmount <= 0 || paymentAmount > selectedEntry.remainingAmount}
                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                  >
                    Submit Payment
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default KapashiyaKhol;
