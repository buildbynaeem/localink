'use client';

import { useState, useRef } from "react";
import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import {
  Upload,
  X,
  Camera,
  MapPin,
  DollarSign,
  Package,
  Smartphone,
  Car,
  Home,
  Shirt,
  Book,
  Gamepad2,
  Tag,
  Info,
  Eye,
  ArrowLeft,
  Check,
  AlertCircle,
} from "lucide-react";

export default function SellProductPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    condition: "",
    price: "",
    originalPrice: "",
    negotiable: true,
    location: "",
    tags: [] as string[],
    images: [] as string[],
  });
  const [dragActive, setDragActive] = useState(false);
  const [newTag, setNewTag] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const categories = [
    { id: "electronics", name: "Electronics", icon: Smartphone },
    { id: "vehicles", name: "Vehicles", icon: Car },
    { id: "furniture", name: "Furniture", icon: Home },
    { id: "clothing", name: "Clothing", icon: Shirt },
    { id: "books", name: "Books", icon: Book },
    { id: "gaming", name: "Gaming", icon: Gamepad2 },
  ];

  const conditions = [
    { id: "new", name: "Brand New", description: "Never used, in original packaging" },
    { id: "like-new", name: "Like New", description: "Barely used, excellent condition" },
    { id: "good", name: "Good", description: "Used but well maintained" },
    { id: "fair", name: "Fair", description: "Shows signs of wear but functional" },
  ];

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = (files: FileList | null) => {
    if (!files) return;
    
    const newImages = Array.from(files).slice(0, 5 - formData.images.length);
    const imageUrls = newImages.map(file => URL.createObjectURL(file));
    
    setFormData(prev => ({
      ...prev,
      images: [...prev.images, ...imageUrls]
    }));
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }));
      setNewTag("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleImageUpload(e.dataTransfer.files);
    }
  };

  const nextStep = () => {
    if (currentStep < 3) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const handleSubmit = () => {
    // Handle form submission
    console.log("Product data:", formData);
    // Redirect to products page or show success message
  };

  const renderStepIndicator = () => (
    <div className="flex items-center justify-center mb-8">
      {[1, 2, 3].map((step) => (
        <div key={step} className="flex items-center">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              step <= currentStep
                ? "bg-primary text-white"
                : "bg-background-card text-text-secondary border border-border"
            }`}
          >
            {step < currentStep ? <Check size={16} /> : step}
          </div>
          {step < 3 && (
            <div
              className={`w-16 h-0.5 mx-2 ${
                step < currentStep ? "bg-primary" : "bg-border"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );

  const renderStep1 = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-text-primary mb-2">Basic Information</h2>
        <p className="text-text-secondary">Tell us about your product</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-text-primary mb-2">
            Product Title *
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => handleInputChange("title", e.target.value)}
            placeholder="e.g., iPhone 14 Pro Max - Excellent Condition"
            className="w-full px-4 py-3 border border-border rounded-lg bg-background-card text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-text-primary mb-2">
            Description *
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => handleInputChange("description", e.target.value)}
            placeholder="Describe your product in detail. Include condition, usage, any defects, etc."
            rows={4}
            className="w-full px-4 py-3 border border-border rounded-lg bg-background-card text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-text-primary mb-2">
            Category *
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <button
                  key={category.id}
                  onClick={() => handleInputChange("category", category.id)}
                  className={`p-4 border rounded-lg text-left transition-colors ${
                    formData.category === category.id
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-border bg-background-card text-text-secondary hover:text-text-primary hover:border-primary/50"
                  }`}
                >
                  <Icon size={24} className="mb-2" />
                  <div className="font-medium">{category.name}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-text-primary mb-2">
            Condition *
          </label>
          <div className="space-y-2">
            {conditions.map((condition) => (
              <button
                key={condition.id}
                onClick={() => handleInputChange("condition", condition.id)}
                className={`w-full p-4 border rounded-lg text-left transition-colors ${
                  formData.condition === condition.id
                    ? "border-primary bg-primary/5"
                    : "border-border bg-background-card hover:border-primary/50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className={`font-medium ${
                      formData.condition === condition.id ? "text-primary" : "text-text-primary"
                    }`}>
                      {condition.name}
                    </div>
                    <div className="text-sm text-text-secondary">{condition.description}</div>
                  </div>
                  {formData.condition === condition.id && (
                    <Check size={20} className="text-primary" />
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-text-primary mb-2">Pricing & Location</h2>
        <p className="text-text-secondary">Set your price and location</p>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Selling Price *
            </label>
            <div className="relative">
              <DollarSign size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary" />
              <input
                type="number"
                value={formData.price}
                onChange={(e) => handleInputChange("price", e.target.value)}
                placeholder="0"
                className="w-full pl-10 pr-4 py-3 border border-border rounded-lg bg-background-card text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Original Price (Optional)
            </label>
            <div className="relative">
              <DollarSign size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary" />
              <input
                type="number"
                value={formData.originalPrice}
                onChange={(e) => handleInputChange("originalPrice", e.target.value)}
                placeholder="0"
                className="w-full pl-10 pr-4 py-3 border border-border rounded-lg bg-background-card text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="negotiable"
            checked={formData.negotiable}
            onChange={(e) => handleInputChange("negotiable", e.target.checked)}
            className="w-4 h-4 text-primary bg-background-card border-border rounded focus:ring-primary/20"
          />
          <label htmlFor="negotiable" className="text-sm font-medium text-text-primary">
            Price is negotiable
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium text-text-primary mb-2">
            Location *
          </label>
          <div className="relative">
            <MapPin size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary" />
            <input
              type="text"
              value={formData.location}
              onChange={(e) => handleInputChange("location", e.target.value)}
              placeholder="e.g., Bandra West, Mumbai"
              className="w-full pl-10 pr-4 py-3 border border-border rounded-lg bg-background-card text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-text-primary mb-2">
            Tags (Optional)
          </label>
          <div className="flex flex-wrap gap-2 mb-2">
            {formData.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
              >
                {tag}
                <button
                  onClick={() => removeTag(tag)}
                  className="hover:bg-primary/20 rounded-full p-0.5"
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && addTag()}
              placeholder="Add a tag"
              className="flex-1 px-4 py-2 border border-border rounded-lg bg-background-card text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
            <button
              onClick={addTag}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
            >
              Add
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-text-primary mb-2">Photos & Preview</h2>
        <p className="text-text-secondary">Add photos and review your listing</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-text-primary mb-2">
          Product Photos (Up to 5)
        </label>
        
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            dragActive
              ? "border-primary bg-primary/5"
              : "border-border bg-background-card"
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <Upload size={48} className="mx-auto text-text-secondary mb-4" />
          <p className="text-text-primary font-medium mb-2">
            Drag and drop photos here, or click to browse
          </p>
          <p className="text-text-secondary text-sm mb-4">
            PNG, JPG up to 10MB each
          </p>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-primary/90 transition-colors"
          >
            Choose Files
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            onChange={(e) => handleImageUpload(e.target.files)}
            className="hidden"
          />
        </div>

        {formData.images.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mt-4">
            {formData.images.map((image, index) => (
              <div key={index} className="relative group">
                <img
                  src={image}
                  alt={`Product ${index + 1}`}
                  className="w-full h-24 object-cover rounded-lg border border-border"
                />
                <button
                  onClick={() => removeImage(index)}
                  className="absolute -top-2 -right-2 w-6 h-6 bg-error text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Preview */}
      <div className="border border-border rounded-lg p-6 bg-background-card">
        <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Eye size={20} />
          Preview
        </h3>
        
        <div className="bg-background rounded-lg border border-border p-4">
          <div className="flex gap-4">
            {formData.images[0] && (
              <img
                src={formData.images[0]}
                alt="Product preview"
                className="w-24 h-24 object-cover rounded-lg"
              />
            )}
            <div className="flex-1">
              <h4 className="font-semibold text-text-primary mb-1">
                {formData.title || "Product Title"}
              </h4>
              <p className="text-text-secondary text-sm mb-2 line-clamp-2">
                {formData.description || "Product description will appear here..."}
              </p>
              <div className="flex items-center justify-between">
                <div className="text-lg font-bold text-text-primary">
                  ₹{formData.price || "0"}
                  {formData.originalPrice && (
                    <span className="text-sm text-text-secondary line-through ml-2">
                      ₹{formData.originalPrice}
                    </span>
                  )}
                </div>
                <div className="text-sm text-text-secondary">
                  {formData.condition || "Condition"}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-background">
      <Sidebar onClose={() => setSidebarOpen(false)} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onMenuClick={() => setSidebarOpen(true)} />
        
        <main className="flex-1 overflow-y-auto bg-background">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
              <button
                onClick={() => window.history.back()}
                className="p-2 rounded-lg bg-background-card border border-border text-text-secondary hover:text-text-primary transition-colors"
              >
                <ArrowLeft size={20} />
              </button>
              <div>
                <h1 className="text-3xl font-bold text-text-primary">Sell Your Product</h1>
                <p className="text-text-secondary">Create a listing to sell your item</p>
              </div>
            </div>

            {/* Step Indicator */}
            {renderStepIndicator()}

            {/* Form Content */}
            <div className="bg-background-card rounded-xl border border-border p-6 mb-8">
              {currentStep === 1 && renderStep1()}
              {currentStep === 2 && renderStep2()}
              {currentStep === 3 && renderStep3()}
            </div>

            {/* Navigation Buttons */}
            <div className="flex justify-between">
              <button
                onClick={prevStep}
                disabled={currentStep === 1}
                className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                  currentStep === 1
                    ? "bg-background-card text-text-secondary cursor-not-allowed"
                    : "bg-background-card text-text-primary border border-border hover:bg-background"
                }`}
              >
                Previous
              </button>
              
              {currentStep < 3 ? (
                <button
                  onClick={nextStep}
                  disabled={
                    (currentStep === 1 && (!formData.title || !formData.description || !formData.category || !formData.condition)) ||
                    (currentStep === 2 && (!formData.price || !formData.location))
                  }
                  className="px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  className="px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors"
                >
                  Publish Listing
                </button>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}