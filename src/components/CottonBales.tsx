import React, { useState } from 'react';
import { Plus, Save, Calculator, Users, MapPin, Phone, Package, DollarSign } from 'lucide-react';
import { CottonBales } from '../types';
import { generateBillNumber, saveToLocalStorage, getFromLocalStorage, STORAGE_KEYS_EXPORT } from '../utils/storage';

const CottonBalesForm: React.FC = () => {
  const [formData, setFormData] = useState({
    partyName: '',
    address: '',
    mobile: '',
    quantity: '',
    pricePerBale: ''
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
    const quantity = parseFloat(formData.quantity) || 0;
    const price = parseFloat(formData.pricePerBale) || 0;
    return quantity * price;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const newEntry: CottonBales = {
        id: Date.now().toString(),
        billNumber: generateBillNumber('CB'),
        partyName: formData.partyName,
        address: formData.address,
        mobile: formData.mobile,
        quantity: parseFloat(formData.quantity),
        pricePerBale: parseFloat(formData.pricePerBale),
        totalAmount: calculateTotalAmount(),
        date: new Date().toISOString(),
        paymentStatus: 'pending'
      };

      const existingData = getFromLocalStorage<CottonBales>(STORAGE_KEYS_EXPORT.COTTON_BALES);
      const updatedData = [...existingData, newEntry];
      saveToLocalStorage(STORAGE_KEYS_EXPORT.COTTON_BALES, updatedData);

      // Reset form
      setFormData({
        partyName: '',
        address: '',
        mobile: '',
        quantity: '',
        pricePerBale: ''
      });

      alert('Cotton bales entry saved successfully!');
    } catch (error) {
      alert('Error saving data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const totalAmount = calculateTotalAmount();

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden animate-fadeIn">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 px-8 py-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <Package className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Cotton Bales</h1>
                <p className="text-purple-100">Cotton Bales Entry</p>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-8">
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              {/* Party Details Section */}
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                  <Users className="w-5 h-5 text-purple-600" />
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
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      placeholder="Enter party name"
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
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      placeholder="Enter full address"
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
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      placeholder="Enter 10-digit mobile number"
                    />
                  </div>
                </div>
              </div>

              {/* Bales Details Section */}
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                  <Calculator className="w-5 h-5 text-purple-600" />
                  <span>Bales Details</span>
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Package className="w-4 h-4 inline mr-1" />
                      Quantity (Number of Bales) *
                    </label>
                    <input
                      type="number"
                      name="quantity"
                      value={formData.quantity}
                      onChange={handleInputChange}
                      required
                      min="0"
                      step="1"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      placeholder="Enter number of bales"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <DollarSign className="w-4 h-4 inline mr-1" />
                      Price per Bale (₹) *
                    </label>
                    <input
                      type="number"
                      name="pricePerBale"
                      value={formData.pricePerBale}
                      onChange={handleInputChange}
                      required
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      placeholder="Enter price per bale"
                    />
                  </div>

                  {/* Total Amount Display */}
                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-4 border border-purple-200">
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-semibold text-gray-900">Total Amount:</span>
                      <span className="text-2xl font-bold text-purple-600">
                        ₹{totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                    {formData.quantity && formData.pricePerBale && (
                      <div className="text-sm text-gray-600 mt-1">
                        {formData.quantity} bales × ₹{formData.pricePerBale} per bale
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
              <button
                type="submit"
                disabled={isLoading}
                className="flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-3 rounded-lg hover:from-purple-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="w-5 h-5" />
                <span>{isLoading ? 'Saving...' : 'Save Entry'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CottonBalesForm;