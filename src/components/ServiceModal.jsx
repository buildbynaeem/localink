import { useState } from "react";
import { useNavigate } from "react-router";
import {
  X,
  Users,
  UserPlus,
  ArrowRight,
  Star,
  Shield,
  Clock
} from "lucide-react";

export default function ServiceModal({ isOpen, onClose }) {
  const navigate = useNavigate();

  const handleNeedService = () => {
    onClose();
    navigate('/professional/find-service');
  };

  const handleProvideService = () => {
    onClose();
    navigate('/professional/become-provider');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[9999] p-4">
      <div className="bg-background-card rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-border animate-in fade-in-0 zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-border">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-text-primary">Professional Services</h2>
            <p className="text-text-secondary mt-1 text-sm sm:text-base">Choose how you'd like to get started</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-background rounded-full transition-colors flex-shrink-0"
          >
            <X className="h-5 w-5 sm:h-6 sm:w-6 text-text-secondary" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6">
          <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
            
            {/* Need Service Option */}
            <div className="group cursor-pointer" onClick={handleNeedService}>
              <div className="bg-gradient-to-br from-primary/10 to-primary/20 border-2 border-primary/30 rounded-xl p-4 sm:p-6 hover:border-primary hover:shadow-lg transition-all duration-200 h-full">
                <div className="flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 bg-primary/20 rounded-full mb-3 sm:mb-4 group-hover:bg-primary/30 transition-colors">
                  <Users className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                </div>
                
                <h3 className="text-lg sm:text-xl font-semibold text-text-primary mb-2 sm:mb-3">I Need Service</h3>
                <p className="text-text-secondary mb-3 sm:mb-4 text-sm sm:text-base">
                  Find trusted local professionals for your service needs. Browse by category and connect with verified providers.
                </p>
                
                <div className="space-y-2 mb-3 sm:mb-4">
                  <div className="flex items-center text-xs sm:text-sm text-text-secondary">
                    <Star className="h-3 w-3 sm:h-4 sm:w-4 text-yellow-500 mr-2 flex-shrink-0" />
                    <span>Verified professionals with ratings</span>
                  </div>
                  <div className="flex items-center text-xs sm:text-sm text-text-secondary">
                    <Shield className="h-3 w-3 sm:h-4 sm:w-4 text-green-500 mr-2 flex-shrink-0" />
                    <span>Secure booking and payments</span>
                  </div>
                  <div className="flex items-center text-xs sm:text-sm text-text-secondary">
                    <Clock className="h-3 w-3 sm:h-4 sm:w-4 text-primary mr-2 flex-shrink-0" />
                    <span>Quick response times</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-primary font-medium text-sm sm:text-base">Browse Services</span>
                  <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 text-primary group-hover:translate-x-1 transition-transform flex-shrink-0" />
                </div>
              </div>
            </div>

            {/* Provide Service Option */}
            <div className="group cursor-pointer" onClick={handleProvideService}>
              <div className="bg-gradient-to-br from-success/10 to-success/20 border-2 border-success/30 rounded-xl p-4 sm:p-6 hover:border-success hover:shadow-lg transition-all duration-200 h-full">
                <div className="flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 bg-success/20 rounded-full mb-3 sm:mb-4 group-hover:bg-success/30 transition-colors">
                  <Briefcase className="h-6 w-6 sm:h-8 sm:w-8 text-success" />
                </div>
                
                <h3 className="text-lg sm:text-xl font-semibold text-text-primary mb-2 sm:mb-3">I Provide Services</h3>
                <p className="text-text-secondary mb-3 sm:mb-4 text-sm sm:text-base">
                  Join our network of trusted professionals. Register your business and start connecting with local customers.
                </p>
                
                <div className="space-y-2 mb-3 sm:mb-4">
                  <div className="flex items-center text-xs sm:text-sm text-text-secondary">
                    <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-success mr-2 flex-shrink-0" />
                    <span>Grow your business reach</span>
                  </div>
                  <div className="flex items-center text-xs sm:text-sm text-text-secondary">
                    <DollarSign className="h-3 w-3 sm:h-4 sm:w-4 text-green-500 mr-2 flex-shrink-0" />
                    <span>Secure payment processing</span>
                  </div>
                  <div className="flex items-center text-xs sm:text-sm text-text-secondary">
                    <Users className="h-3 w-3 sm:h-4 sm:w-4 text-success mr-2 flex-shrink-0" />
                    <span>Access to local customers</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-success font-medium text-sm sm:text-base">Join Network</span>
                  <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 text-success group-hover:translate-x-1 transition-transform flex-shrink-0" />
                </div>
              </div>
            </div>

          </div>

          {/* Popular Categories */}
          <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-border">
            <h4 className="text-base sm:text-lg font-semibold text-text-primary mb-3 sm:mb-4">Popular Categories</h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 sm:gap-3">
              {['Home Cleaning', 'Plumbing', 'Electrical', 'Gardening', 'Tutoring', 'Pet Care', 'Moving', 'Repairs'].map((category) => (
                <div key={category} className="bg-background hover:bg-background-hover border border-border rounded-lg p-2 sm:p-3 text-center cursor-pointer transition-colors">
                  <span className="text-xs sm:text-sm text-text-secondary">{category}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-border">
            <div className="grid grid-cols-3 gap-3 sm:gap-6 text-center">
              <div className="bg-background border border-border rounded-lg p-3 sm:p-4">
                <div className="text-lg sm:text-2xl font-bold text-primary">500+</div>
                <div className="text-xs sm:text-sm text-text-secondary">Professionals</div>
              </div>
              <div className="bg-background border border-border rounded-lg p-3 sm:p-4">
                <div className="text-lg sm:text-2xl font-bold text-success">1000+</div>
                <div className="text-xs sm:text-sm text-text-secondary">Services</div>
              </div>
              <div className="bg-background border border-border rounded-lg p-3 sm:p-4">
                <div className="text-lg sm:text-2xl font-bold text-yellow-500">4.8★</div>
                <div className="text-xs sm:text-sm text-text-secondary">Rating</div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}