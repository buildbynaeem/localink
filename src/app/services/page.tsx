import { useState } from "react";
import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import {
  Search,
  Filter,
  Star,
  MapPin,
  Clock,
  Phone,
  MessageCircle,
  Calendar,
  Shield,
  Award,
  TrendingUp,
  Users,
  Wrench,
  Zap,
  Droplets,
  Paintbrush,
  Car,
  Home,
  Scissors,
  Camera,
  ChevronDown,
  Heart,
  Share2,
} from "lucide-react";

export default function ServicesPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("rating");
  const [showFilters, setShowFilters] = useState(false);
  const [favorites, setFavorites] = useState(new Set());

  const categories = [
    { id: "all", name: "All Services", icon: Home, count: 156 },
    { id: "plumbing", name: "Plumbing", icon: Droplets, count: 23 },
    { id: "electrical", name: "Electrical", icon: Zap, count: 18 },
    { id: "handyman", name: "Handyman", icon: Wrench, count: 31 },
    { id: "painting", name: "Painting", icon: Paintbrush, count: 15 },
    { id: "automotive", name: "Automotive", icon: Car, count: 12 },
    { id: "beauty", name: "Beauty & Salon", icon: Scissors, count: 28 },
    { id: "photography", name: "Photography", icon: Camera, count: 19 },
    { id: "cleaning", name: "Cleaning", icon: Home, count: 22 },
  ];

  const services = [
    {
      id: 1,
      name: "Rajesh Kumar",
      profession: "Master Plumber",
      rating: 4.8,
      reviews: 127,
      experience: "12+ years experience in residential and commercial plumbing",
      location: "Bandra West, Mumbai",
      distance: "0.8 km",
      responseTime: "Responds in 15 min",
      price: "₹500-800/hr",
      availability: "Available Today",
      verified: true,
      topRated: true,
      avatar: "/api/placeholder/60/60",
      badges: ["Verified", "Top Rated", "Quick Response"],
      specialties: ["Pipe Repair", "Leak Detection", "Installation"],
      completedJobs: 340,
    },
    {
      id: 2,
      name: "Priya Sharma",
      profession: "Licensed Electrician",
      rating: 4.9,
      reviews: 89,
      experience: "8+ years specializing in modern electrical solutions and smart home technology",
      location: "Indiranagar, Bangalore",
      distance: "1.2 km",
      responseTime: "Responds in 30 min",
      price: "₹600-1000/hr",
      availability: "Available Today",
      verified: true,
      topRated: true,
      avatar: "/api/placeholder/60/60",
      badges: ["Verified", "Top Rated", "Smart Home Expert"],
      specialties: ["Wiring", "Smart Installation", "Repair"],
      completedJobs: 256,
    },
    {
      id: 3,
      name: "Mohammed Ali",
      profession: "Home Renovation Expert",
      rating: 4.7,
      reviews: 203,
      experience: "Skilled handyman offering comprehensive home improvement and repair services",
      location: "Whitefield, Bangalore",
      distance: "2.1 km",
      responseTime: "Responds in 45 min",
      price: "₹400-700/hr",
      availability: "Available Tomorrow",
      verified: true,
      topRated: false,
      avatar: "/api/placeholder/60/60",
      badges: ["Verified", "Experienced"],
      specialties: ["Furniture Assembly", "Wall Mounting", "Minor Repairs"],
      completedJobs: 278,
    },
  ];

  const filteredServices = services.filter((service) => {
    const matchesCategory = selectedCategory === "all" || 
      service.profession.toLowerCase().includes(selectedCategory);
    const matchesSearch = service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.profession.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const sortedServices = filteredServices.sort((a, b) => {
    switch (sortBy) {
      case "rating":
        return b.rating - a.rating;
      case "price":
        return parseInt(a.price.split("-")[0].replace("₹", "")) - parseInt(b.price.split("-")[0].replace("₹", ""));
      case "reviews":
        return b.reviews - a.reviews;
      default:
        return 0;
    }
  });

  const toggleFavorite = (serviceId: any) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(serviceId)) {
        newFavorites.delete(serviceId);
      } else {
        newFavorites.add(serviceId);
      }
      return newFavorites;
    });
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
        <Header onMenuClick={() => setSidebarOpen(true)} />

        {/* Content area below header */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-4 md:p-8">
            <div className="bg-background-card rounded-lg shadow-sm border border-border p-6">
              {/* Page Header */}
              <div className="mb-6">
                <h1 className="text-3xl font-bold text-text-primary mb-2">
                  Professional Services
                </h1>
                <p className="text-text-secondary">
                  Find trusted local professionals for all your service needs
                </p>
              </div>

              {/* Search and Filters */}
              <div className="mb-6 space-y-4">
                <div className="flex flex-col lg:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary" size={20} />
                      <input
                        type="text"
                        placeholder="Search services, professionals..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-text-primary"
                      />
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-text-primary"
                    >
                      <option value="rating">Sort by Rating</option>
                      <option value="price">Sort by Price</option>
                      <option value="reviews">Sort by Reviews</option>
                    </select>
                    
                    <button
                      onClick={() => setShowFilters(!showFilters)}
                      className="px-4 py-3 border border-border rounded-lg hover:bg-background-card transition-colors flex items-center gap-2 bg-background text-text-primary"
                    >
                      <Filter size={20} />
                      Filters
                    </button>
                  </div>
                </div>

                {/* Categories */}
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => {
                    const IconComponent = category.icon;
                    return (
                      <button
                        key={category.id}
                        onClick={() => setSelectedCategory(category.id)}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                          selectedCategory === category.id
                            ? "bg-primary text-white"
                            : "bg-background-card text-text-secondary hover:bg-background"
                        }`}
                      >
                        <IconComponent size={16} />
                        {category.name}
                        <span className="text-xs bg-white bg-opacity-20 px-2 py-1 rounded-full">
                          {category.count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Results */}
              <div className="mb-4">
                <h2 className="text-xl font-semibold text-text-primary">
                  {sortedServices.length} Services Found
                </h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {sortedServices.map((service) => (
                  <div key={service.id} className="bg-background-card rounded-lg p-6 border border-border">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={service.avatar}
                          alt={service.name}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                        <div>
                          <h3 className="font-semibold text-text-primary">
                            {service.name}
                          </h3>
                          <p className="text-sm text-text-secondary">
                            {service.profession}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => toggleFavorite(service.id)}
                        className="text-text-secondary hover:text-error transition-colors"
                      >
                        <Heart
                          size={20}
                          className={favorites.has(service.id) ? "fill-error text-error" : ""}
                        />
                      </button>
                    </div>

                    <div className="space-y-3 mb-4">
                      <div className="flex items-center gap-2">
                        <Star className="text-warning fill-current" size={16} />
                        <span className="font-medium text-text-primary">
                          {service.rating}
                        </span>
                        <span className="text-text-secondary">
                          ({service.reviews} reviews)
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-text-secondary">
                        <MapPin size={16} />
                        <span>{service.location} • {service.distance}</span>
                      </div>

                      <div className="flex items-center gap-2 text-text-secondary">
                        <Clock size={16} />
                        <span>{service.responseTime}</span>
                      </div>

                      <div className="text-lg font-semibold text-text-primary">
                        {service.price}
                        <span className="text-sm font-normal text-text-secondary ml-1">
                          Starting price
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <button className="w-full bg-primary hover:bg-primary/90 text-white py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
                        <Calendar size={16} />
                        Book Now
                      </button>
                      
                      <div className="flex gap-2">
                        <button className="flex-1 bg-background-card hover:bg-background text-text-secondary py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
                          <MessageCircle size={16} />
                          Chat
                        </button>
                        
                        <button className="flex-1 bg-background-card hover:bg-background text-text-secondary py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
                          <Phone size={16} />
                          Call
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Load More */}
              <div className="text-center mt-8">
                <button className="bg-background-card hover:bg-background text-text-secondary py-3 px-6 rounded-lg font-medium transition-colors">
                  Load More Services
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}