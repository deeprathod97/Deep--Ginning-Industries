import React, { useState } from 'react';
import { Plus, Save, Calculator, Users, MapPin, Phone, Weight, DollarSign, FileText } from 'lucide-react';
import { DealerTransaction } from '../types';
import { generateBillNumber, saveToLocalStorage, getFromLocalStorage, STORAGE_KEYS_EXPORT } from '../utils/storage';

const DealerTransactionForm: React.FC = () => {
  const [formData, setFormData] = useState({
    dealerName: '',
    dealerMobile: '',
    dealerAddress: '',
    slipNumber: '',
    kapasWeight: '',
    pricePerMaund: ''
  });

  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const calculateTotalAmount = (): number => {
    const weight = parseFloat(formData.kapasWeight) || 0;
    const price = parseFloat(formData.pricePerMaund) || 0;
    return weight * price;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const newEntry: DealerTransaction = {
        id: Date.now().toString(),
        dealerName: formData.dealerName,
        dealerMobile: formData.dealerMobile,
        dealerAddress: formData.dealerAddress,
        slipNumber: formData.slipNumber,
        billNumber: generateBillNumber('DT'),
        kapasWeight: parseFloat(formData.kapasWeight),
        pricePerMaund: parseFloat(formData.pricePerMaund),
        totalAmount: calculateTotalAmount(),
        date: new Date().toISOString(),
        paymentStatus: 'pending'
      };

      const existingData = getFromLocalStorage<DealerTransaction>(STORAGE_KEYS_EXPORT.DEALER_TRANSACTIONS);
      const updatedData = [...existingData, newEntry];
      saveToLocalStorage(STORAGE_KEYS_EXPORT.DEALER_TRANSACTIONS, updatedData);

      // Reset form
      setFormData({
        dealerName: '',
        dealerMobile: '',
        dealerAddress: '',
        slipNumber: '',
        kapasWeight: '',
        pricePerMaund: ''
      });

      alert('Dealer transaction saved successfully!');
    } catch (error) {
      alert('Error saving data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const totalAmount = calculateTotalAmount();

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden animate-fadeIn">
          {/* Header */}
          <div className="bg-gradient-to-r from-orange-600 to-amber-600 px-8 py-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Dealer Transaction</h1>
                <p className="text-orange-100">Dealer Kapas Purchase Entry</p>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-8">
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              {/* Dealer Details Section */}
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                  <Users className="w-5 h-5 text-orange-600" />
                  <span>Dealer Details</span>
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Dealer Name *
                    </label>
                    <input
                      type="text"
                      name="dealerName"
                      value={formData.dealerName}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                      placeholder="Enter dealer name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Phone className="w-4 h-4 inline mr-1" />
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      name="dealerMobile"
                      value={formData.dealerMobile}
                      onChange={handleInputChange}
                      required
                      pattern="[0-9]{10}"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                      placeholder="Enter 10-digit mobile number"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <MapPin className="w-4 h-4 inline mr-1" />
                      Address *
                    </label>
                    <textarea
                      name="dealerAddress"
                      value={formData.dealerAddress}
                      onChange={handleInputChange}
                      required
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                      placeholder="Enter full address"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <FileText className="w-4 h-4 inline mr-1" />
                      Slip Number *
                    </label>
                    <input
                      type="text"
                      name="slipNumber"
                      value={formData.slipNumber}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                      placeholder="Enter slip number"
                    />
                  </div>
                </div>
              </div>

              {/* Transaction Details Section */}
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                  <Calculator className="w-5 h-5 text-orange-600" />
                  <span>Transaction Details</span>
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Weight className="w-4 h-4 inline mr-1" />
                      Kapas Weight (in Maunds) *
                    </label>
                    <input
                      type="number"
                      name="kapasWeight"
                      value={formData.kapasWeight}
                      onChange={handleInputChange}
                      required
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                      placeholder="Enter weight in maunds"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <DollarSign className="w-4 h-4 inline mr-1" />
                      Price per Maund (₹) *
                    </label>
                    <input
                      type="number"
                      name="pricePerMaund"
                      value={formData.pricePerMaund}
                      onChange={handleInputChange}
                      required
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                      placeholder="Enter price per maund"
                    />
                  </div>

                  {/* Total Amount Display */}
                  <div className="bg-gradient-to-r from-orange-50 to-amber-50 rounded-lg p-4 border border-orange-200">
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-semibold text-gray-900">Total Amount:</span>
                      <span className="text-2xl font-bold text-orange-600">
                        ₹{totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                    {formData.kapasWeight && formData.pricePerMaund && (
                      <div className="text-sm text-gray-600 mt-1">
                        {formData.kapasWeight} maunds × ₹{formData.pricePerMaund} per maund
                      </div>
                    )}
                  </div>

                  {/* Slip Preview */}
                  <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg p-4 border border-gray-200">
                    <h4 className="font-semibold text-gray-900 mb-2">Slip Preview:</h4>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p><strong>Slip No:</strong> {formData.slipNumber || 'Not entered'}</p>
                      <p><strong>Dealer:</strong> {formData.dealerName || 'Not entered'}</p>
                      <p><strong>Weight:</strong> {formData.kapasWeight || '0'} maunds</p>
                      <p><strong>Rate:</strong> ₹{formData.pricePerMaund || '0'} per maund</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
              <button
                type="submit"
                disabled={isLoading}
                className="flex items-center space-x-2 bg-gradient-to-r from-orange-600 to-amber-600 text-white px-8 py-3 rounded-lg hover:from-orange-700 hover:to-amber-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="w-5 h-5" />
                <span>{isLoading ? 'Saving...' : 'Save Transaction'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default DealerTransactionForm;