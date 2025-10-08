import React, { useState } from 'react';
import { Plus, Save, Calculator, User, MapPin, Phone, Weight, DollarSign } from 'lucide-react';
import { KapasKharidi } from '../types';
import { generateBillNumber, saveToLocalStorage, getFromLocalStorage, STORAGE_KEYS_EXPORT } from '../utils/storage';

const KapasKharidiForms: React.FC = () => {
  const [formData, setFormData] = useState({
    farmerName: '',
    address: '',
    mobile: '',
    weight: '',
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
    const weight = parseFloat(formData.weight) || 0;
    const price = parseFloat(formData.pricePerMaund) || 0;
    return weight * price;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const newEntry: KapasKharidi = {
        id: Date.now().toString(),
        billNumber: generateBillNumber('KK'),
        farmerName: formData.farmerName,
        address: formData.address,
        mobile: formData.mobile,
        weight: parseFloat(formData.weight),
        pricePerMaund: parseFloat(formData.pricePerMaund),
        totalAmount: calculateTotalAmount(),
        date: new Date().toISOString(),
        paymentStatus: 'pending'
      };

      const existingData = getFromLocalStorage<KapasKharidi>(STORAGE_KEYS_EXPORT.KAPAS_KHARIDI);
      const updatedData = [...existingData, newEntry];
      saveToLocalStorage(STORAGE_KEYS_EXPORT.KAPAS_KHARIDI, updatedData);

      // Reset form
      setFormData({
        farmerName: '',
        address: '',
        mobile: '',
        weight: '',
        pricePerMaund: ''
      });

      alert('Kapas purchase entry saved successfully!');
    } catch (error) {
      alert('Error saving data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const totalAmount = calculateTotalAmount();

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden animate-fadeIn">
          {/* Header */}
          <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-8 py-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <Plus className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Kapas Kharidi</h1>
                <p className="text-green-100">Cotton Purchase Entry</p>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-8">
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              {/* Farmer Details Section */}
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                  <User className="w-5 h-5 text-green-600" />
                  <span>Farmer Details</span>
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Farmer Name *
                    </label>
                    <input
                      type="text"
                      name="farmerName"
                      value={formData.farmerName}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                      placeholder="Enter farmer name"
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
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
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
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                      placeholder="Enter 10-digit mobile number"
                    />
                  </div>
                </div>
              </div>

              {/* Purchase Details Section */}
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                  <Calculator className="w-5 h-5 text-green-600" />
                  <span>Purchase Details</span>
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Weight className="w-4 h-4 inline mr-1" />
                      Weight (in Maunds) *
                    </label>
                    <input
                      type="number"
                      name="weight"
                      value={formData.weight}
                      onChange={handleInputChange}
                      required
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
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
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                      placeholder="Enter price per maund"
                    />
                  </div>

                  {/* Total Amount Display */}
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4 border border-green-200">
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-semibold text-gray-900">Total Amount:</span>
                      <span className="text-2xl font-bold text-green-600">
                        ₹{totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                    {formData.weight && formData.pricePerMaund && (
                      <div className="text-sm text-gray-600 mt-1">
                        {formData.weight} maunds × ₹{formData.pricePerMaund} per maund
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
                className="flex items-center space-x-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-8 py-3 rounded-lg hover:from-green-700 hover:to-emerald-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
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

export default KapasKharidiForms;