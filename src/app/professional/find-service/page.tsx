'use client';

import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import Sidebar from "../../../components/Sidebar";
import Header from "../../../components/Header";
import ServiceRequestModal, { type ServiceRequestData } from "../../../components/ServiceRequestModal";
import { dbUtils } from "../../../utils/database";

interface Professional {
  id: number;
  name: string;
  business: string;
  category: string;
  services: string[];
  rating: number;
  reviewCount: number;
  hourlyRate: number;
  location: string;
  avatar: string;
  verified: boolean;
  responseTime: string;
  availability: string;
  description: string;
}
import {
  ArrowLeft,
  Search,
  MapPin,
  Star,
  Clock,
  DollarSign,
  Filter,
  Grid,
  List,
  Phone,
  MessageCircle,
  Shield,
  Award,
  ChevronDown,
  Home,
  Car,
  Scissors,
  Camera,
  Laptop,
  Heart,
  GraduationCap,
  Utensils,
  Wrench,
  Zap,
  Paintbrush,
  Truck
} from "lucide-react";

export default function FindServicePage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    priceRange: [0, 1000],
    rating: 0,
    availability: 'any',
    distance: 25
  });
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [selectedProfessional, setSelectedProfessional] = useState<Professional | null>(null);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const navigate = useNavigate();

  const serviceCategories = [
    { id: 'home', name: 'Home Services', icon: Home, services: ['Plumbing', 'Electrical', 'Cleaning', 'Repairs'] },
    { id: 'automotive', name: 'Automotive', icon: Car, services: ['Car Repair', 'Detailing', 'Towing', 'Maintenance'] },
    { id: 'beauty', name: 'Beauty & Wellness', icon: Scissors, services: ['Hair Styling', 'Massage', 'Nails', 'Spa'] },
    { id: 'photography', name: 'Photography', icon: Camera, services: ['Wedding', 'Portrait', 'Event', 'Commercial'] },
    { id: 'tech', name: 'Tech Support', icon: Laptop, services: ['Computer Repair', 'Setup', 'Training', 'Recovery'] },
    { id: 'health', name: 'Health & Fitness', icon: Heart, services: ['Personal Training', 'Nutrition', 'Therapy', 'Yoga'] },
    { id: 'education', name: 'Education', icon: GraduationCap, services: ['Tutoring', 'Music Lessons', 'Language', 'Skills'] },
    { id: 'food', name: 'Food & Catering', icon: Utensils, services: ['Catering', 'Personal Chef', 'Baking', 'Meal Prep'] }
  ];

  // Load professionals via API for normalized data
  useEffect(() => {
    const loadProfessionals = async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/providers?is_available=true');
        const data = await res.json().catch(() => ({ providers: [] }));
        const allProviders = Array.isArray(data.providers) ? data.providers : [];

        // Transform API format to match UI expectations with robust fallbacks
        const transformedProfessionals: Professional[] = allProviders.map((p: any) => {
          // Parse skills if provided as JSON string
          let parsedSkills: string[] = [];
          if (Array.isArray(p.skills)) {
            parsedSkills = p.skills;
          } else if (typeof p.skills === 'string') {
            try {
              const tmp = JSON.parse(p.skills);
              if (Array.isArray(tmp)) parsedSkills = tmp;
            } catch {}
          }

          const services = parsedSkills.length
            ? parsedSkills
            : (Array.isArray(p.services) ? p.services : (p.service_type ? [p.service_type] : []));

          return ({
            id: p.id,
            // Prefer business_name; if missing, fall back to service_type; never show "Service Provider"
            name: p.business_name || p.service_type || '',
            business: p.business_name || p.bio || p.service_type || '',
            category: p.service_type || p.category || '',
            services,
            rating: p.rating || 0,
            reviewCount: p.reviews_count ?? p.review_count ?? 0,
            hourlyRate: p.hourly_rate || 0,
            location: p.location || p.address || 'Location not specified',
            avatar: p.avatar_url || "/api/placeholder/60/60",
            verified: p.verified ?? false,
            responseTime: "< 1 hour",
            availability: p.is_available ? 'Available now' : (p.availability || 'Contact for availability'),
            description: p.description || ''
          });
        });

        setProfessionals(transformedProfessionals);
      } catch (error) {
        console.error('Error loading professionals:', error);
        setProfessionals([]);
      } finally {
        setLoading(false);
      }
    };

    loadProfessionals();
  }, []);

  const handleServiceRequest = async (professionalId: number) => {
    const professional = professionals.find(p => p.id === professionalId);
    if (professional) {
      setSelectedProfessional(professional);
      setShowServiceModal(true);
    }
  };

  // Helper to convert budget_range to a numeric estimated cost
  const estimateFromBudget = (range: string): number | null => {
    switch (range) {
      case 'under-100':
        return 75;
      case '100-300':
        return 200;
      case '300-500':
        return 400;
      case '500-1000':
        return 800;
      case 'over-1000':
        return 1200;
      default:
        return null;
    }
  };

  const handleServiceRequestSubmit = async (requestData: ServiceRequestData) => {
    if (!selectedProfessional) return;

    try {
      setSubmitStatus('idle');
      
      const estimated_cost = estimateFromBudget(requestData.budget_range);
      const priority = requestData.urgency === 'high' ? 'urgent' : (requestData.urgency === 'low' ? 'low' : 'normal');
      
      // Submit the enhanced service request to the n8n automation API
      const response = await fetch(`/api/requests/${selectedProfessional.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: 1,
          customer_name: requestData.customer_name,
          customer_phone: requestData.customer_phone,
          customer_email: requestData.customer_email,
          service_type: requestData.service_type,
          location: requestData.location,
          address: requestData.address,
          description: requestData.description,
          priority,
          estimated_cost,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setSubmitStatus('success');
        setShowServiceModal(false);
        
        alert(`Service request submitted successfully! Request ID: ${result.request.id}. The professional will be contacted automatically.`);
      } else {
        setSubmitStatus('error');
        alert(`Error submitting request: ${result.error}`);
      }
    } catch (error) {
      setSubmitStatus('error');
      console.error('Error submitting service request:', error);
      alert('Failed to submit service request. Please try again.');
    }
  };

  const filteredProfessionals = professionals.filter(professional => {
    if (selectedCategory && professional.category !== selectedCategory) return false;
    if (searchQuery && !professional.name.toLowerCase().includes(searchQuery.toLowerCase()) && 
        !professional.services.some((service: string) => service.toLowerCase().includes(searchQuery.toLowerCase()))) return false;
    if (filters.rating > 0 && professional.rating < filters.rating) return false;
    return true;
  });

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
          onMenuClick={() => setSidebarOpen(true)} 
          onCreatePost={() => {}}
          onRequestService={() => {}}
          rightActions={null}
          currentPincode="110001"
          onPincodeChange={() => {}}
        />
        
        {/* Content area below header */}
        <div className="flex-1 overflow-y-auto bg-gray-50">
        <main className="py-6">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center">
                <button
                  onClick={() => navigate('/professional')}
                  className="mr-4 p-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <ArrowLeft className="h-5 w-5 text-gray-600" />
                </button>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Find a Service</h1>
                  <p className="text-gray-600">Discover trusted professionals in your area</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  <Grid className="h-5 w-5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  <List className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Search and Filters */}
            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 mb-6">
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search for services, professionals, or businesses..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
                
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Filter className="h-5 w-5 mr-2" />
                  Filters
                  <ChevronDown className={`h-4 w-4 ml-2 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
                </button>
              </div>

              {/* Filter Options */}
              {showFilters && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Price Range</label>
                      <select className="w-full p-2 border border-gray-300 rounded-lg">
                        <option>Any Price</option>
                        <option>$0 - $50</option>
                        <option>$50 - $100</option>
                        <option>$100+</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
                      <select 
                        value={filters.rating}
                        onChange={(e) => setFilters({...filters, rating: Number(e.target.value)})}
                        className="w-full p-2 border border-gray-300 rounded-lg"
                      >
                        <option value={0}>Any Rating</option>
                        <option value={4}>4+ Stars</option>
                        <option value={4.5}>4.5+ Stars</option>
                        <option value={4.8}>4.8+ Stars</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Availability</label>
                      <select className="w-full p-2 border border-gray-300 rounded-lg">
                        <option>Any Time</option>
                        <option>Available Today</option>
                        <option>Available This Week</option>
                        <option>Available Now</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Distance</label>
                      <select className="w-full p-2 border border-gray-300 rounded-lg">
                        <option>Within 25 km</option>
                        <option>Within 10 km</option>
                        <option>Within 5 km</option>
                        <option>Within 2 km</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Service Categories */}
            <div className="mb-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Browse by Category</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
                {serviceCategories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(selectedCategory === category.id ? '' : category.id)}
                    className={`p-4 rounded-lg border transition-all ${
                      selectedCategory === category.id
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 bg-white hover:border-gray-300 text-gray-700'
                    }`}
                  >
                    <category.icon className="h-6 w-6 mx-auto mb-2" />
                    <p className="text-xs font-medium text-center">{category.name}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Results */}
            <div className="mb-4 flex items-center justify-between">
              <p className="text-gray-600">
                {filteredProfessionals.length} professionals found
                {selectedCategory && ` in ${serviceCategories.find(c => c.id === selectedCategory)?.name}`}
              </p>
            </div>

            {/* Loading State */}
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading professionals...</p>
              </div>
            ) : (
              <>
                {/* Professional Cards */}
                <div className={`grid gap-6 ${viewMode === 'grid' ? 'md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
                  {filteredProfessionals.map((professional) => (
                <div key={professional.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center">
                        <img
                          src={professional.avatar}
                          alt={professional.name}
                          className="w-12 h-12 rounded-full object-cover mr-3"
                        />
                        <div>
                          <h3 className="font-semibold text-gray-900 flex items-center">
                            {professional.name}
                            {professional.verified && (
                              <Shield className="h-4 w-4 text-blue-500 ml-1" />
                            )}
                          </h3>
                          <p className="text-sm text-gray-600">{professional.business}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center text-yellow-400 mb-1">
                          <Star className="h-4 w-4 fill-current" />
                          <span className="text-sm font-medium text-gray-900 ml-1">
                            {professional.rating}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500">({professional.reviewCount} reviews)</p>
                      </div>
                    </div>

                    <div className="mb-4">
                      <div className="flex flex-wrap gap-2 mb-3">
                        {professional.services.slice(0, 3).map((service, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                          >
                            {service}
                          </span>
                        ))}
                      </div>
                      
                      <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                        <div className="flex items-center">
                          <MapPin className="h-4 w-4 mr-1" />
                          {professional.location}
                        </div>
                        <div className="flex items-center">
                          <DollarSign className="h-4 w-4 mr-1" />
                          ${professional.hourlyRate}/hr
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center text-green-600">
                          <Clock className="h-4 w-4 mr-1" />
                          {professional.availability}
                        </div>
                        <div className="text-gray-500">
                          Response: {professional.responseTime}
                        </div>
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleServiceRequest(professional.id)}
                        className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                      >
                        Request Service
                      </button>
                      <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                        <MessageCircle className="h-5 w-5 text-gray-600" />
                      </button>
                      <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                        <Phone className="h-5 w-5 text-gray-600" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
                </div>

                {/* Empty State */}
                {filteredProfessionals.length === 0 && (
              <div className="text-center py-12">
                <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No professionals found</h3>
                <p className="text-gray-600 mb-4">
                  Try adjusting your search criteria or browse different categories
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('');
                    setFilters({
                      priceRange: [0, 1000],
                      rating: 0,
                      availability: 'any',
                      distance: 25
                    });
                  }}
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  Clear all filters
                </button>
              </div>
            )}
              </>
            )}
          </div>
        </main>
        </div>
      </div>

      {/* Service Request Modal */}
      {selectedProfessional && (
        <ServiceRequestModal
          isOpen={showServiceModal}
          onClose={() => {
            setShowServiceModal(false);
            setSelectedProfessional(null);
            setSubmitStatus('idle');
          }}
          professional={selectedProfessional}
          onSubmit={handleServiceRequestSubmit}
        />
      )}
    </div>
  );
}