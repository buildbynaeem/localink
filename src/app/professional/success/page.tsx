'use client';

import { useNavigate } from "react-router";
import { Check, ArrowRight, Star, Shield, Clock, Users } from "lucide-react";

export default function SuccessPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        
        {/* Success Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
          
          {/* Success Icon */}
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Check className="h-10 w-10 text-green-600" />
          </div>

          {/* Success Message */}
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Welcome to LocalConnect!
          </h1>
          <p className="text-lg text-gray-600 mb-8">
            Congratulations! Your professional profile is now live and ready to receive service requests from clients.
          </p>

          {/* What's Available Now */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-8">
            <h2 className="text-xl font-semibold text-green-900 mb-4">You're all set! Here's what you can do now:</h2>
            
            <div className="space-y-4">
              <div className="flex items-start text-left">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-4 mt-1">
                  <Users className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Start Receiving Requests</h3>
                  <p className="text-sm text-gray-600">Your profile is immediately visible to clients looking for your services in your area.</p>
                </div>
              </div>

              <div className="flex items-start text-left">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-4 mt-1">
                  <Clock className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Manage Your Schedule</h3>
                  <p className="text-sm text-gray-600">Update your availability and manage bookings through your professional dashboard.</p>
                </div>
              </div>

              <div className="flex items-start text-left">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mr-4 mt-1">
                  <Star className="h-4 w-4 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Build Your Reputation</h3>
                  <p className="text-sm text-gray-600">Provide excellent service to earn positive reviews and grow your client base.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Benefits Reminder */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
            <h3 className="font-semibold text-blue-900 mb-3">Benefits of Being a LocalConnect Professional</h3>
            <div className="grid md:grid-cols-2 gap-4 text-sm text-blue-800">
              <div className="flex items-center">
                <Star className="h-4 w-4 mr-2" />
                <span>Build your reputation with reviews</span>
              </div>
              <div className="flex items-center">
                <Shield className="h-4 w-4 mr-2" />
                <span>Secure payment processing</span>
              </div>
              <div className="flex items-center">
                <Users className="h-4 w-4 mr-2" />
                <span>Access to local customer base</span>
              </div>
              <div className="flex items-center">
                <Clock className="h-4 w-4 mr-2" />
                <span>Flexible scheduling tools</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/professional')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center"
            >
              Back to Professional Hub
              <ArrowRight className="h-5 w-5 ml-2" />
            </button>
            
            <button
              onClick={() => navigate('/')}
              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Return to Home
            </button>
          </div>

          {/* Contact Info */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-600">
              Questions about your application? Contact us at{' '}
              <a href="mailto:support@localconnect.com" className="text-blue-600 hover:text-blue-800">
                support@localconnect.com
              </a>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}