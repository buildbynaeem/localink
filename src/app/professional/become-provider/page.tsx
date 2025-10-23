'use client';

import { useState } from "react";
// @ts-ignore
import Sidebar from "../../../components/Sidebar";
// @ts-ignore
import Header from "../../../components/Header";
// @ts-ignore
import { dbUtils } from "../../../utils/database";
import {
  ArrowLeft,
  ArrowRight,
  Upload,
  Plus,
  X,
  Check,
  Star,
  MapPin,
  Phone,
  Mail,
  DollarSign,
  Clock,
  Camera,
  FileText,
  Award,
  Shield,
  Home,
  Car,
  Scissors,
  Laptop,
  Heart,
  GraduationCap,
  Utensils,
  Wrench
} from "lucide-react";

export default function BecomeProviderPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    // Basic Info
    businessName: '',
    serviceCategory: '',
    services: [] as string[],
    description: '',
    
    // Experience & Pricing
    experienceYears: '',
    hourlyRate: '',
    availability: 'weekdays',
    professionalSummary: '',
    
    // Contact Info
    contactPhone: '',
    contactEmail: '',
    address: '',
    responseTime: 'same-day',
    
    // Portfolio & Certifications
    portfolioImages: [] as string[],
    certifications: [] as string[]
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const serviceCategories = [
    { id: 'home', name: 'Home Services', icon: Home, services: ['Plumbing', 'Electrical', 'Cleaning', 'Repairs', 'Painting', 'Carpentry'] },
    { id: 'automotive', name: 'Automotive', icon: Car, services: ['Car Repair', 'Detailing', 'Towing', 'Maintenance', 'Inspection'] },
    { id: 'beauty', name: 'Beauty & Wellness', icon: Scissors, services: ['Hair Styling', 'Massage', 'Nails', 'Spa', 'Makeup'] },
    { id: 'tech', name: 'Tech Support', icon: Laptop, services: ['Computer Repair', 'Setup', 'Training', 'Recovery', 'Installation'] },
    { id: 'health', name: 'Health & Fitness', icon: Heart, services: ['Personal Training', 'Nutrition', 'Therapy', 'Yoga', 'Pilates'] },
    { id: 'education', name: 'Education', icon: GraduationCap, services: ['Tutoring', 'Music Lessons', 'Language', 'Skills', 'Test Prep'] },
    { id: 'food', name: 'Food & Catering', icon: Utensils, services: ['Catering', 'Personal Chef', 'Baking', 'Meal Prep', 'Event Catering'] }
  ];

  const steps = [
    { id: 1, name: 'Basic Info', description: 'Tell us about your business' },
    { id: 2, name: 'Services', description: 'What services do you offer?' },
    { id: 3, name: 'Experience', description: 'Your expertise and pricing' },
    { id: 4, name: 'Contact', description: 'How clients can reach you' },
    { id: 5, name: 'Portfolio', description: 'Showcase your work' },
    { id: 6, name: 'Review', description: 'Review and submit' }
  ];

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const addService = (service: string) => {
    if (!formData.services.includes(service)) {
      handleInputChange('services', [...formData.services, service]);
    }
  };

  const removeService = (service: string) => {
    handleInputChange('services', formData.services.filter(s => s !== service));
  };

  const validateStep = (step: number) => {
    const newErrors: Record<string, string> = {};
    
    switch (step) {
      case 1:
        if (!formData.businessName) newErrors.businessName = 'Business name is required';
        if (!formData.serviceCategory) newErrors.serviceCategory = 'Please select a category';
        if (!formData.description) newErrors.description = 'Description is required';
        break;
      case 2:
        if (formData.services.length === 0) newErrors.services = 'Please select at least one service';
        break;
      case 3:
        if (!formData.experienceYears) newErrors.experienceYears = 'Experience is required';
        if (!formData.hourlyRate) newErrors.hourlyRate = 'Hourly rate is required';
        break;
      case 4:
        if (!formData.contactPhone) newErrors.contactPhone = 'Phone number is required';
        if (!formData.contactEmail) newErrors.contactEmail = 'Email is required';
        if (!formData.address) newErrors.address = 'Address is required';
        break;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, steps.length));
    }
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
      try {
        // Identify current user from localStorage (same logic used in other pages)
        const userData = localStorage.getItem('user');
        let userId = 'user_001';
        if (userData) {
          try {
            const parsed = JSON.parse(userData);
            userId = parsed.id || parsed.email || userId;
          } catch {}
        }

        // Load profile to enrich provider payload
        let profile: any = null;
        try {
          const res = await fetch(`/api/profile?userId=${userId}`);
          if (res.ok) {
            const data = await res.json();
            profile = data?.profile || null;
          }
        } catch {}

        // Create provider via API (SQLite: service_providers) linked to current user
        const providerPayload = {
          user_id: userId,
          service_type: formData.serviceCategory || 'general',
          location: formData.address || profile?.address || '',
          hourly_rate: parseFloat(formData.hourlyRate) || 0,
          bio: formData.description || '',
          skills: formData.services || [],
          is_available: true,
          rating: 0,
          reviews_count: 0,
          business_name: formData.businessName || ''
        };

        const resp = await fetch('/api/providers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(providerPayload)
        });

        if (!resp.ok) {
          const err = await resp.json().catch(() => ({ error: 'Unknown error' }));
          if (resp.status === 409) {
            // Duplicate provider for this user and service type; redirect directly
            window.location.href = '/professional/dashboard?from=duplicate';
            return;
          }
          if (resp.status === 400) {
            alert(err.error || 'Missing required fields. Please review your information.');
            return;
          }
          throw new Error(err.error || 'Failed to create provider');
        }

        // Create a "provider profile created" notification for the current user
        try {
          await fetch('/api/notifications', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              userId: userId,
              type: 'provider_profile',
              title: 'Provider Profile Created',
              message: `Your provider profile for ${formData.serviceCategory || 'services'} is now live`,
              data: { service_type: formData.serviceCategory, hourly_rate: providerPayload.hourly_rate },
              priority: 'normal',
              category: 'professional',
              actionRequired: false,
              email: (() => { try { const u = JSON.parse(localStorage.getItem('user') || '{}'); return u.email; } catch { return undefined; } })()
            })
          });
        } catch (e) {
          console.warn('Failed to create provider notification', e);
        }

        // Navigate to success page or professional dashboard
        window.location.href = '/professional/success';
      } catch (error) {
        console.error('Error creating professional profile:', error);
        alert('Failed to create provider. Please try again.');
      }
    };

  const selectedCategory = serviceCategories.find(cat => cat.id === formData.serviceCategory);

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
        />
        
        {/* Content area below header */}
        <div className="flex-1 overflow-y-auto bg-gray-50">
        <main className="py-6">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center">
                <button
                  onClick={() => window.location.href = '/professional'}
                  className="mr-4 p-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <ArrowLeft className="h-5 w-5 text-gray-600" />
                </button>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Become a Service Provider</h1>
                  <p className="text-gray-600">Join our network of trusted professionals</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <div className="text-sm text-gray-500">
                  Step {currentStep} of {steps.length}
                </div>
              </div>
            </div>

            {/* Progress Steps */}
            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Application Progress</h2>
                <span className="text-sm text-gray-500">{currentStep} of {steps.length} completed</span>
              </div>
              
              <div className="flex items-center space-x-4 overflow-x-auto">
                {steps.map((step, index) => (
                  <div key={step.id} className="flex items-center flex-shrink-0">
                    <div className={`
                      w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                      ${currentStep > step.id 
                        ? 'bg-green-500 text-white' 
                        : currentStep === step.id 
                          ? 'bg-blue-500 text-white' 
                          : 'bg-gray-200 text-gray-600'
                      }
                    `}>
                      {currentStep > step.id ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        step.id
                      )}
                    </div>
                    <div className="ml-3">
                      <div className={`text-sm font-medium ${
                        currentStep >= step.id ? 'text-gray-900' : 'text-gray-500'
                      }`}>
                        {step.name}
                      </div>
                      <div className="text-xs text-gray-500">{step.description}</div>
                    </div>
                    {index < steps.length - 1 && (
                      <div className={`w-8 h-0.5 mx-4 ${
                        currentStep > step.id ? 'bg-green-500' : 'bg-gray-200'
                      }`} />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Form Content */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-6">
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {steps[currentStep - 1].name}
                  </h3>
                  <p className="text-gray-600">
                    {steps[currentStep - 1].description}
                  </p>
                </div>
              
                {/* Step 1: Basic Info */}
                {currentStep === 1 && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Business Name *
                      </label>
                      <input
                        type="text"
                        value={formData.businessName}
                        onChange={(e) => handleInputChange('businessName', e.target.value)}
                        className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          errors.businessName ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Enter your business name"
                      />
                      {errors.businessName && <p className="text-red-500 text-sm mt-1">{errors.businessName}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Service Category *
                      </label>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {serviceCategories.map((category) => (
                          <button
                            key={category.id}
                            type="button"
                            onClick={() => handleInputChange('serviceCategory', category.id)}
                            className={`p-3 rounded-lg border transition-all ${
                              formData.serviceCategory === category.id
                                ? 'border-blue-500 bg-blue-50 text-blue-700'
                                : 'border-gray-200 bg-white hover:border-gray-300 text-gray-700'
                            }`}
                          >
                            <category.icon className="h-6 w-6 mx-auto mb-2" />
                            <p className="text-sm font-medium text-center">{category.name}</p>
                          </button>
                        ))}
                      </div>
                      {errors.serviceCategory && <p className="text-red-500 text-sm mt-1">{errors.serviceCategory}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Business Description *
                      </label>
                      <textarea
                        value={formData.description}
                        onChange={(e) => handleInputChange('description', e.target.value)}
                        rows={3}
                        className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          errors.description ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Describe your business and what makes you unique..."
                      />
                      {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description}</p>}
                    </div>
                  </div>
                )}

                {/* Step 2: Services */}
                {currentStep === 2 && (
                  <div className="space-y-4">
                    {/* Selected Category Display */}
                    {selectedCategory && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                        <div className="flex items-center space-x-3">
                          <selectedCategory.icon className="h-6 w-6 text-blue-600" />
                          <div>
                            <h4 className="font-medium text-blue-900">{selectedCategory.name}</h4>
                            <p className="text-sm text-blue-700">Select the specific services you offer</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Service Selection */}
                    {selectedCategory ? (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-3">
                          Available Services *
                        </label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
                          {selectedCategory.services.map((service) => (
                            <button
                              key={service}
                              type="button"
                              onClick={() => 
                                formData.services.includes(service) 
                                  ? removeService(service) 
                                  : addService(service)
                              }
                              className={`p-3 rounded-lg border transition-all text-left ${
                                formData.services.includes(service)
                                  ? 'border-green-500 bg-green-50 text-green-700'
                                  : 'border-gray-200 bg-white hover:border-gray-300 text-gray-700'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">{service}</span>
                                {formData.services.includes(service) && (
                                  <Check className="h-4 w-4 text-green-600" />
                                )}
                              </div>
                            </button>
                          ))}
                        </div>

                        {/* Custom Service Input */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Add Custom Service
                          </label>
                          <div className="flex space-x-2">
                            <input
                              type="text"
                              id="customService"
                              className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="Enter a custom service..."
                              onKeyPress={(e) => {
                                if (e.key === 'Enter') {
                                  const input = e.target as HTMLInputElement;
                                  if (input.value.trim()) {
                                    addService(input.value.trim());
                                    input.value = '';
                                  }
                                }
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const input = document.getElementById('customService') as HTMLInputElement;
                                if (input.value.trim()) {
                                  addService(input.value.trim());
                                  input.value = '';
                                }
                              }}
                              className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                              <Plus className="h-5 w-5" />
                            </button>
                          </div>
                        </div>

                        {/* Selected Services Display */}
                        {formData.services.length > 0 && (
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Selected Services ({formData.services.length})
                            </label>
                            <div className="flex flex-wrap gap-2">
                              {formData.services.map((service) => (
                                <div
                                  key={service}
                                  className="flex items-center space-x-2 bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm"
                                >
                                  <span>{service}</span>
                                  <button
                                    type="button"
                                    onClick={() => removeService(service)}
                                    className="text-green-600 hover:text-green-800"
                                  >
                                    <X className="h-4 w-4" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {errors.services && <p className="text-red-500 text-sm mt-1">{errors.services}</p>}
                      </div>
                    ) : (
                      <div className="text-center py-4">
                        <div className="text-gray-500 mb-4">
                          <FileText className="h-12 w-12 mx-auto mb-2 opacity-50" />
                          <p>Please select a service category in Step 1 first</p>
                        </div>
                        <button
                          onClick={() => setCurrentStep(1)}
                          className="text-blue-600 hover:text-blue-700 font-medium"
                        >
                          Go back to Step 1
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Step 3: Experience */}
                {currentStep === 3 && (
                  <div className="space-y-4">
                    {/* Years of Experience */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Years of Experience *
                      </label>
                      <select
                        value={formData.experienceYears}
                        onChange={(e) => handleInputChange('experienceYears', e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">Select experience level</option>
                        <option value="0-1">Less than 1 year</option>
                        <option value="1-2">1-2 years</option>
                        <option value="3-5">3-5 years</option>
                        <option value="6-10">6-10 years</option>
                        <option value="10+">10+ years</option>
                      </select>
                      {errors.experienceYears && <p className="text-red-500 text-sm mt-1">{errors.experienceYears}</p>}
                    </div>

                    {/* Hourly Rate */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Hourly Rate *
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <DollarSign className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={formData.hourlyRate}
                          onChange={(e) => handleInputChange('hourlyRate', e.target.value)}
                          className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="0.00"
                        />
                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                          <span className="text-gray-500 text-sm">per hour</span>
                        </div>
                      </div>
                      {errors.hourlyRate && <p className="text-red-500 text-sm mt-1">{errors.hourlyRate}</p>}
                      <p className="text-sm text-gray-500 mt-1">Set your competitive hourly rate</p>
                    </div>

                    {/* Availability */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-3">
                        Availability *
                      </label>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {[
                          { value: 'weekdays', label: 'Weekdays Only', icon: Clock, desc: 'Monday - Friday' },
                          { value: 'weekends', label: 'Weekends Only', icon: Clock, desc: 'Saturday - Sunday' },
                          { value: 'flexible', label: 'Flexible', icon: Clock, desc: 'Any day of the week' }
                        ].map((option) => (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => handleInputChange('availability', option.value)}
                            className={`p-4 rounded-lg border transition-all text-left ${
                              formData.availability === option.value
                                ? 'border-blue-500 bg-blue-50 text-blue-700'
                                : 'border-gray-200 bg-white hover:border-gray-300 text-gray-700'
                            }`}
                          >
                            <div className="flex items-center space-x-3">
                              <option.icon className={`h-5 w-5 ${
                                formData.availability === option.value ? 'text-blue-600' : 'text-gray-400'
                              }`} />
                              <div>
                                <div className="font-medium">{option.label}</div>
                                <div className="text-sm opacity-75">{option.desc}</div>
                              </div>
                              {formData.availability === option.value && (
                                <Check className="h-5 w-5 text-blue-600 ml-auto" />
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Professional Summary */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Professional Summary
                      </label>
                      <textarea
                        value={formData.professionalSummary || ''}
                        onChange={(e) => handleInputChange('professionalSummary', e.target.value)}
                        rows={4}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                        placeholder="Briefly describe your expertise, specializations, and what makes you stand out..."
                      />
                      <p className="text-sm text-gray-500 mt-1">Optional: Help clients understand your unique value proposition</p>
                    </div>

                    {/* Certifications Preview */}
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center space-x-3 mb-3">
                        <Award className="h-5 w-5 text-gray-600" />
                        <h4 className="font-medium text-gray-900">Certifications & Credentials</h4>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">
                        You'll be able to upload your certifications and credentials in the Portfolio step.
                      </p>
                      <div className="flex items-center space-x-2 text-sm text-blue-600">
                        <Shield className="h-4 w-4" />
                        <span>Verified credentials help build trust with clients</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 4: Contact Information */}
                {currentStep === 4 && (
                  <div className="space-y-4">
                    {/* Contact Phone */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Phone className="inline h-4 w-4 mr-2" />
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        value={formData.contactPhone}
                        onChange={(e) => handleInputChange('contactPhone', e.target.value)}
                        className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          errors.contactPhone ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="(555) 123-4567"
                      />
                      {errors.contactPhone && (
                        <p className="text-red-500 text-sm mt-1">{errors.contactPhone}</p>
                      )}
                      <p className="text-sm text-gray-500 mt-1">Clients will use this to contact you directly</p>
                    </div>

                    {/* Contact Email */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Mail className="inline h-4 w-4 mr-2" />
                        Email Address *
                      </label>
                      <input
                        type="email"
                        value={formData.contactEmail}
                        onChange={(e) => handleInputChange('contactEmail', e.target.value)}
                        className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          errors.contactEmail ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="your.email@example.com"
                      />
                      {errors.contactEmail && (
                        <p className="text-red-500 text-sm mt-1">{errors.contactEmail}</p>
                      )}
                      <p className="text-sm text-gray-500 mt-1">For booking confirmations and important updates</p>
                    </div>

                    {/* Service Address */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <MapPin className="inline h-4 w-4 mr-2" />
                        Service Address *
                      </label>
                      <textarea
                        value={formData.address}
                        onChange={(e) => handleInputChange('address', e.target.value)}
                        rows={3}
                        className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none ${
                          errors.address ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="123 Main Street, City, State, ZIP Code"
                      />
                      {errors.address && (
                        <p className="text-red-500 text-sm mt-1">{errors.address}</p>
                      )}
                      <p className="text-sm text-gray-500 mt-1">Your business location or primary service area</p>
                    </div>

                    {/* Contact Preferences */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="flex items-center space-x-3 mb-3">
                        <Phone className="h-5 w-5 text-blue-600" />
                        <h4 className="font-medium text-gray-900">Contact Preferences</h4>
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-center space-x-3">
                          <input
                            type="checkbox"
                            id="phone-contact"
                            defaultChecked
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          <label htmlFor="phone-contact" className="text-sm text-gray-700">
                            Allow phone calls for urgent inquiries
                          </label>
                        </div>
                        <div className="flex items-center space-x-3">
                          <input
                            type="checkbox"
                            id="email-contact"
                            defaultChecked
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          <label htmlFor="email-contact" className="text-sm text-gray-700">
                            Receive booking requests via email
                          </label>
                        </div>
                        <div className="flex items-center space-x-3">
                          <input
                            type="checkbox"
                            id="text-contact"
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          <label htmlFor="text-contact" className="text-sm text-gray-700">
                            Accept text messages for quick updates
                          </label>
                        </div>
                      </div>
                    </div>

                    {/* Response Time */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-3">
                        <Clock className="inline h-4 w-4 mr-2" />
                        Typical Response Time
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { value: 'within-hour', label: 'Within 1 hour', desc: 'For urgent requests' },
                          { value: 'same-day', label: 'Same day', desc: 'Most common' },
                          { value: 'next-day', label: 'Next business day', desc: 'Standard response' },
                          { value: 'within-week', label: 'Within a week', desc: 'For complex projects' }
                        ].map((option) => (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => handleInputChange('responseTime', option.value)}
                            className={`p-3 border rounded-lg text-left transition-all ${
                              formData.responseTime === option.value
                                ? 'border-blue-500 bg-blue-50 text-blue-900'
                                : 'border-gray-300 hover:border-gray-400'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="font-medium">{option.label}</div>
                                <div className="text-sm opacity-75">{option.desc}</div>
                              </div>
                              {formData.responseTime === option.value && (
                                <Check className="h-5 w-5 text-blue-600 ml-auto" />
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 5: Portfolio */}
                {currentStep === 5 && (
                  <div className="space-y-4">
                    {/* Portfolio Images */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-3">
                        <Camera className="inline h-4 w-4 mr-2" />
                        Portfolio Images
                      </label>
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                        <Camera className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600 mb-2">Upload images of your work</p>
                        <p className="text-sm text-gray-500 mb-4">Drag and drop or click to browse</p>
                        <button
                          type="button"
                          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          Choose Files
                        </button>
                      </div>
                      <p className="text-sm text-gray-500 mt-2">
                        Supported formats: JPG, PNG, WebP. Max 5MB per image.
                      </p>
                    </div>

                    {/* Portfolio Preview */}
                    {formData.portfolioImages.length > 0 && (
                      <div>
                        <h4 className="font-medium text-gray-900 mb-3">Portfolio Preview</h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                          {formData.portfolioImages.map((image, index) => (
                            <div key={index} className="relative group">
                              <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                                <img
                                  src={image}
                                  alt={`Portfolio ${index + 1}`}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  const newImages = formData.portfolioImages.filter((_, i) => i !== index);
                                  handleInputChange('portfolioImages', newImages);
                                }}
                                className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Certifications */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-3">
                        <Award className="inline h-4 w-4 mr-2" />
                        Certifications & Credentials
                      </label>
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                        <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600 mb-2">Upload your certifications</p>
                        <p className="text-sm text-gray-500 mb-4">Professional licenses, certificates, awards</p>
                        <button
                          type="button"
                          className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          Upload Certificates
                        </button>
                      </div>
                      <p className="text-sm text-gray-500 mt-2">
                        Supported formats: PDF, JPG, PNG. Max 10MB per file.
                      </p>
                    </div>

                    {/* Certifications Preview */}
                    {formData.certifications.length > 0 && (
                      <div>
                        <h4 className="font-medium text-gray-900 mb-3">Uploaded Certifications</h4>
                        <div className="space-y-3">
                          {formData.certifications.map((cert, index) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                              <div className="flex items-center space-x-3">
                                <FileText className="h-5 w-5 text-gray-600" />
                                <span className="text-sm font-medium text-gray-900">{cert}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  const newCerts = formData.certifications.filter((_, i) => i !== index);
                                  handleInputChange('certifications', newCerts);
                                }}
                                className="p-1 text-red-500 hover:bg-red-50 rounded"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Portfolio Tips */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="flex items-center space-x-3 mb-3">
                        <Star className="h-5 w-5 text-blue-600" />
                        <h4 className="font-medium text-gray-900">Portfolio Tips</h4>
                      </div>
                      <ul className="text-sm text-gray-700 space-y-2">
                        <li className="flex items-start space-x-2">
                          <span className="text-blue-600 mt-1">•</span>
                          <span>Include before/after photos to showcase your work quality</span>
                        </li>
                        <li className="flex items-start space-x-2">
                          <span className="text-blue-600 mt-1">•</span>
                          <span>Add variety - show different types of projects you've completed</span>
                        </li>
                        <li className="flex items-start space-x-2">
                          <span className="text-blue-600 mt-1">•</span>
                          <span>High-quality images get more client attention</span>
                        </li>
                        <li className="flex items-start space-x-2">
                          <span className="text-blue-600 mt-1">•</span>
                          <span>Certifications build trust and credibility with clients</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                )}

                {/* Step 6: Review */}
                {currentStep === 6 && (
                  <div className="space-y-4">
                    {/* Review Header */}
                    <div className="text-center">
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">Review Your Application</h3>
                      <p className="text-gray-600">Please review all information before submitting</p>
                    </div>

                    {/* Basic Info Summary */}
                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                        <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium mr-3">1</div>
                        Basic Information
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium text-gray-700">Business Name:</span>
                          <span className="ml-2 text-gray-900">{formData.businessName || 'Not provided'}</span>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Category:</span>
                          <span className="ml-2 text-gray-900">{formData.serviceCategory || 'Not selected'}</span>
                        </div>
                        <div className="md:col-span-2">
                          <span className="font-medium text-gray-700">Description:</span>
                          <p className="mt-1 text-gray-900">{formData.description || 'Not provided'}</p>
                        </div>
                      </div>
                    </div>

                    {/* Services Summary */}
                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                        <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium mr-3">2</div>
                        Services
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {formData.services.length > 0 ? (
                          formData.services.map((service, index) => (
                            <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                              {service}
                            </span>
                          ))
                        ) : (
                          <span className="text-gray-500">No services selected</span>
                        )}
                      </div>
                    </div>

                    {/* Experience Summary */}
                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                        <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium mr-3">3</div>
                        Experience & Pricing
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="font-medium text-gray-700">Experience:</span>
                          <span className="ml-2 text-gray-900">{formData.experienceYears || 'Not provided'}</span>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Hourly Rate:</span>
                          <span className="ml-2 text-gray-900">${formData.hourlyRate || 'Not provided'}</span>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Availability:</span>
                          <span className="ml-2 text-gray-900 capitalize">{formData.availability || 'Not provided'}</span>
                        </div>
                      </div>
                      {formData.professionalSummary && (
                        <div className="mt-4">
                          <span className="font-medium text-gray-700">Professional Summary:</span>
                          <p className="mt-1 text-gray-900">{formData.professionalSummary}</p>
                        </div>
                      )}
                    </div>

                    {/* Contact Summary */}
                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                        <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium mr-3">4</div>
                        Contact Information
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium text-gray-700">Phone:</span>
                          <span className="ml-2 text-gray-900">{formData.contactPhone || 'Not provided'}</span>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Email:</span>
                          <span className="ml-2 text-gray-900">{formData.contactEmail || 'Not provided'}</span>
                        </div>
                        <div className="md:col-span-2">
                          <span className="font-medium text-gray-700">Address:</span>
                          <p className="mt-1 text-gray-900">{formData.address || 'Not provided'}</p>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Response Time:</span>
                          <span className="ml-2 text-gray-900 capitalize">{formData.responseTime?.replace('-', ' ') || 'Not set'}</span>
                        </div>
                      </div>
                    </div>

                    {/* Portfolio Summary */}
                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                        <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium mr-3">5</div>
                        Portfolio & Certifications
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium text-gray-700">Portfolio Images:</span>
                          <span className="ml-2 text-gray-900">{formData.portfolioImages.length} uploaded</span>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Certifications:</span>
                          <span className="ml-2 text-gray-900">{formData.certifications.length} uploaded</span>
                        </div>
                      </div>
                    </div>

                    {/* Final Confirmation */}
                    <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                      <div className="flex items-center space-x-3 mb-3">
                        <Shield className="h-5 w-5 text-green-600" />
                        <h4 className="font-medium text-gray-900">Ready to Submit</h4>
                      </div>
                      <p className="text-sm text-gray-700 mb-4">
                        By submitting this application, you agree to our terms of service and confirm that all information provided is accurate.
                      </p>
                      <div className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          id="terms-agreement"
                          className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                        />
                        <label htmlFor="terms-agreement" className="text-sm text-gray-700">
                          I agree to the terms of service and privacy policy
                        </label>
                      </div>
                    </div>
                  </div>
                )}

                {/* Navigation Buttons */}
                <div className="flex justify-between mt-6 pt-4 border-t border-gray-100">
                  <button
                    onClick={handlePrevious}
                    disabled={currentStep === 1}
                    className="flex items-center px-6 py-3 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ArrowLeft className="h-5 w-5 mr-2" />
                    Previous
                  </button>

                  {currentStep < steps.length ? (
                    <button
                      onClick={handleNext}
                      className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Next
                      <ArrowRight className="h-5 w-5 ml-2" />
                    </button>
                  ) : (
                    <button
                      onClick={handleSubmit}
                      className="flex items-center px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                      Submit Application
                      <Check className="h-5 w-5 ml-2" />
                    </button>
                  )}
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