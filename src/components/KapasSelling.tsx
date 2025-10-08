import React, { useState } from 'react';
import { Plus, Save, Calculator, Users, MapPin, Phone, Weight, DollarSign } from 'lucide-react';
import { KapasSelling } from '../types';
import { generateBillNumber, saveToLocalStorage, getFromLocalStorage, STORAGE_KEYS_EXPORT } from '../utils/storage';

const KapasSellingForm: React.FC = () => {
  const [formData, setFormData] = useState({
    partyName: '',
    address: '',
    mobile: '',
    weightTons: '',
    pricePerTon: ''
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
    const weight = parseFloat(formData.weightTons) || 0;
    const price = parseFloat(formData.pricePerTon) || 0;
    return weight * price;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const newEntry: KapasSelling = {
        id: Date.now().toString(),
        billNumber: generateBillNumber('KS'),
        partyName: formData.partyName,
        address: formData.address,
        mobile: formData.mobile,
        weightTons: parseFloat(formData.weightTons),
        pricePerTon: parseFloat(formData.pricePerTon),
        totalAmount: calculateTotalAmount(),
        date: new Date().toISOString(),
        paymentStatus: 'pending'
      };

      const existingData = getFromLocalStorage<KapasSelling>(STORAGE_KEYS_EXPORT.KAPAS_SELLING);
      const updatedData = [...existingData, newEntry];
      saveToLocalStorage(STORAGE_KEYS_EXPORT.KAPAS_SELLING, updatedData);

      // Reset form
      setFormData({
        partyName: '',
        address: '',
        mobile: '',
        weightTons: '',
        pricePerTon: ''
      });

      alert('Cotton selling entry saved successfully!');
    } catch (error) {
      alert('Error saving data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const totalAmount = calculateTotalAmount();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden animate-fadeIn">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <Plus className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Kapas Selling</h1>
                <p className="text-blue-100">Cotton Selling Entry</p>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-8">
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              {/* Party Details Section */}
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                  <Users className="w-5 h-5 text-blue-600" />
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
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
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
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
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
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="Enter 10-digit mobile number"
                    />
                  </div>
                </div>
              </div>

              {/* Selling Details Section */}
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                  <Calculator className="w-5 h-5 text-blue-600" />
                  <span>Selling Details</span>
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Weight className="w-4 h-4 inline mr-1" />
                      Weight (in Tons) *
                    </label>
                    <input
                      type="number"
                      name="weightTons"
                      value={formData.weightTons}
                      onChange={handleInputChange}
                      required
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="Enter weight in tons"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <DollarSign className="w-4 h-4 inline mr-1" />
                      Price per Ton (₹) *
                    </label>
                    <input
                      type="number"
                      name="pricePerTon"
                      value={formData.pricePerTon}
                      onChange={handleInputChange}
                      required
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="Enter price per ton"
                    />
                  </div>

                  {/* Total Amount Display */}
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-200">
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-semibold text-gray-900">Total Amount:</span>
                      <span className="text-2xl font-bold text-blue-600">
                        ₹{totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                    {formData.weightTons && formData.pricePerTon && (
                      <div className="text-sm text-gray-600 mt-1">
                        {formData.weightTons} tons × ₹{formData.pricePerTon} per ton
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
                className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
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

export default KapasSellingForm;