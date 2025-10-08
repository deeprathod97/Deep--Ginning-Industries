import React, { useState } from 'react';
import { Plus, Save, Calculator, User, MapPin, Phone, Package, DollarSign, Minus } from 'lucide-react';
import { Kapashiya } from '../types';
import { generateBillNumber, saveToLocalStorage, getFromLocalStorage, STORAGE_KEYS_EXPORT } from '../utils/storage';

const KapashiyaForm: React.FC = () => {
  const [formData, setFormData] = useState({
    customerName: '',
    address: '',
    mobile: ''
  });

  const [packages, setPackages] = useState([
    { size: '1kg', quantity: 0, price: 35 },
    { size: '5kg', quantity: 0, price: 175 },
    { size: '10kg', quantity: 0, price: 350 },
    { size: '15kg', quantity: 0, price: 525 },
    { size: '20kg', quantity: 0, price: 700 },
    { size: '25kg', quantity: 0, price: 875 },
    { size: '30kg', quantity: 0, price: 1050 },
    { size: '35kg', quantity: 0, price: 1225 },
    { size: '40kg', quantity: 0, price: 1400 }
  ]);

  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleQuantityChange = (index: number, quantity: number) => {
    const newPackages = [...packages];
    newPackages[index].quantity = Math.max(0, quantity);
    setPackages(newPackages);
  };

  const calculateTotalAmount = (): number => {
    return packages.reduce((total, pkg) => total + (pkg.quantity * pkg.price), 0);
  };

  const getSelectedPackages = () => {
    return packages.filter(pkg => pkg.quantity > 0).map(pkg => ({
      size: pkg.size,
      quantity: pkg.quantity,
      price: pkg.price,
      total: pkg.quantity * pkg.price
    }));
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
      const newEntry: Kapashiya = {
        id: Date.now().toString(),
        billNumber: generateBillNumber('KP'),
        customerName: formData.customerName,
        address: formData.address,
        mobile: formData.mobile,
        packages: selectedPackages,
        totalAmount: calculateTotalAmount(),
        date: new Date().toISOString(),
        paymentStatus: 'pending'
      };

      const existingData = getFromLocalStorage<Kapashiya>(STORAGE_KEYS_EXPORT.KAPASHIYA);
      const updatedData = [...existingData, newEntry];
      saveToLocalStorage(STORAGE_KEYS_EXPORT.KAPASHIYA, updatedData);

      // Reset form
      setFormData({
        customerName: '',
        address: '',
        mobile: ''
      });
      setPackages(packages.map(pkg => ({ ...pkg, quantity: 0 })));

      alert('Kapashiya bill saved successfully!');
    } catch (error) {
      alert('Error saving data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const totalAmount = calculateTotalAmount();
  const selectedPackages = getSelectedPackages();

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden animate-fadeIn">
          {/* Header */}
          <div className="bg-gradient-to-r from-amber-600 to-orange-600 px-8 py-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <Package className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Kapashiya (Cotton Seed)</h1>
                <p className="text-amber-100">Cotton Seed Package Sales</p>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-8">
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Customer Details Section */}
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                  <User className="w-5 h-5 text-amber-600" />
                  <span>Customer Details</span>
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Customer Name *
                    </label>
                    <input
                      type="text"
                      name="customerName"
                      value={formData.customerName}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
                      placeholder="Enter customer name"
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
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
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
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
                      placeholder="Enter 10-digit mobile number"
                    />
                  </div>
                </div>

                {/* Bill Summary */}
                {selectedPackages.length > 0 && (
                  <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg p-6 border border-amber-200">
                    <h4 className="font-semibold text-gray-900 mb-4">Bill Summary</h4>
                    <div className="space-y-2">
                      {selectedPackages.map((pkg, index) => (
                        <div key={index} className="flex justify-between text-sm">
                          <span>{pkg.size} × {pkg.quantity}</span>
                          <span className="font-medium">₹{pkg.total.toLocaleString('en-IN')}</span>
                        </div>
                      ))}
                      <div className="border-t border-amber-300 pt-2 mt-2">
                        <div className="flex justify-between font-bold text-lg">
                          <span>Total Amount:</span>
                          <span className="text-amber-600">₹{totalAmount.toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Package Selection Section */}
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                  <Package className="w-5 h-5 text-amber-600" />
                  <span>Package Selection</span>
                </h3>

                <div className="grid gap-4">
                  {packages.map((pkg, index) => (
                    <div key={pkg.size} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                              <Package className="w-6 h-6 text-amber-600" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-gray-900">{pkg.size} Package</h4>
                              <p className="text-sm text-gray-600">₹{pkg.price.toLocaleString('en-IN')} per package</p>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-3">
                          <button
                            type="button"
                            onClick={() => handleQuantityChange(index, pkg.quantity - 1)}
                            className="w-8 h-8 bg-red-100 text-red-600 rounded-full flex items-center justify-center hover:bg-red-200 transition-colors"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          
                          <div className="w-16 text-center">
                            <input
                              type="number"
                              value={pkg.quantity}
                              onChange={(e) => handleQuantityChange(index, parseInt(e.target.value) || 0)}
                              min="0"
                              className="w-full text-center border border-gray-300 rounded px-2 py-1"
                            />
                          </div>
                          
                          <button
                            type="button"
                            onClick={() => handleQuantityChange(index, pkg.quantity + 1)}
                            className="w-8 h-8 bg-green-100 text-green-600 rounded-full flex items-center justify-center hover:bg-green-200 transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      
                      {pkg.quantity > 0 && (
                        <div className="mt-3 pt-3 border-t border-gray-300">
                          <div className="flex justify-between text-sm font-medium">
                            <span>Subtotal:</span>
                            <span className="text-amber-600">₹{(pkg.quantity * pkg.price).toLocaleString('en-IN')}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-4 pt-8 border-t border-gray-200 mt-8">
              <button
                type="submit"
                disabled={isLoading || selectedPackages.length === 0}
                className="flex items-center space-x-2 bg-gradient-to-r from-amber-600 to-orange-600 text-white px-8 py-3 rounded-lg hover:from-amber-700 hover:to-orange-700 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="w-5 h-5" />
                <span>{isLoading ? 'Saving...' : 'Save Bill'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default KapashiyaForm;