'use client';

import { useState, useEffect } from "react";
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
  Package,
  Smartphone,
  Car,
  Home,
  Shirt,
  Book,
  Gamepad2,
  Camera,
  ChevronDown,
  Heart,
  Share2,
  Plus,
  ShoppingCart,
  Eye,
  Tag,
  DollarSign,
  User,
  Grid,
  List,
} from "lucide-react";

export default function ProductsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCondition, setSelectedCondition] = useState("all");
  const [priceRange, setPriceRange] = useState({ min: "", max: "" });
  const [sortBy, setSortBy] = useState("newest");
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState("grid");
  const [favorites, setFavorites] = useState<string[]>([]);

  const categories = [
    { id: "all", name: "All Products", icon: Package, count: 245 },
    { id: "electronics", name: "Electronics", icon: Smartphone, count: 45 },
    { id: "vehicles", name: "Vehicles", icon: Car, count: 23 },
    { id: "furniture", name: "Furniture", icon: Home, count: 38 },
    { id: "clothing", name: "Clothing", icon: Shirt, count: 67 },
    { id: "books", name: "Books", icon: Book, count: 29 },
    { id: "gaming", name: "Gaming", icon: Gamepad2, count: 18 },
    { id: "photography", name: "Photography", icon: Camera, count: 25 },
  ];

  const conditions = [
    { id: "all", name: "All Conditions" },
    { id: "new", name: "Brand New" },
    { id: "like-new", name: "Like New" },
    { id: "good", name: "Good" },
    { id: "fair", name: "Fair" },
  ];

  const sortOptions = [
    { id: "newest", name: "Newest First" },
    { id: "oldest", name: "Oldest First" },
    { id: "price-low", name: "Price: Low to High" },
    { id: "price-high", name: "Price: High to Low" },
    { id: "popular", name: "Most Popular" },
  ];

  const products = [
    {
      id: 1,
      title: "iPhone 14 Pro Max - Excellent Condition",
      description: "Barely used iPhone 14 Pro Max, 256GB, Space Black. Includes original box, charger, and screen protector.",
      price: "₹85,000",
      originalPrice: "₹1,29,900",
      category: "electronics",
      condition: "Like New",
      seller: {
        name: "Arjun Patel",
        rating: 4.8,
        reviews: 23,
        verified: true,
        avatar: "/api/placeholder/40/40",
      },
      location: "Bandra West, Mumbai",
      distance: "1.2 km",
      postedTime: "2 hours ago",
      images: ["/api/placeholder/300/200", "/api/placeholder/300/200"],
      views: 45,
      likes: 12,
      negotiable: true,
      featured: true,
      tags: ["smartphone", "apple", "ios"],
    },
    {
      id: 2,
      title: "Royal Enfield Classic 350 - 2022 Model",
      description: "Well-maintained Royal Enfield Classic 350, single owner, all papers clear. Recently serviced.",
      price: "₹1,45,000",
      originalPrice: "₹1,84,000",
      category: "vehicles",
      condition: "Good",
      seller: {
        name: "Priya Sharma",
        rating: 4.9,
        reviews: 67,
        verified: true,
        avatar: "/api/placeholder/40/40",
      },
      location: "Indiranagar, Bangalore",
      distance: "2.5 km",
      postedTime: "1 day ago",
      images: ["/api/placeholder/300/200", "/api/placeholder/300/200"],
      views: 128,
      likes: 34,
      negotiable: true,
      featured: false,
      tags: ["motorcycle", "royal-enfield", "classic"],
    },
    {
      id: 3,
      title: "Wooden Study Table with Chair",
      description: "Solid wood study table with matching chair. Perfect for home office or student use. Minor scratches.",
      price: "₹8,500",
      originalPrice: "₹15,000",
      category: "furniture",
      condition: "Good",
      seller: {
        name: "Rajesh Kumar",
        rating: 4.6,
        reviews: 15,
        verified: true,
        avatar: "/api/placeholder/40/40",
      },
      location: "Whitefield, Bangalore",
      distance: "5.8 km",
      postedTime: "3 days ago",
      images: ["/api/placeholder/300/200"],
      views: 67,
      likes: 8,
      negotiable: true,
      featured: false,
      tags: ["furniture", "wood", "study-table"],
    },
    {
      id: 4,
      title: "Designer Saree Collection - 5 Pieces",
      description: "Beautiful collection of designer sarees, worn only once each. Perfect for special occasions.",
      price: "₹12,000",
      originalPrice: "₹25,000",
      category: "clothing",
      condition: "Like New",
      seller: {
        name: "Meera Singh",
        rating: 4.7,
        reviews: 31,
        verified: true,
        avatar: "/api/placeholder/40/40",
      },
      location: "Jayanagar, Bangalore",
      distance: "3.2 km",
      postedTime: "5 days ago",
      images: ["/api/placeholder/300/200", "/api/placeholder/300/200"],
      views: 89,
      likes: 19,
      negotiable: false,
      featured: true,
      tags: ["saree", "designer", "traditional"],
    },
  ];

  const filteredProducts = products.filter((product) => {
    const matchesCategory = selectedCategory === "all" || product.category === selectedCategory;
    const matchesSearch = product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const sortedProducts = filteredProducts.sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return new Date(b.postedTime).getTime() - new Date(a.postedTime).getTime();
      case "price-low":
        return parseInt(a.price.replace(/[₹,]/g, "")) - parseInt(b.price.replace(/[₹,]/g, ""));
      case "price-high":
        return parseInt(b.price.replace(/[₹,]/g, "")) - parseInt(a.price.replace(/[₹,]/g, ""));
      case "popular":
        return b.views - a.views;
      default:
        return 0;
    }
  });

  const toggleFavorite = (productId: string) => {
    setFavorites(prev => 
      prev.includes(productId) 
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onMenuClick={() => setSidebarOpen(true)} />
        
        <main className="flex-1 overflow-y-auto bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header Section */}
            <div className="mb-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-bold text-text-primary">Products Marketplace</h1>
                  <p className="text-text-secondary mt-1">Buy and sell products in your local community</p>
                </div>
                <button className="bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2 w-fit">
                  <Plus size={20} />
                  Sell Product
                </button>
              </div>
            </div>

            {/* Enhanced Search and Filters */}
            <div className="bg-background-card rounded-xl border border-border p-6 mb-6">
              <div className="flex flex-col lg:flex-row gap-4">
                {/* Search Bar */}
                <div className="flex-1 relative">
                  <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary" />
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-border rounded-lg bg-background text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>

                {/* Quick Category Filters */}
                <div className="flex gap-2 overflow-x-auto">
                  {categories.slice(0, 4).map((category) => (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                        selectedCategory === category.id
                          ? "bg-primary text-white"
                          : "bg-background border border-border text-text-secondary hover:text-text-primary hover:border-primary/50"
                      }`}
                    >
                      {category.name}
                    </button>
                  ))}
                </div>

                {/* Advanced Filters Toggle */}
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="px-4 py-2 bg-background border border-border text-text-primary rounded-lg hover:bg-background-card transition-colors flex items-center gap-2"
                >
                  <Filter size={20} />
                  Filters
                </button>
              </div>

              {/* Advanced Filters Panel */}
              {showFilters && (
                <div className="mt-6 pt-6 border-t border-border">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* All Categories */}
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-2">Category</label>
                      <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="w-full px-3 py-2 border border-border rounded-lg bg-background text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      >
                        {categories.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name} ({category.count})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Condition Filter */}
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-2">Condition</label>
                      <select
                        value={selectedCondition}
                        onChange={(e) => setSelectedCondition(e.target.value)}
                        className="w-full px-3 py-2 border border-border rounded-lg bg-background text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      >
                        {conditions.map((condition) => (
                          <option key={condition.id} value={condition.id}>
                            {condition.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Price Range */}
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-2">Price Range</label>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          placeholder="Min"
                          value={priceRange.min}
                          onChange={(e) => setPriceRange(prev => ({ ...prev, min: e.target.value }))}
                          className="w-full px-3 py-2 border border-border rounded-lg bg-background text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                        />
                        <input
                          type="number"
                          placeholder="Max"
                          value={priceRange.max}
                          onChange={(e) => setPriceRange(prev => ({ ...prev, max: e.target.value }))}
                          className="w-full px-3 py-2 border border-border rounded-lg bg-background text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                        />
                      </div>
                    </div>

                    {/* Sort By */}
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-2">Sort By</label>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="w-full px-3 py-2 border border-border rounded-lg bg-background text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      >
                        {sortOptions.map((option) => (
                          <option key={option.id} value={option.id}>
                            {option.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Clear Filters */}
                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={() => {
                        setSelectedCategory("all");
                        setSelectedCondition("all");
                        setPriceRange({ min: "", max: "" });
                        setSortBy("newest");
                        setSearchQuery("");
                      }}
                      className="px-4 py-2 text-text-secondary hover:text-text-primary transition-colors"
                    >
                      Clear All Filters
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Results Summary */}
            <div className="flex items-center justify-between mb-6">
              <div className="text-text-secondary">
                Showing {products.length} products
                {selectedCategory !== "all" && (
                  <span> in {categories.find(c => c.id === selectedCategory)?.name}</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-text-secondary">View:</span>
                <button
                  onClick={() => setViewMode("grid")}
                  className={`p-2 rounded ${viewMode === "grid" ? "bg-primary text-white" : "text-text-secondary hover:text-text-primary"}`}
                >
                  <Grid size={16} />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`p-2 rounded ${viewMode === "list" ? "bg-primary text-white" : "text-text-secondary hover:text-text-primary"}`}
                >
                  <List size={16} />
                </button>
              </div>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {sortedProducts.map((product) => (
                <div key={product.id} className="bg-background-card rounded-xl border border-border overflow-hidden hover:shadow-lg transition-shadow">
                  {/* Product Image */}
                  <div className="relative">
                    <img
                      src={product.images[0]}
                      alt={product.title}
                      className="w-full h-48 object-cover"
                    />
                    {product.featured && (
                      <div className="absolute top-3 left-3 bg-primary text-white px-2 py-1 rounded-full text-xs font-medium">
                        Featured
                      </div>
                    )}
                    <button
                      onClick={() => toggleFavorite(product.id.toString())}
                      className="absolute top-3 right-3 p-2 bg-white/90 rounded-full hover:bg-white transition-colors"
                    >
                      <Heart
                        size={16}
                        className={favorites.includes(product.id.toString()) ? "text-red-500 fill-current" : "text-text-secondary"}
                      />
                    </button>
                    <div className="absolute bottom-3 right-3 flex gap-2">
                      <div className="bg-black/70 text-white px-2 py-1 rounded text-xs flex items-center gap-1">
                        <Eye size={12} />
                        {product.views}
                      </div>
                    </div>
                  </div>

                  {/* Product Info */}
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-text-primary line-clamp-2 flex-1">
                        {product.title}
                      </h3>
                    </div>

                    <p className="text-text-secondary text-sm mb-3 line-clamp-2">
                      {product.description}
                    </p>

                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <div className="text-xl font-bold text-text-primary">{product.price}</div>
                        {product.originalPrice && (
                          <div className="text-sm text-text-secondary line-through">
                            {product.originalPrice}
                          </div>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-text-secondary">Condition</div>
                        <div className="text-sm font-medium text-text-primary">{product.condition}</div>
                      </div>
                    </div>

                    {/* Seller Info */}
                    <div className="flex items-center gap-2 mb-3 pb-3 border-b border-border">
                      <img
                        src={product.seller.avatar}
                        alt={product.seller.name}
                        className="w-6 h-6 rounded-full"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-1">
                          <span className="text-sm font-medium text-text-primary">{product.seller.name}</span>
                          {product.seller.verified && (
                            <Shield size={12} className="text-primary" />
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          <Star size={12} className="text-yellow-500 fill-current" />
                          <span className="text-xs text-text-secondary">
                            {product.seller.rating} ({product.seller.reviews})
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Location and Time */}
                    <div className="flex items-center justify-between text-xs text-text-secondary mb-3">
                      <div className="flex items-center gap-1">
                        <MapPin size={12} />
                        <span>{product.location}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock size={12} />
                        <span>{product.postedTime}</span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="space-y-2">
                      <button className="w-full bg-primary hover:bg-primary/90 text-white py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
                        <ShoppingCart size={16} />
                        Contact Seller
                      </button>
                      
                      <div className="flex gap-2">
                        <button className="flex-1 bg-background hover:bg-background-card text-text-secondary py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 border border-border">
                          <MessageCircle size={16} />
                          Message
                        </button>
                        <button className="flex-1 bg-background hover:bg-background-card text-text-secondary py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 border border-border">
                          <Share2 size={16} />
                          Share
                        </button>
                      </div>
                    </div>

                    {product.negotiable && (
                      <div className="mt-2 text-center">
                        <span className="text-xs text-primary font-medium">💬 Price Negotiable</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Empty State */}
            {sortedProducts.length === 0 && (
              <div className="text-center py-12">
                <Package size={48} className="mx-auto text-text-secondary mb-4" />
                <h3 className="text-lg font-medium text-text-primary mb-2">No products found</h3>
                <p className="text-text-secondary">Try adjusting your search or filters</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}