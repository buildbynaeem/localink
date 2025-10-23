import { useState } from "react";
import { useNavigate } from "react-router";
import {
  X,
  MapPin,
  Phone,
  Mail,
  Calendar,
  DollarSign,
  Clock,
  AlertCircle,
  CheckCircle,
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
  Truck,
  User
} from "lucide-react";

export default function RequestServiceModal({ isOpen, onClose }) {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  
  const [formData, setFormData] = useState({
    serviceCategory: '',
    title: '',
    description: '',
    budgetMin: '',
    budgetMax: '',
    timeline: '',
    urgency: 'normal',
    address: '',
    contactName: '',
    contactPhone: '',
    contactEmail: '',
    preferredContactMethod: 'phone'
  });

  const serviceCategories = [
    { id: 'home', name: 'Home Services', icon: Home, services: ['Plumbing', 'Electrical', 'Cleaning', 'Repairs', 'Painting', 'Gardening'] },
    { id: 'automotive', name: 'Automotive', icon: Car, services: ['Car Repair', 'Detailing', 'Towing', 'Maintenance', 'Inspection'] },
    { id: 'beauty', name: 'Beauty & Wellness', icon: Scissors, services: ['Hair Styling', 'Massage', 'Nails', 'Spa', 'Makeup'] },
    { id: 'photography', name: 'Photography', icon: Camera, services: ['Wedding', 'Portrait', 'Event', 'Commercial', 'Product'] },
    { id: 'tech', name: 'Tech Support', icon: Laptop, services: ['Computer Repair', 'Setup', 'Training', 'Recovery', 'Installation'] },
    { id: 'health', name: 'Health & Fitness', icon: Heart, services: ['Personal Training', 'Nutrition', 'Therapy', 'Yoga', 'Physiotherapy'] },
    { id: 'education', name: 'Education', icon: GraduationCap, services: ['Tutoring', 'Music Lessons', 'Language', 'Skills', 'Coaching'] },
    { id: 'food', name: 'Food & Catering', icon: Utensils, services: ['Catering', 'Personal Chef', 'Meal Prep', 'Baking', 'Event Catering'] }
  ];

  const urgencyOptions = [
    { value: 'urgent', label: 'Urgent (Within 24 hours)', color: 'text-red-600', bgColor: 'bg-red-50 border-red-200' },
    { value: 'normal', label: 'Normal (Within a week)', color: 'text-blue-600', bgColor: 'bg-blue-50 border-blue-200' },
    { value: 'flexible', label: 'Flexible (No rush)', color: 'text-green-600', bgColor: 'bg-green-50 border-green-200' }
  ];

  const timelineOptions = [
    'ASAP',
    'Within 24 hours',
    'Within 3 days',
    'Within a week',
    'Within 2 weeks',
    'Within a month',
    'Flexible timing'
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    try {
      // Submit service request to API
      const response = await fetch('/api/service-requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          budget_min: parseFloat(formData.budgetMin) || 0,
          budget_max: parseFloat(formData.budgetMax) || 0,
          service_category: formData.serviceCategory,
          contact_name: formData.contactName,
          contact_phone: formData.contactPhone,
          contact_email: formData.contactEmail,
          preferred_contact_method: formData.preferredContactMethod
        }),
      });

      if (response.ok) {
        setSubmitSuccess(true);
        setTimeout(() => {
          onClose();
          setSubmitSuccess(false);
          setCurrentStep(1);
          setFormData({
            serviceCategory: '',
            title: '',
            description: '',
            budgetMin: '',
            budgetMax: '',
            timeline: '',
            urgency: 'normal',
            address: '',
            contactName: '',
            contactPhone: '',
            contactEmail: '',
            preferredContactMethod: 'phone'
          });
        }, 2000);
      } else {
        throw new Error('Failed to submit request');
      }
    } catch (error) {
      console.error('Error submitting service request:', error);
      alert('Failed to submit service request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const canProceedToStep2 = formData.serviceCategory && formData.title && formData.description;
  const canProceedToStep3 = formData.budgetMin && formData.timeline && formData.urgency;
  const canSubmit = formData.address && formData.contactName && formData.contactPhone;

  if (!isOpen) return null;

  if (submitSuccess) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[9999] p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Request Submitted!</h3>
          <p className="text-gray-600 mb-4">
            Your service request has been submitted successfully. Local professionals will contact you soon.
          </p>
          <div className="text-sm text-gray-500">
            You'll receive responses within 24 hours
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[9999] p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Request Service</h2>
            <p className="text-gray-600 mt-1">Tell us what you need help with</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="h-6 w-6 text-gray-500" />
          </button>
        </div>

        {/* Progress Steps */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  step <= currentStep 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-200 text-gray-600'
                }`}>
                  {step}
                </div>
                <div className={`ml-2 text-sm font-medium ${
                  step <= currentStep ? 'text-blue-600' : 'text-gray-500'
                }`}>
                  {step === 1 && 'Service Details'}
                  {step === 2 && 'Budget & Timeline'}
                  {step === 3 && 'Contact Info'}
                </div>
                {step < 3 && (
                  <div className={`w-12 h-0.5 mx-4 ${
                    step < currentStep ? 'bg-blue-600' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="p-6">
          
          {/* Step 1: Service Details */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  What type of service do you need? *
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {serviceCategories.map((category) => {
                    const IconComponent = category.icon;
                    return (
                      <button
                        key={category.id}
                        onClick={() => handleInputChange('serviceCategory', category.id)}
                        className={`p-4 border-2 rounded-lg text-center transition-all ${
                          formData.serviceCategory === category.id
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <IconComponent className="h-6 w-6 mx-auto mb-2" />
                        <div className="text-xs font-medium">{category.name}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Service Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="e.g., Kitchen sink repair, Car brake inspection"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Detailed Description *
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Please describe what you need help with, any specific requirements, and current situation..."
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          )}

          {/* Step 2: Budget & Timeline */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Budget Range *
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Minimum Budget</label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="number"
                        value={formData.budgetMin}
                        onChange={(e) => handleInputChange('budgetMin', e.target.value)}
                        placeholder="0"
                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Maximum Budget</label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="number"
                        value={formData.budgetMax}
                        onChange={(e) => handleInputChange('budgetMax', e.target.value)}
                        placeholder="1000"
                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  When do you need this service? *
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {timelineOptions.map((timeline) => (
                    <button
                      key={timeline}
                      onClick={() => handleInputChange('timeline', timeline)}
                      className={`p-3 border-2 rounded-lg text-sm font-medium transition-all ${
                        formData.timeline === timeline
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {timeline}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Urgency Level *
                </label>
                <div className="space-y-3">
                  {urgencyOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => handleInputChange('urgency', option.value)}
                      className={`w-full p-4 border-2 rounded-lg text-left transition-all ${
                        formData.urgency === option.value
                          ? `${option.bgColor} border-current ${option.color}`
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className={`font-medium ${option.color}`}>
                        {option.label}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Contact Information */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Service Location *
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    placeholder="Enter your address or location"
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Name *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={formData.contactName}
                    onChange={(e) => handleInputChange('contactName', e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number *
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="tel"
                      value={formData.contactPhone}
                      onChange={(e) => handleInputChange('contactPhone', e.target.value)}
                      placeholder="+1 (555) 123-4567"
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="email"
                      value={formData.contactEmail}
                      onChange={(e) => handleInputChange('contactEmail', e.target.value)}
                      placeholder="your@email.com"
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Preferred Contact Method
                </label>
                <div className="flex space-x-4">
                  <button
                    onClick={() => handleInputChange('preferredContactMethod', 'phone')}
                    className={`flex items-center px-4 py-2 border-2 rounded-lg transition-all ${
                      formData.preferredContactMethod === 'phone'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Phone className="h-4 w-4 mr-2" />
                    Phone Call
                  </button>
                  <button
                    onClick={() => handleInputChange('preferredContactMethod', 'email')}
                    className={`flex items-center px-4 py-2 border-2 rounded-lg transition-all ${
                      formData.preferredContactMethod === 'email'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Mail className="h-4 w-4 mr-2" />
                    Email
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200">
          <div className="flex space-x-3">
            {currentStep > 1 && (
              <button
                onClick={prevStep}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Previous
              </button>
            )}
          </div>
          
          <div className="flex space-x-3">
            {currentStep < 3 ? (
              <button
                onClick={nextStep}
                disabled={
                  (currentStep === 1 && !canProceedToStep2) ||
                  (currentStep === 2 && !canProceedToStep3)
                }
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={!canSubmit || isSubmitting}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Submitting...
                  </>
                ) : (
                  'Submit Request'
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}