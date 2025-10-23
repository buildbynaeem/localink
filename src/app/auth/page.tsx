import { useState } from "react";
import { 
  Mail, 
  Phone, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight,
  Users,
  ArrowLeft
} from "lucide-react";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [authMethod, setAuthMethod] = useState("email"); // email, phone
  const [formData, setFormData] = useState({
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    name: "",
    otp: ""
  });
  const [step, setStep] = useState("auth"); // auth, otp
  const [loading, setLoading] = useState(false);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      if (authMethod === "phone" && !isLogin) {
        setStep("otp");
      } else {
        // Store user data (in real app, this would come from API)
        localStorage.setItem('user', JSON.stringify({
          email: formData.email,
          isAuthenticated: true
        }));
        
        // Redirect to home page
        window.location.href = '/';
      }
      setLoading(false);
    }, 1500);
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate OTP verification
    setTimeout(() => {
      console.log("OTP verified, navigating to profile completion");
      
      // Store user data (in real app, this would come from API)
      localStorage.setItem('user', JSON.stringify({
        email: formData.email,
        isAuthenticated: true
      }));
      
      // Redirect to home page
      window.location.href = '/';
      setLoading(false);
    }, 1000);
  };

  if (step === "otp") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Back Button */}
          <button
            onClick={() => setStep("auth")}
            className="flex items-center gap-2 text-text-secondary hover:text-text-primary mb-6"
          >
            <ArrowLeft size={18} />
            <span className="text-sm">Back</span>
          </button>

          {/* OTP Form */}
          <div className="bg-background-card rounded-2xl border border-border p-8 shadow-xl">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-green-500 rounded-xl mx-auto mb-4 flex items-center justify-center">
                <Phone size={28} className="text-white" />
              </div>
              <h1 className="text-2xl font-bold text-text-primary mb-2 font-sora">
                Verify Phone Number
              </h1>
              <p className="text-text-secondary font-inter">
                We sent a code to {formData.phone}
              </p>
            </div>

            {/* OTP Input */}
            <form onSubmit={handleOtpSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  Enter OTP
                </label>
                <input
                  type="text"
                  value={formData.otp}
                  onChange={(e) => handleInputChange("otp", e.target.value)}
                  placeholder="6-digit code"
                  className="w-full h-12 px-4 border border-border rounded-xl bg-background-card text-text-primary text-center text-xl tracking-widest font-mono focus:border-blue-500 outline-none transition-all duration-200"
                  maxLength={6}
                />
              </div>

              <button
                type="submit"
                disabled={loading || formData.otp.length !== 6}
                className="w-full h-12 bg-gradient-to-r from-blue-500 to-green-500 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    Verify & Continue
                    <ArrowRight size={18} />
                  </>
                )}
              </button>

              <div className="text-center">
                <button
                  type="button"
                  className="text-sm text-blue-500 hover:text-blue-600 font-medium"
                >
                  Resend Code
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-green-500 rounded-2xl mx-auto mb-4 flex items-center justify-center">
            <Users size={32} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-text-primary mb-2 font-sora">
            LocalConnect
          </h1>
          <p className="text-text-secondary font-inter">
            Your neighborhood community hub
          </p>
        </div>

        {/* Auth Form */}
        <div className="bg-background-card rounded-2xl border border-border p-8 shadow-xl">
          {/* Tab Switcher */}
          <div className="flex mb-6">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-3 text-center rounded-lg transition-all duration-200 ${
                isLogin
                  ? "bg-blue-50 text-blue-600 font-semibold"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-3 text-center rounded-lg transition-all duration-200 ${
                !isLogin
                  ? "bg-blue-50 text-blue-600 font-semibold"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Auth Method Switcher */}
          <div className="flex mb-6 bg-background rounded-lg p-1 border border-border">
            <button
              onClick={() => setAuthMethod("email")}
              className={`flex-1 py-2 text-center rounded-md transition-all duration-200 text-sm font-medium ${
                authMethod === "email"
                  ? "bg-background-card text-text-primary shadow-sm"
                  : "text-text-secondary"
              }`}
            >
              <Mail size={16} className="inline mr-2" />
              Email
            </button>
            <button
              onClick={() => setAuthMethod("phone")}
              className={`flex-1 py-2 text-center rounded-md transition-all duration-200 text-sm font-medium ${
                authMethod === "phone"
                  ? "bg-background-card text-text-primary shadow-sm"
                  : "text-text-secondary"
              }`}
            >
              <Phone size={16} className="inline mr-2" />
              Phone
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name Field (Sign Up Only) */}
            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full h-12 px-4 border border-border rounded-xl bg-background-card text-text-primary focus:border-blue-500 outline-none transition-all duration-200"
                  required
                />
              </div>
            )}

            {/* Email/Phone Field */}
            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                {authMethod === "email" ? "Email Address" : "Phone Number"}
              </label>
              <div className="relative">
                <input
                  type={authMethod === "email" ? "email" : "tel"}
                  value={authMethod === "email" ? formData.email : formData.phone}
                  onChange={(e) => handleInputChange(authMethod, e.target.value)}
                  placeholder={authMethod === "email" ? "Enter your email" : "+91 98765 43210"}
                  className="w-full h-12 px-4 pl-12 border border-border rounded-xl bg-background-card text-text-primary focus:border-blue-500 outline-none transition-all duration-200"
                  required
                />
                {authMethod === "email" ? (
                  <Mail size={18} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-text-secondary" />
                ) : (
                  <Phone size={18} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-text-secondary" />
                )}
              </div>
            </div>

            {/* Password Field (Email Auth Only) */}
            {authMethod === "email" && (
              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={(e) => handleInputChange("password", e.target.value)}
                    placeholder="Enter your password"
                    className="w-full h-12 px-4 pl-12 pr-12 border border-border rounded-xl bg-background-card text-text-primary focus:border-blue-500 outline-none transition-all duration-200"
                    required
                  />
                  <Lock size={18} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-text-secondary" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-text-secondary hover:text-text-primary"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            )}

            {/* Confirm Password (Sign Up + Email Only) */}
            {!isLogin && authMethod === "email" && (
              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={formData.confirmPassword}
                    onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
                    placeholder="Confirm your password"
                    className="w-full h-12 px-4 pl-12 border border-border rounded-xl bg-background-card text-text-primary focus:border-blue-500 outline-none transition-all duration-200"
                    required
                  />
                  <Lock size={18} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-text-secondary" />
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-gradient-to-r from-blue-500 to-green-500 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2 mt-6"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  {isLogin ? "Sign In" : (authMethod === "phone" ? "Send OTP" : "Create Account")}
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center my-6">
            <div className="flex-1 h-px bg-border"></div>
            <span className="px-4 text-sm text-text-secondary">or</span>
            <div className="flex-1 h-px bg-border"></div>
          </div>

          {/* Google Sign In */}
          <button className="w-full h-12 border border-border rounded-xl font-medium text-text-primary hover:bg-background transition-all duration-200 flex items-center justify-center gap-3">
            <div className="w-5 h-5">
              <svg viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
            </div>
            Continue with Google
          </button>

          {/* Forgot Password */}
          {isLogin && authMethod === "email" && (
            <div className="text-center mt-4">
              <button className="text-sm text-blue-500 hover:text-blue-600 font-medium">
                Forgot your password?
              </button>
            </div>
          )}

          {/* Terms */}
          {!isLogin && (
            <p className="text-xs text-text-secondary text-center mt-4">
              By signing up, you agree to our{" "}
              <button className="text-blue-500 hover:text-blue-600">Terms of Service</button>
              {" "}and{" "}
              <button className="text-blue-500 hover:text-blue-600">Privacy Policy</button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}