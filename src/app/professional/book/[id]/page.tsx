'use client';

import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router";
import Sidebar from "../../../../components/Sidebar";
import Header from "../../../../components/Header";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Star,
  DollarSign,
  User,
  Phone,
  Mail,
  MessageCircle,
  Shield,
  CheckCircle,
  CreditCard,
  AlertCircle
} from "lucide-react";

export default function BookServicePage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [serviceDetails, setServiceDetails] = useState('');
  const [contactInfo, setContactInfo] = useState({
    name: '',
    phone: '',
    email: '',
    address: ''
  });
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { id } = useParams();

  // Sample professional data (matches find-service page data)
  const sampleProfessionals = [
    {
      id: 1,
      name: "Rajesh Kumar",
      business: "Kumar Plumbing Services",
      category: "home",
      services: ["Plumbing", "Pipe Repair", "Installation"],
      rating: 4.8,
      reviewCount: 127,
      hourlyRate: 45,
      location: "2.3 km away",
      avatar: "/api/placeholder/60/60",
      verified: true,
      responseTime: "< 1 hour",
      availability: "Available today",
      description: "Professional plumbing services with 10+ years of experience. Specializing in residential and commercial plumbing solutions."
    },
    {
      id: 2,
      name: "Priya Sharma",
      business: "Spark Electrical Solutions",
      category: "home",
      services: ["Electrical", "Wiring", "Lighting"],
      rating: 4.9,
      reviewCount: 89,
      hourlyRate: 55,
      location: "1.8 km away",
      avatar: "/api/placeholder/60/60",
      verified: true,
      responseTime: "< 30 min",
      availability: "Available now",
      description: "Expert electrical services for homes and businesses. Licensed electrician with safety-first approach."
    },
    {
      id: 3,
      name: "Mike Johnson",
      business: "AutoCare Pro",
      category: "automotive",
      services: ["Car Repair", "Maintenance", "Diagnostics"],
      rating: 4.7,
      reviewCount: 156,
      hourlyRate: 65,
      location: "3.1 km away",
      avatar: "/api/placeholder/60/60",
      verified: true,
      responseTime: "< 2 hours",
      availability: "Available tomorrow",
      description: "Comprehensive automotive services with modern diagnostic equipment. ASE certified technician."
    }
  ];

  const professional = sampleProfessionals.find(p => p.id === parseInt(id as string)) || sampleProfessionals[0];

  const availableTimeSlots = [
    "09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM", "04:00 PM"
  ];

  const handleBooking = async () => {
    if (!selectedDate || !selectedTime || !contactInfo.name || !contactInfo.phone) {
      alert('Please fill in all required fields');
      return;
    }

    setIsLoading(true);
    
    // Simulate booking API call
    setTimeout(() => {
      setIsLoading(false);
      navigate('/professional/success');
    }, 2000);
  };

  const generateDateOptions = (): Array<{value: string, label: string}> => {
    const dates: Array<{value: string, label: string}> = [];
    const today = new Date();
    for (let i = 0; i < 14; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push({
        value: date.toISOString().split('T')[0],
        label: date.toLocaleDateString('en-US', { 
          weekday: 'short', 
          month: 'short', 
          day: 'numeric' 
        })
      });
    }
    return dates;
  };

  return (
    <div className="flex h-screen bg-background">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
        fixed lg:static inset-y-0 left-0 z-50 lg:z-auto
        transform ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0 transition-transform duration-300 ease-in-out
      `}
      >
        <Sidebar onClose={() => setSidebarOpen(false)} />
      </div>

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <Header 
          onMenuClick={() => setSidebarOpen(!sidebarOpen)}
          onCreatePost={() => {}}
          rightActions={null}
          currentPincode="560001"
          onPincodeChange={() => {}}
        />
        
        {/* Content area below header */}
        <div className="flex-1 overflow-y-auto bg-gray-50">
          <main className="py-6">
            <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
              
              {/* Header */}
              <div className="flex items-center mb-6">
                <button
                  onClick={() => navigate('/professional/find-service')}
                  className="mr-4 p-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <ArrowLeft className="h-5 w-5 text-gray-600" />
                </button>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Book Service</h1>
                  <p className="text-gray-600">Schedule your appointment with {professional.name}</p>
                </div>
              </div>

              <div className="grid lg:grid-cols-3 gap-6">
                {/* Professional Info */}
                <div className="lg:col-span-1">
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sticky top-6">
                    <div className="flex items-center mb-4">
                      <img
                        src={professional.avatar}
                        alt={professional.name}
                        className="w-16 h-16 rounded-full object-cover mr-4"
                      />
                      <div>
                        <h3 className="font-semibold text-gray-900 flex items-center">
                          {professional.name}
                          {professional.verified && (
                            <Shield className="h-4 w-4 text-blue-500 ml-1" />
                          )}
                        </h3>
                        <p className="text-sm text-gray-600">{professional.business}</p>
                        <div className="flex items-center text-yellow-400 mt-1">
                          <Star className="h-4 w-4 fill-current" />
                          <span className="text-sm font-medium text-gray-900 ml-1">
                            {professional.rating}
                          </span>
                          <span className="text-xs text-gray-500 ml-1">
                            ({professional.reviewCount} reviews)
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3 mb-6">
                      <div className="flex items-center text-sm text-gray-600">
                        <DollarSign className="h-4 w-4 mr-2" />
                        ${professional.hourlyRate}/hour
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <MapPin className="h-4 w-4 mr-2" />
                        {professional.location}
                      </div>
                      <div className="flex items-center text-sm text-green-600">
                        <Clock className="h-4 w-4 mr-2" />
                        {professional.availability}
                      </div>
                    </div>

                    <div className="mb-6">
                      <h4 className="font-medium text-gray-900 mb-2">Services</h4>
                      <div className="flex flex-wrap gap-2">
                        {professional.services.map((service, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full"
                          >
                            {service}
                          </span>
                        ))}
                      </div>
                    </div>

                    <p className="text-sm text-gray-600">{professional.description}</p>
                  </div>
                </div>

                {/* Booking Form */}
                <div className="lg:col-span-2">
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-6">Schedule Your Service</h2>
                    
                    <div className="space-y-6">
                      {/* Date Selection */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <Calendar className="h-4 w-4 inline mr-1" />
                          Select Date
                        </label>
                        <select
                          value={selectedDate}
                          onChange={(e) => setSelectedDate(e.target.value)}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option value="">Choose a date</option>
                          {generateDateOptions().map((date) => (
                            <option key={date.value} value={date.value}>
                              {date.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Time Selection */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <Clock className="h-4 w-4 inline mr-1" />
                          Select Time
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          {availableTimeSlots.map((time) => (
                            <button
                              key={time}
                              onClick={() => setSelectedTime(time)}
                              className={`p-2 text-sm border rounded-lg transition-colors ${
                                selectedTime === time
                                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                                  : 'border-gray-300 hover:border-gray-400'
                              }`}
                            >
                              {time}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Service Details */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Service Details
                        </label>
                        <textarea
                          value={serviceDetails}
                          onChange={(e) => setServiceDetails(e.target.value)}
                          placeholder="Describe what you need help with..."
                          rows={4}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>

                      {/* Contact Information */}
                      <div>
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Contact Information</h3>
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Full Name *
                            </label>
                            <input
                              type="text"
                              value={contactInfo.name}
                              onChange={(e) => setContactInfo({...contactInfo, name: e.target.value})}
                              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="Your full name"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Phone Number *
                            </label>
                            <input
                              type="tel"
                              value={contactInfo.phone}
                              onChange={(e) => setContactInfo({...contactInfo, phone: e.target.value})}
                              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="Your phone number"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Email
                            </label>
                            <input
                              type="email"
                              value={contactInfo.email}
                              onChange={(e) => setContactInfo({...contactInfo, email: e.target.value})}
                              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="Your email address"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Service Address
                            </label>
                            <input
                              type="text"
                              value={contactInfo.address}
                              onChange={(e) => setContactInfo({...contactInfo, address: e.target.value})}
                              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="Where should the service be performed?"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Payment Method */}
                      <div>
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Payment Method</h3>
                        <div className="space-y-3">
                          <label className="flex items-center">
                            <input
                              type="radio"
                              value="card"
                              checked={paymentMethod === 'card'}
                              onChange={(e) => setPaymentMethod(e.target.value)}
                              className="mr-3"
                            />
                            <CreditCard className="h-5 w-5 mr-2" />
                            Credit/Debit Card
                          </label>
                          <label className="flex items-center">
                            <input
                              type="radio"
                              value="cash"
                              checked={paymentMethod === 'cash'}
                              onChange={(e) => setPaymentMethod(e.target.value)}
                              className="mr-3"
                            />
                            <DollarSign className="h-5 w-5 mr-2" />
                            Cash Payment
                          </label>
                        </div>
                      </div>

                      {/* Booking Summary */}
                      {selectedDate && selectedTime && (
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <h4 className="font-medium text-gray-900 mb-2">Booking Summary</h4>
                          <div className="space-y-1 text-sm text-gray-600">
                            <p>Professional: {professional.name}</p>
                            <p>Date: {new Date(selectedDate).toLocaleDateString('en-US', { 
                              weekday: 'long', 
                              year: 'numeric', 
                              month: 'long', 
                              day: 'numeric' 
                            })}</p>
                            <p>Time: {selectedTime}</p>
                            <p>Rate: ${professional.hourlyRate}/hour</p>
                          </div>
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="flex space-x-4 pt-4">
                        <button
                          onClick={handleBooking}
                          disabled={isLoading || !selectedDate || !selectedTime || !contactInfo.name || !contactInfo.phone}
                          className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium flex items-center justify-center"
                        >
                          {isLoading ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                              Processing...
                            </>
                          ) : (
                            <>
                              <CheckCircle className="h-5 w-5 mr-2" />
                              Confirm Booking
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => navigate('/professional/find-service')}
                          className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>

                      {/* Info Note */}
                      <div className="flex items-start p-4 bg-blue-50 rounded-lg">
                        <AlertCircle className="h-5 w-5 text-blue-500 mr-3 mt-0.5 flex-shrink-0" />
                        <div className="text-sm text-blue-700">
                          <p className="font-medium mb-1">Booking Information</p>
                          <p>Your booking request will be sent to {professional.name}. They will contact you within {professional.responseTime} to confirm the appointment and discuss any additional details.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}