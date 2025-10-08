import React from 'react';
import { Building2, MapPin, Phone, Mail, FileText, Users } from 'lucide-react';

const CompanyInfo: React.FC = () => {
  const companyInfo = {
    name: "Deep Cotton Ginning Industries",
    owners: [
      "Deep Bhai (Bhadiya Wala) Rathod (Bhavani)",
      "Vinu Bhai Rathod (Deep Stone)",
      "Vaju Bhai Rathod",
      "Hardik Bhai Rathod",
      "Bhala Bhai Solanki",
      "Saylesh Bhai",
      "Haresh Bhai"
    ],
    location: "Patan Pipardi Road",
    gstNumber: "248M1IL504MK1Z",
    mobile: "9737468847",
    email: "deeprathod9797@gmail.com",
    logo: "https://media-pnq1-1.cdn.whatsapp.net/v/t61.24694-24/555442262_834668845553991_5563160493093539237_n.jpg?ccb=11-4&oh=01_Q5Aa2gHIeN6WavgdOPhToQQdVq2f50zHQGEsIZ-4vF6Hz-Qd6A&oe=68EDFABD&_nc_sid=5e03e0&_nc_cat=111"
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 p-3 sm:p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-4 sm:p-8 mb-4 sm:mb-8 animate-fadeIn">
          {/* Header with Logo */}
          <div className="flex flex-col md:flex-row items-center mb-6 sm:mb-8 space-y-4 md:space-y-0 md:space-x-6">
            <div className="relative">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-r from-green-400 to-green-600 p-1 animate-pulse">
                <img
                  src={companyInfo.logo}
                  alt="Company Logo"
                  className="w-full h-full rounded-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiBmaWxsPSIjMTBCOTgxIiByeD0iNTAiLz4KPHN2ZyB4PSIyNSIgeT0iMjUiIHdpZHRoPSI1MCIgaGVpZ2h0PSI1MCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJ3aGl0ZSI+CjxwYXRoIGQ9Im0xMiAyIDcgNy03IDd2LTRoLTR2LTZoNHoiLz4KPC9zdmc+Cjwvc3ZnPgo=';
                  }}
                />
              </div>
              <div className="absolute -bottom-1 -right-1 w-5 h-5 sm:w-6 sm:h-6 bg-green-500 rounded-full flex items-center justify-center">
                <Building2 className="w-2 h-2 sm:w-3 sm:h-3 text-white" />
              </div>
            </div>
            
            <div className="text-center md:text-left">
              <h1 className="text-xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-2 animate-slideInUp">
                {companyInfo.name}
              </h1>
              <p className="text-sm sm:text-lg text-gray-600 animate-slideInUp" style={{ animationDelay: '0.2s' }}>
                Premium Cotton Processing & Trading
              </p>
            </div>
          </div>

          {/* Contact Information */}
          <div className="grid md:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-3 p-3 sm:p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="w-8 h-8 sm:w-10 sm:h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900 text-sm sm:text-base">Location</p>
                  <p className="text-gray-600 text-sm sm:text-base">{companyInfo.location}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3 p-3 sm:p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Phone className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900 text-sm sm:text-base">Mobile</p>
                  <p className="text-gray-600 text-sm sm:text-base">{companyInfo.mobile}</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center space-x-3 p-3 sm:p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="w-8 h-8 sm:w-10 sm:h-10 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Mail className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900 text-sm sm:text-base">Email</p>
                  <p className="text-gray-600 text-sm sm:text-base break-all">{companyInfo.email}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3 p-3 sm:p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="w-8 h-8 sm:w-10 sm:h-10 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-orange-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900 text-sm sm:text-base">GST Number</p>
                  <p className="text-gray-600 font-mono text-sm sm:text-base">{companyInfo.gstNumber}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Owners Information */}
          <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-4 sm:p-6">
            <div className="flex items-center space-x-2 mb-4">
              <Users className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900">Management Team</h3>
            </div>
            
            <div className="grid sm:grid-cols-2 gap-2 sm:gap-3">
              {companyInfo.owners.map((owner, index) => (
                <div
                  key={index}
                  className="flex items-center space-x-2 sm:space-x-3 p-2 sm:p-3 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow animate-slideInLeft"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0"></div>
                  <span className="text-gray-800 font-medium text-xs sm:text-sm">{owner}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Business Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white rounded-xl p-6 text-center shadow-lg hover:shadow-xl transition-shadow animate-bounce">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2 sm:mb-3">
              <Building2 className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
            </div>
            <h4 className="font-semibold text-gray-900 text-sm sm:text-base">Est. Since</h4>
            <p className="text-xl sm:text-2xl font-bold text-green-600">1995</p>
          </div>

          <div className="bg-white rounded-xl p-6 text-center shadow-lg hover:shadow-xl transition-shadow animate-bounce" style={{ animationDelay: '0.1s' }}>
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2 sm:mb-3">
              <Users className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
            </div>
            <h4 className="font-semibold text-gray-900 text-sm sm:text-base">Team Size</h4>
            <p className="text-xl sm:text-2xl font-bold text-blue-600">50+</p>
          </div>

          <div className="bg-white rounded-xl p-6 text-center shadow-lg hover:shadow-xl transition-shadow animate-bounce" style={{ animationDelay: '0.2s' }}>
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2 sm:mb-3">
              <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600" />
            </div>
            <h4 className="font-semibold text-gray-900 text-sm sm:text-base">Daily Capacity</h4>
            <p className="text-xl sm:text-2xl font-bold text-purple-600">100T</p>
          </div>

          <div className="bg-white rounded-xl p-6 text-center shadow-lg hover:shadow-xl transition-shadow animate-bounce" style={{ animationDelay: '0.3s' }}>
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-2 sm:mb-3">
              <MapPin className="w-5 h-5 sm:w-6 sm:h-6 text-orange-600" />
            </div>
            <h4 className="font-semibold text-gray-900 text-sm sm:text-base">Coverage</h4>
            <p className="text-xl sm:text-2xl font-bold text-orange-600">State</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyInfo;