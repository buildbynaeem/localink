import { useState, useRef, useEffect } from "react";
// @ts-ignore
import Sidebar from "../../components/Sidebar";
// @ts-ignore
import Header from "../../components/Header";
import {
  User,
  Settings,
  Bell,
  Shield,
  MapPin,
  Phone,
  Mail,
  Calendar,
  Camera,
  Edit3,
  Save,
  X,
  Eye,
  EyeOff,
  Trash2,
  Download,
  Upload,
  Star,
  Award,
  Clock,
  Heart,
  Briefcase,
  Home,
  Globe,
  Lock,
  CreditCard,
  HelpCircle,
  LogOut,
  ChevronRight,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  Smartphone,
  Monitor,
  Palette,
  Languages,
  Navigation,
  Package,
  Plus,
  MoreVertical,
} from "lucide-react";
import { useGeolocation } from "../../hooks/useGeolocation";
import { reverseGeocodeDetails } from "../../utils/geocoding";

export default function ProfilePage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState({
    push: true,
    email: false,
    sms: true,
    marketing: false,
  });
  const [privacy, setPrivacy] = useState({
    profileVisibility: "public",
    showEmail: false,
    showPhone: false,
  });
  const [preferences, setPreferences] = useState({
    language: "en",
    timezone: "UTC",
    currency: "USD",
    theme: "light",
  });
  
  // Geolocation + Auto Pincode wiring
  const { location, loading: geoLoading, error: geoError, getCurrentLocation } = useGeolocation();
  const [autoPinLoading, setAutoPinLoading] = useState(false);

  useEffect(() => {
    if (autoPinLoading && location) {
      (async () => {
        try {
          const details = await reverseGeocodeDetails(location.lat, location.lng);
          setUserProfile((prev) => ({
            ...prev,
            pincode: details.postalCode || prev.pincode,
            location: details.address || prev.location,
          }));
        } catch (e) {
          // ignore
        } finally {
          setAutoPinLoading(false);
        }
      })();
    }
  }, [location, autoPinLoading]);

  const handleAutoPincode = () => {
    setAutoPinLoading(true);
    getCurrentLocation();
  };
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(true);

  const [userProfile, setUserProfile] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    bio: "",
    avatar: "/api/placeholder/120/120",
    joinDate: "January 2023",
    rating: 0,
    reviewsCount: 0,
    servicesBooked: 0,
    postsShared: 0,
    address: "",
    pincode: "",
  });

  // Load user profile data from database
  useEffect(() => {
    const loadProfileData = async () => {
      try {
        setLoading(true);
        
        // Get user ID from localStorage
        const userData = localStorage.getItem('user');
        let userId = 'user_001'; // Default fallback
        
        if (userData) {
          const user = JSON.parse(userData);
          userId = user.id || user.email || 'user_001';
        }

        // Fetch profile data
        const profileResponse = await fetch(`/api/profile?userId=${userId}`);
        if (profileResponse.ok) {
          const { profile } = await profileResponse.json();
          
          // Fetch profile stats
          const statsResponse = await fetch(`/api/profile/stats?userId=${userId}`);
          let stats = { stats: { services_booked: 0, posts_shared: 0, comments_made: 0, rating: 0 }, totalReviews: 0 };
          
          if (statsResponse.ok) {
            stats = await statsResponse.json();
          }

          // Check for locally stored avatar first
          const localAvatar = localStorage.getItem(`profile_avatar_${userId}`);
          const avatarToUse = localAvatar || profile.profile_picture_url || "/api/placeholder/120/120";

          // Update profile state with database data
          setUserProfile({
            name: profile.full_name || profile.username || "User",
            email: userData ? JSON.parse(userData).email || "" : "",
            phone: profile.phone || "",
            location: profile.address || "",
            bio: profile.bio || "",
            avatar: avatarToUse,
            joinDate: new Date(profile.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
            rating: stats.stats.rating || 0,
            reviewsCount: stats.totalReviews || 0,
            servicesBooked: stats.stats.services_booked || 0,
            postsShared: stats.stats.posts_shared || 0,
            address: profile.address || "",
            pincode: profile.pincode || "",
          });
        } else {
          console.log('Profile not found, using default values');
        }
      } catch (error) {
        console.error('Error loading profile data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadProfileData();
  }, []);

  const tabs = [
    { id: "profile", name: "Profile", icon: User },
    { id: "listings", name: "My Listings", icon: Package },
    { id: "settings", name: "Settings", icon: Settings },
    { id: "notifications", name: "Notifications", icon: Bell },
    { id: "privacy", name: "Privacy", icon: Shield },
    { id: "preferences", name: "Preferences", icon: Globe },
  ];

  const handleProfileUpdate = (field: string, value: string) => {
    setUserProfile(prev => ({ ...prev, [field]: value }));
  };

  const saveProfile = async () => {
    try {
      setLoading(true);
      
      // Get user ID from localStorage
      const userData = localStorage.getItem('user');
      let userId = 'user_001'; // Default fallback
      
      if (userData) {
        const user = JSON.parse(userData);
        userId = user.id || user.email || 'user_001';
      }

      // Prepare profile data for API
      const profileData = {
        userId: userId,
        fullName: userProfile.name,
        phone: userProfile.phone,
        address: userProfile.location,
        pincode: userProfile.pincode || '000000', // Default pincode if not provided
        bio: userProfile.bio
      };

      // Call the API to update profile
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(profileData)
      });

      if (response.ok) {
        const result = await response.json();
        console.log('Profile updated successfully:', result);
        setIsEditing(false);
        
        // Show success message (you can add a toast notification here)
        alert('Profile updated successfully!');
      } else {
        const error = await response.json();
        console.error('Error updating profile:', error);
        alert('Failed to update profile: ' + (error.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error saving profile:', error);
      alert('Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select a valid image file.');
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size should be less than 5MB.');
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        
        // Update the profile state
        setUserProfile(prev => ({ ...prev, avatar: result }));
        
        // Save to localStorage to persist across page reloads
        const userData = localStorage.getItem('user');
        let userId = 'user_001';
        if (userData) {
          const user = JSON.parse(userData);
          userId = user.id || user.email || 'user_001';
        }
        
        // Store the uploaded image in localStorage with user-specific key
        localStorage.setItem(`profile_avatar_${userId}`, result);
        
        // Here you could also save to the backend
        // saveProfileImage(result);
      };
      reader.onerror = () => {
        alert('Error reading the image file.');
      };
      reader.readAsDataURL(file);
    }
    
    // Clear the input value so the same file can be selected again
    event.target.value = '';
  };

  const renderProfileTab = () => (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="bg-background-card rounded-lg border border-border p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <div className="relative">
            <div className="w-24 h-24 bg-background-hover rounded-full flex items-center justify-center overflow-hidden">
              {userProfile.avatar && userProfile.avatar !== "/api/placeholder/120/120" ? (
                <img 
                  src={userProfile.avatar} 
                  alt="Profile" 
                  className="w-full h-full object-cover rounded-full"
                />
              ) : (
                <User size={32} className="text-text-secondary" />
              )}
            </div>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="absolute -bottom-2 -right-2 w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center hover:bg-primary/90 transition-colors"
            >
              <Camera size={16} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </div>
          
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-text-primary">{userProfile.name}</h2>
            <p className="text-text-secondary">{userProfile.email}</p>
            <div className="flex items-center gap-4 mt-2">
              <div className="flex items-center gap-1">
                <Star size={16} className="text-yellow-500 fill-current" />
                <span className="text-sm font-medium text-text-primary">{userProfile.rating}</span>
                <span className="text-sm text-text-secondary">({userProfile.reviewsCount} reviews)</span>
              </div>
              <div className="flex items-center gap-1 text-sm text-text-secondary">
                <Clock size={16} />
                <span>Member since {userProfile.joinDate}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-background-card rounded-lg border border-border p-6 text-center">
          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-3">
            <Briefcase size={24} className="text-primary" />
          </div>
          <div className="text-2xl font-bold text-text-primary">{userProfile.servicesBooked}</div>
          <div className="text-sm text-text-secondary">Services Booked</div>
        </div>
        
        <div className="bg-background-card rounded-lg border border-border p-6 text-center">
          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-3">
            <Heart size={24} className="text-primary" />
          </div>
          <div className="text-2xl font-bold text-text-primary">{userProfile.postsShared}</div>
          <div className="text-sm text-text-secondary">Posts Shared</div>
        </div>
        
        <div className="bg-background-card rounded-lg border border-border p-6 text-center">
          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-3">
            <Star size={24} className="text-primary" />
          </div>
          <div className="text-2xl font-bold text-text-primary">{userProfile.reviewsCount}</div>
          <div className="text-sm text-text-secondary">Reviews</div>
        </div>
      </div>

      {/* Profile Form */}
      <div className="bg-background-card rounded-lg border border-border p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-text-primary">Personal Information</h3>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/10 rounded-lg transition-colors"
          >
            {isEditing ? (
              <>
                <X size={16} />
                Cancel
              </>
            ) : (
              <>
                <Edit3 size={16} />
                Edit
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Full Name
            </label>
            {isEditing ? (
              <input
                type="text"
                value={userProfile.name}
                onChange={(e) => handleProfileUpdate("name", e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-text-primary"
              />
            ) : (
              <div className="px-3 py-2 bg-background-hover rounded-lg text-text-primary">
                {userProfile.name}
              </div>
            )}
          </div>



          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Email Address
            </label>
            {isEditing ? (
              <input
                type="email"
                value={userProfile.email}
                onChange={(e) => handleProfileUpdate("email", e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-text-primary"
              />
            ) : (
              <div className="px-3 py-2 bg-background-hover rounded-lg text-text-primary">
                {userProfile.email}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Phone Number
            </label>
            {isEditing ? (
              <input
                type="tel"
                value={userProfile.phone}
                onChange={(e) => handleProfileUpdate("phone", e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-text-primary"
              />
            ) : (
              <div className="px-3 py-2 bg-background-hover rounded-lg text-text-primary">
                {userProfile.phone}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Location
            </label>
            {isEditing ? (
              <input
                type="text"
                value={userProfile.location}
                onChange={(e) => handleProfileUpdate("location", e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-text-primary"
              />
            ) : (
              <div className="px-3 py-2 bg-background-hover rounded-lg text-text-primary">
                {userProfile.location}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Pincode
            </label>
            {isEditing ? (
              <>
                <input
                  type="text"
                  value={userProfile.pincode}
                  onChange={(e) => handleProfileUpdate("pincode", e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-text-primary"
                  placeholder="Enter your pincode"
                />
                <div className="flex items-center gap-2 mt-2 text-sm text-text-secondary">
                  <button
                    type="button"
                    onClick={handleAutoPincode}
                    disabled={autoPinLoading || geoLoading}
                    className="flex items-center gap-1 px-2 py-1 rounded-md border border-border hover:bg-background-hover disabled:opacity-50"
                  >
                    <MapPin size={14} className="text-primary" />
                    <span>{autoPinLoading || geoLoading ? "Locating..." : "Auto"}</span>
                  </button>
                  <span>Use current location to fill pincode</span>
                  {geoError && autoPinLoading ? (
                    <span className="text-red-500 ml-2">{String(geoError)}</span>
                  ) : null}
                </div>
              </>
            ) : (
              <div className="px-3 py-2 bg-background-hover rounded-lg text-text-primary">
                {userProfile.pincode || 'Not provided'}
              </div>
            )}
         </div>

        <div>
          <label className="block text-sm font-medium text-text-primary mb-2">
            Bio
          </label>
          {isEditing ? (
            <textarea
              value={userProfile.bio}
              onChange={(e) => handleProfileUpdate("bio", e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-text-primary"
              placeholder="Tell us about yourself..."
            />
          ) : (
            <div className="px-3 py-2 bg-background-hover rounded-lg text-text-primary min-h-[100px]">
              {userProfile.bio || 'No bio provided'}
            </div>
          )}
        </div>
        </div>

        {isEditing && (
          <div className="flex justify-end gap-3 mt-6">
            <button
              onClick={() => setIsEditing(false)}
              className="px-4 py-2 text-sm font-medium text-text-secondary hover:bg-background-hover rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={saveProfile}
              disabled={loading}
              className="px-4 py-2 text-sm font-medium bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save size={16} />
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        )}
      </div>
    </div>
  );

  const renderSettingsTab = () => (
    <div className="space-y-6">
      <div className="bg-background-card rounded-lg border border-border p-6">
        <h2 className="text-xl font-semibold text-text-primary mb-6">
          Account Settings
        </h2>
        
        <div className="space-y-4">
          <button className="w-full flex items-center justify-between p-4 bg-background-hover rounded-lg hover:bg-background-hover/80 transition-colors">
            <div className="flex items-center gap-3">
              <Lock size={20} className="text-text-secondary" />
              <div className="text-left">
                <div className="font-medium text-text-primary">Change Password</div>
                <div className="text-sm text-text-secondary">Update your account password</div>
              </div>
            </div>
            <ChevronRight size={20} className="text-text-secondary" />
          </button>

          <button className="w-full flex items-center justify-between p-4 bg-background-hover rounded-lg hover:bg-background-hover/80 transition-colors">
            <div className="flex items-center gap-3">
              <CreditCard size={20} className="text-text-secondary" />
              <div className="text-left">
                <div className="font-medium text-text-primary">Payment Methods</div>
                <div className="text-sm text-text-secondary">Manage your payment options</div>
              </div>
            </div>
            <ChevronRight size={20} className="text-text-secondary" />
          </button>

          <button className="w-full flex items-center justify-between p-4 bg-background-hover rounded-lg hover:bg-background-hover/80 transition-colors">
            <div className="flex items-center gap-3">
              <Download size={20} className="text-text-secondary" />
              <div className="text-left">
                <div className="font-medium text-text-primary">Export Data</div>
                <div className="text-sm text-text-secondary">Download your account data</div>
              </div>
            </div>
            <ChevronRight size={20} className="text-text-secondary" />
          </button>

          <button className="w-full flex items-center justify-between p-4 bg-red-50 rounded-lg hover:bg-red-100 transition-colors">
            <div className="flex items-center gap-3">
              <Trash2 size={20} className="text-red-600" />
              <div className="text-left">
                <div className="font-medium text-red-700">Delete Account</div>
                <div className="text-sm text-red-600">Permanently delete your account</div>
              </div>
            </div>
            <ChevronRight size={20} className="text-red-400" />
          </button>
        </div>
      </div>
    </div>
  );

  const renderNotificationsTab = () => (
    <div className="bg-background-card rounded-lg border border-border p-6">
      <h2 className="text-xl font-semibold text-text-primary mb-6">
        Notification Preferences
      </h2>
      
      <div className="space-y-6">
        {Object.entries(notifications).map(([key, value]) => (
          <div key={key} className="flex items-center justify-between">
            <div>
              <div className="font-medium text-text-primary capitalize">
                {key.replace(/([A-Z])/g, ' $1').trim()} Notifications
              </div>
              <div className="text-sm text-text-secondary">
                {key === 'push' && 'Receive push notifications on your device'}
                {key === 'email' && 'Receive notifications via email'}
                {key === 'sms' && 'Receive notifications via SMS'}
                {key === 'marketing' && 'Receive marketing and promotional content'}
              </div>
            </div>
            <button
              onClick={() => setNotifications(prev => ({ ...prev, [key]: !value }))}
              className={`w-12 h-6 rounded-full relative transition-colors ${
                value ? 'bg-primary' : 'bg-background-hover'
              }`}
            >
              <div
                className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${
                  value ? 'translate-x-6' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  const renderPrivacyTab = () => (
    <div className="bg-background-card rounded-lg border border-border p-6">
      <h2 className="text-xl font-semibold text-text-primary mb-6">
        Privacy Settings
      </h2>
      
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-text-primary mb-2">
            Profile Visibility
          </label>
          <select
            value={privacy.profileVisibility}
            onChange={(e) => setPrivacy(prev => ({ ...prev, profileVisibility: e.target.value }))}
            className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-text-primary"
          >
            <option value="public">Public</option>
            <option value="friends">Friends Only</option>
            <option value="private">Private</option>
          </select>
        </div>

        {Object.entries(privacy).filter(([key]) => key !== 'profileVisibility').map(([key, value]) => (
          <div key={key} className="flex items-center justify-between">
            <div>
              <div className="font-medium text-text-primary capitalize">
                {key.replace(/([A-Z])/g, ' $1').trim()}
              </div>
              <div className="text-sm text-text-secondary">
                {key === 'showEmail' && 'Display your email address on your profile'}
                {key === 'showPhone' && 'Display your phone number on your profile'}
              </div>
            </div>
            <button
              onClick={() => setPrivacy(prev => ({ ...prev, [key]: !value }))}
              className={`w-12 h-6 rounded-full relative transition-colors ${
                value ? 'bg-primary' : 'bg-background-hover'
              }`}
            >
              <div
                className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${
                  value ? 'translate-x-6' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  const renderPreferencesTab = () => (
    <div className="space-y-6">
      <div className="bg-background-card rounded-lg border border-border p-6">
        <h2 className="text-xl font-semibold text-text-primary mb-6">
          General Preferences
        </h2>
        
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Language
            </label>
            <select
              value={preferences.language}
              onChange={(e) => setPreferences(prev => ({ ...prev, language: e.target.value }))}
              className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-text-primary"
            >
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Time Zone
            </label>
            <select
              value={preferences.timezone}
              onChange={(e) => setPreferences(prev => ({ ...prev, timezone: e.target.value }))}
              className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-text-primary"
            >
              <option value="UTC">UTC</option>
              <option value="EST">Eastern Time</option>
              <option value="PST">Pacific Time</option>
              <option value="CST">Central Time</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Currency
            </label>
            <select
              value={preferences.currency}
              onChange={(e) => setPreferences(prev => ({ ...prev, currency: e.target.value }))}
              className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-text-primary"
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
              <option value="CAD">CAD ($)</option>
            </select>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-text-primary">Dark Mode</div>
              <div className="text-sm text-text-secondary">
                Switch between light and dark themes
              </div>
            </div>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`w-12 h-6 rounded-full relative transition-colors ${
                darkMode ? 'bg-primary' : 'bg-background-hover'
              }`}
            >
              <div
                className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${
                  darkMode ? 'translate-x-6' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      <div className="bg-background-card rounded-lg border border-border p-6">
        <h2 className="text-xl font-semibold text-text-primary mb-6">
          Quick Actions
        </h2>
        
        <div className="space-y-3">
          <button className="w-full flex items-center justify-between p-4 bg-background-hover rounded-lg hover:bg-background-hover/80 transition-colors">
            <div className="flex items-center gap-3">
              <HelpCircle size={20} className="text-text-secondary" />
              <div>
                <div className="font-medium text-text-primary">Help & Support</div>
                <div className="text-sm text-text-secondary">Get help with your account</div>
              </div>
            </div>
            <ChevronRight size={20} className="text-text-secondary" />
          </button>

          <button className="w-full flex items-center justify-between p-4 bg-background-hover rounded-lg hover:bg-background-hover/80 transition-colors">
            <div className="flex items-center gap-3">
              <Mail size={20} className="text-text-secondary" />
              <div>
                <div className="font-medium text-text-primary">Contact Us</div>
                <div className="text-sm text-text-secondary">Send us your feedback</div>
              </div>
            </div>
            <ChevronRight size={20} className="text-text-secondary" />
          </button>

          <button className="w-full flex items-center justify-between p-4 bg-red-50 rounded-lg hover:bg-red-100 transition-colors">
            <div className="flex items-center gap-3">
              <LogOut size={20} className="text-red-600" />
              <div>
                <div className="font-medium text-red-700">Sign Out</div>
                <div className="text-sm text-red-600">Sign out of your account</div>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );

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
          currentPincode={userProfile.pincode || '560001'}
          onPincodeChange={() => {}}
        />

        {/* Content area below header */}
        <div className="flex-1 overflow-hidden">
          <div className="h-full overflow-y-auto">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              {/* Page Header */}
              <div className="bg-background-card rounded-lg border border-border p-6 mb-6">
                <h1 className="text-3xl font-bold text-text-primary">
                  My Profile
                </h1>
                <p className="text-text-secondary mt-1">
                  Manage your account settings and preferences
                </p>
              </div>

              {/* Main Content */}
              <div>
                {loading ? (
                  <div className="bg-background-card rounded-lg border border-border p-8 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-text-secondary">Loading profile data...</p>
                  </div>
                ) : (
                  <>
                    {activeTab === "profile" && renderProfileTab()}
                    {activeTab === "settings" && renderSettingsTab()}
                    {activeTab === "notifications" && renderNotificationsTab()}
                    {activeTab === "privacy" && renderPrivacyTab()}
                    {activeTab === "preferences" && renderPreferencesTab()}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


  const renderListingsTab = () => {
    const [listingFilter, setListingFilter] = useState("all");
    const [myListings] = useState([
      {
        id: 1,
        title: "iPhone 14 Pro Max - Excellent Condition",
        price: "₹85,000",
        category: "Electronics",
        status: "active",
        views: 45,
        favorites: 12,
        postedDate: "2024-01-15",
        image: "/api/placeholder/100/100",
      },
      {
        id: 2,
        title: "MacBook Air M2 - Like New",
        price: "₹95,000",
        category: "Electronics", 
        status: "sold",
        views: 78,
        favorites: 23,
        postedDate: "2024-01-10",
        image: "/api/placeholder/100/100",
      },
      {
        id: 3,
        title: "Vintage Leather Sofa Set",
        price: "₹25,000",
        category: "Furniture",
        status: "pending",
        views: 32,
        favorites: 8,
        postedDate: "2024-01-20",
        image: "/api/placeholder/100/100",
      },
    ]);

    const filteredListings = myListings.filter(listing => 
      listingFilter === "all" || listing.status === listingFilter
    );

    return (
      <div className="space-y-6">
        {/* Listings Header */}
        <div className="bg-background-card rounded-lg border border-border p-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-xl font-semibold text-text-primary">My Product Listings</h2>
              <p className="text-text-secondary">Manage your products and track performance</p>
            </div>
            <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2">
              <Plus size={16} />
              Add New Product
            </button>
          </div>
        </div>

        {/* Listing Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-background-card rounded-lg border border-border p-4">
            <div className="text-2xl font-bold text-text-primary">{myListings.length}</div>
            <div className="text-sm text-text-secondary">Total Listings</div>
          </div>
          <div className="bg-background-card rounded-lg border border-border p-4">
            <div className="text-2xl font-bold text-success">{myListings.filter(l => l.status === 'active').length}</div>
            <div className="text-sm text-text-secondary">Active</div>
          </div>
          <div className="bg-background-card rounded-lg border border-border p-4">
            <div className="text-2xl font-bold text-primary">{myListings.filter(l => l.status === 'sold').length}</div>
            <div className="text-sm text-text-secondary">Sold</div>
          </div>
          <div className="bg-background-card rounded-lg border border-border p-4">
            <div className="text-2xl font-bold text-text-primary">{myListings.reduce((sum, l) => sum + l.views, 0)}</div>
            <div className="text-sm text-text-secondary">Total Views</div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="bg-background-card rounded-lg border border-border p-6">
          <div className="flex gap-2 mb-6">
            {[
              { id: "all", name: "All Listings", count: myListings.length },
              { id: "active", name: "Active", count: myListings.filter(l => l.status === 'active').length },
              { id: "pending", name: "Pending", count: myListings.filter(l => l.status === 'pending').length },
              { id: "sold", name: "Sold", count: myListings.filter(l => l.status === 'sold').length },
            ].map((filter) => (
              <button
                key={filter.id}
                onClick={() => setListingFilter(filter.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  listingFilter === filter.id
                    ? "bg-primary text-white"
                    : "bg-background text-text-secondary hover:text-text-primary hover:bg-background-hover"
                }`}
              >
                {filter.name} ({filter.count})
              </button>
            ))}
          </div>

          {/* Listings List */}
          <div className="space-y-4">
            {filteredListings.map((listing) => (
              <div key={listing.id} className="border border-border rounded-lg p-4 hover:bg-background-hover transition-colors">
                <div className="flex gap-4">
                  <img
                    src={listing.image}
                    alt={listing.title}
                    className="w-20 h-20 object-cover rounded-lg"
                  />
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-medium text-text-primary">{listing.title}</h3>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          listing.status === 'active' ? 'bg-success/10 text-success' :
                          listing.status === 'sold' ? 'bg-primary/10 text-primary' :
                          'bg-warning/10 text-warning'
                        }`}>
                          {listing.status.charAt(0).toUpperCase() + listing.status.slice(1)}
                        </span>
                        <button className="p-1 text-text-secondary hover:text-text-primary">
                          <MoreVertical size={16} />
                        </button>
                      </div>
                    </div>
                    <div className="text-lg font-semibold text-text-primary mb-2">{listing.price}</div>
                    <div className="flex items-center gap-4 text-sm text-text-secondary">
                      <span>{listing.category}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Eye size={14} />
                        {listing.views} views
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Heart size={14} />
                        {listing.favorites} favorites
                      </span>
                      <span>•</span>
                      <span>Posted {new Date(listing.postedDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredListings.length === 0 && (
            <div className="text-center py-12">
              <Package size={48} className="mx-auto text-text-secondary mb-4" />
              <h3 className="text-lg font-medium text-text-primary mb-2">No listings found</h3>
              <p className="text-text-secondary mb-4">
                {listingFilter === "all" 
                  ? "You haven't created any product listings yet."
                  : `No ${listingFilter} listings found.`
                }
              </p>
              <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
                Create Your First Listing
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };