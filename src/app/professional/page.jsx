import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import EmergencyBanner from "../../components/EmergencyBanner";
import ProtectedRoute from "../../components/auth/ProtectedRoute";
import GoogleMap from "../../components/GoogleMap";
import useGeolocation from "../../hooks/useGeolocation";
import { reverseGeocodeDetails } from "../../utils/geocoding";
import { dbUtils } from "../../utils/database";
import {
  Briefcase,
  Search,
  ArrowRight,
  Users,
  Star,
  MapPin,
  Clock,
  Shield,
  TrendingUp,
  CheckCircle,
  Wrench,
  Home,
  Car,
  Scissors,
  Camera,
  Laptop,
  Heart,
  GraduationCap,
  Utensils
} from "lucide-react";

export default function ProfessionalPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [professionals, setProfessionals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showMap, setShowMap] = useState(false);
  const [locationAddress, setLocationAddress] = useState('');
  const [locationPincode, setLocationPincode] = useState('');
  const [addressLoading, setAddressLoading] = useState(false);
  const navigate = useNavigate();
  
  // Geolocation hook
  const { location, loading: locationLoading, error: locationError, getCurrentLocation } = useGeolocation();

  // Load professionals data - using mock data for now
  useEffect(() => {
    const loadProfessionals = async () => {
      try {
        // Mock professionals data with location coordinates
        const professionalsData = [
          {
            id: 1,
            business_name: "QuickFix Home Services",
            service_category: "home",
            description: "Professional home repair and maintenance services",
            hourly_rate: 45,
            rating: 4.8,
            verified: true,
            lat: 40.7589,
            lng: -73.9851,
            address: "123 Main St, New York, NY"
          },
          {
            id: 2,
            business_name: "AutoCare Experts",
            service_category: "automotive", 
            description: "Complete automotive repair and maintenance",
            hourly_rate: 65,
            rating: 4.9,
            verified: true,
            lat: 40.7505,
            lng: -73.9934,
            address: "456 Broadway, New York, NY"
          },
          {
            id: 3,
            business_name: "Beauty Bliss Salon",
            service_category: "beauty",
            description: "Full-service beauty and wellness treatments",
            hourly_rate: 55,
            rating: 4.7,
            verified: true,
            lat: 40.7614,
            lng: -73.9776,
            address: "789 Park Ave, New York, NY"
          },
          {
            id: 4,
            business_name: "TechSupport Pro",
            service_category: "tech",
            description: "Computer and device repair services",
            hourly_rate: 75,
            rating: 4.6,
            verified: true,
            lat: 40.7549,
            lng: -73.9840,
            address: "321 Tech Blvd, New York, NY"
          },
          {
            id: 5,
            business_name: "Fitness First Training",
            service_category: "health",
            description: "Personal training and fitness coaching",
            hourly_rate: 50,
            rating: 4.8,
            verified: true,
            lat: 40.7580,
            lng: -73.9855,
            address: "654 Fitness St, New York, NY"
          }
        ];
        setProfessionals(professionalsData);
        
        // Update service categories with counts from mock data
        const updatedCategories = serviceCategories.map(category => {
          const categoryProfessionals = professionalsData.filter(p => p.service_category === category.id);
          return {
            ...category,
            count: categoryProfessionals.length
          };
        });
        setServiceCategories(updatedCategories);
      } catch (error) {
        console.error('Error loading professionals:', error);
      } finally {
        setLoading(false);
      }
    };

    loadProfessionals();
  }, []);

  // Fetch address when location changes
  useEffect(() => {
    const fetchAddress = async () => {
      if (location && location.lat && location.lng) {
        setAddressLoading(true);
        try {
          const details = await reverseGeocodeDetails(location.lat, location.lng);
          setLocationAddress(details.address);
          setLocationPincode(details.postalCode || '');
        } catch (error) {
          console.error('Error fetching address:', error);
          setLocationAddress(`${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`);
          setLocationPincode('');
        } finally {
          setAddressLoading(false);
        }
      } else {
        setLocationAddress('');
        setLocationPincode('');
      }
    };

    fetchAddress();
  }, [location]);

  const [serviceCategories, setServiceCategories] = useState([
    { id: 'home', name: 'Home Services', icon: Home, count: 0, color: 'bg-blue-500' },
    { id: 'automotive', name: 'Automotive', icon: Car, count: 0, color: 'bg-green-500' },
    { id: 'beauty', name: 'Beauty & Wellness', icon: Scissors, count: 0, color: 'bg-pink-500' },
    { id: 'photography', name: 'Photography', icon: Camera, count: 0, color: 'bg-purple-500' },
    { id: 'tech', name: 'Tech Support', icon: Laptop, count: 0, color: 'bg-indigo-500' },
    { id: 'health', name: 'Health & Fitness', icon: Heart, count: 0, color: 'bg-red-500' },
    { id: 'education', name: 'Education', icon: GraduationCap, count: 0, color: 'bg-yellow-500' },
    { id: 'food', name: 'Food & Catering', icon: Utensils, count: 0, color: 'bg-orange-500' }
  ]);

  const stats = [
    { label: 'Active Professionals', value: professionals.length.toString(), icon: Users },
    { label: 'Services Completed', value: '15,234', icon: CheckCircle },
    { label: 'Average Rating', value: '4.8', icon: Star },
    { label: 'Response Time', value: '< 2hrs', icon: Clock }
  ];

  const handleServiceChoice = (choice) => {
    if (choice === 'seeker') {
      navigate('/professional/find-service');
    } else {
      navigate('/professional/become-provider');
    }
  };

  return (
    <ProtectedRoute>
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
          onMenuClick={() => setSidebarOpen(true)}
          onCreatePost={() => {}}
          rightActions={null}
        />
        
        {/* Emergency Banner */}
        <EmergencyBanner />

        {/* Content area below header */}
        <div className="flex-1 overflow-y-auto">
        
        <main className="pt-0 pb-4">
          <div className="mx-auto max-w-7xl px-3 sm:px-4 lg:px-8">
            
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3 gap-2 sm:gap-3">
              <div className="flex items-center">
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Professional Services</h1>
                  <p className="text-sm sm:text-base text-gray-600">Discover trusted professionals in your area</p>
                </div>
              </div>
              
              {/* Location and Map Controls */}
              <div className="flex items-center gap-2">
                <button
                  onClick={getCurrentLocation}
                  disabled={locationLoading}
                  className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <MapPin className="h-4 w-4" />
                  {locationLoading ? 'Getting Location...' : 'Find My Location'}
                </button>
                
                <button
                  onClick={() => setShowMap(!showMap)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                    showMap 
                      ? 'bg-green-600 text-white hover:bg-green-700' 
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  <MapPin className="h-4 w-4" />
                  {showMap ? 'Hide Map' : 'Show Map'}
                </button>
                {/* New: Dashboard Button */}
                <button
                  onClick={() => navigate('/professional/dashboard')}
                  className="flex items-center gap-2 px-3 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                >
                  <Briefcase className="h-4 w-4" />
                  Go to Dashboard
                </button>
              </div>
            </div>

            {/* Location Status */}
            {location && (
              <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-2 text-green-800">
                  <MapPin className="h-4 w-4" />
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">
                      {addressLoading ? 'Getting address...' : (locationAddress || 'Location found')}
                    </span>
                    {locationAddress && !addressLoading && (
                      <span className="text-xs text-green-600 mt-1">
                        {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
                      </span>
                    )}
                    {locationPincode && !addressLoading && (
                      <span className="text-xs text-green-700 mt-1">Pincode: {locationPincode}</span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Location Error */}
            {locationError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center gap-2 text-red-800">
                  <MapPin className="h-4 w-4" />
                  <span className="text-sm">{locationError}</span>
                </div>
              </div>
            )}

            {/* Map Section */}
            {showMap && (
              <div className="mb-6">
                <GoogleMap
                  center={location || { lat: 40.7589, lng: -73.9851 }}
                  zoom={13}
                  markers={professionals.map(prof => ({
                    lat: prof.lat,
                    lng: prof.lng,
                    title: prof.business_name,
                    info: `
                      <div class="p-2">
                        <h3 class="font-bold text-lg">${prof.business_name}</h3>
                        <p class="text-gray-600 text-sm">${prof.description}</p>
                        <div class="flex items-center gap-2 mt-2">
                          <span class="text-yellow-500">★</span>
                          <span class="text-sm">${prof.rating}</span>
                          <span class="text-sm text-gray-500">• $${prof.hourly_rate}/hr</span>
                        </div>
                        <p class="text-xs text-gray-500 mt-1">${prof.address}</p>
                      </div>
                    `
                  }))}
                  className="border border-gray-200"
                  style={{ height: '400px', width: '100%' }}
                />
              </div>
            )}



            {/* Main Choice Section */}
            <div className="grid md:grid-cols-2 gap-4 mb-6">
              {/* I Need Service */}
              <div 
                onClick={() => handleServiceChoice('seeker')}
                className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300 cursor-pointer group hover:border-blue-300"
              >
                <div className="text-center">
                  <div className="flex justify-center mb-4">
                    <div className="p-3 bg-blue-100 rounded-full group-hover:bg-blue-200 transition-colors">
                      <Search className="h-8 w-8 text-blue-600" />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">I Need a Service</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Find trusted local professionals for your home, business, or personal needs. 
                    Browse categories, compare ratings, and book services instantly.
                  </p>
                  <div className="flex items-center justify-center text-blue-600 font-semibold group-hover:text-blue-700">
                    Find Professionals
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>

              {/* I Provide Services */}
              <div 
                onClick={() => handleServiceChoice('provider')}
                className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300 cursor-pointer group hover:border-green-300"
              >
                <div className="text-center">
                  <div className="flex justify-center mb-4">
                    <div className="p-3 bg-green-100 rounded-full group-hover:bg-green-200 transition-colors">
                      <Wrench className="h-8 w-8 text-green-600" />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">I Provide Services</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Join our network of verified professionals. Showcase your skills, 
                    build your reputation, and grow your business in the local community.
                  </p>
                  <div className="flex items-center justify-center text-green-600 font-semibold group-hover:text-green-700">
                    Become a Provider
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            </div>

            {/* Stats Section */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {stats.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <div key={index} className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                        <p className="text-sm text-gray-600">{stat.label}</p>
                      </div>
                      <Icon className="h-8 w-8 text-gray-400" />
                    </div>
                  </div>
                );
              })}
            </div>





          </div>
        </main>
        </div>
      </div>
      </div>
    </ProtectedRoute>
  );
}