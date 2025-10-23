import React, { useState, useEffect, useRef } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import CommunityFeed from "../components/CommunityFeed";
import TrendingPanel from "../components/TrendingPanel";
import CreatePostModal from "../components/CreatePostModal";
import RequestServiceModal from "../components/RequestServiceModal";
import EmergencyBanner from "../components/EmergencyBanner";
import { dbUtils } from "../utils/database";
import { useUser } from "../utils/useUser";
import { getAreaForPincode } from "../utils/pincodeAreas";

export default function Homepage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [showRequestService, setShowRequestService] = useState(false);
  const [selectedPincode, setSelectedPincode] = useState('');
  const { user } = useUser();
  const communityFeedRef = useRef<any>(null);

  // Load user's pincode from profile on component mount
  useEffect(() => {
    const loadUserPincode = async () => {
      try {
        const userData = localStorage.getItem('user');
        let userId = 'user_001'; // Default fallback
        
        if (userData) {
          const user = JSON.parse(userData);
          userId = user.id || user.email || 'user_001';
        }

        const profileResponse = await fetch(`/api/profile?userId=${userId}`);
        if (profileResponse.ok) {
          const { profile } = await profileResponse.json();
          if (profile?.pincode) {
            setSelectedPincode(profile.pincode);
          } else {
            // Default to a common Bangalore pincode if no profile pincode
            setSelectedPincode('560001');
          }
        } else {
          // Default to a common Bangalore pincode if no profile
          setSelectedPincode('560001');
        }
      } catch (error) {
        console.error('Error loading user pincode:', error);
        // Default to a common Bangalore pincode on error
        setSelectedPincode('560001');
      }
    };

    loadUserPincode();
  }, []);

  const handlePincodeChange = (newPincode: string) => {
    setSelectedPincode(newPincode);
    // Optionally save to localStorage for persistence
    localStorage.setItem('selectedPincode', newPincode);
  };

  const handleHashtagClick = (hashtag: string) => {
    // Communicate with CommunityFeed to filter by hashtag
    if (communityFeedRef.current && communityFeedRef.current.setHashtagFilter) {
      communityFeedRef.current.setHashtagFilter(hashtag.startsWith('#') ? hashtag : `#${hashtag}`);
    }
  };

  const handleCreatePost = async (postData: any) => {
    try {
      // Get user ID from localStorage (same logic as profile page)
      const userData = localStorage.getItem('user');
      let userId = 'user_001'; // Default fallback
      let currentUser: any = null;
      
      if (userData) {
        const user = JSON.parse(userData);
        userId = user.id || user.email || 'user_001';
      }

      // Try to get existing user profile data from SQLite
      let userProfile: any = null;
      try {
        const profileResponse = await fetch(`/api/profile?userId=${userId}`);
        if (profileResponse.ok) {
          const { profile } = await profileResponse.json();
          userProfile = profile;
          
          // Check for locally stored avatar first, then use profile picture
          const localAvatar = localStorage.getItem(`profile_avatar_${userId}`);
          const avatarToUse = localAvatar || profile.profile_picture_url || 'https://i.pravatar.cc/150?u=' + userId;
          
          // Create user object with profile data
          const userForInMemoryDB = {
            name: profile.full_name || profile.username || "User",
            email: userData ? JSON.parse(userData).email || `${userId}@localink.com` : `${userId}@localink.com`,
            avatar_url: avatarToUse
          };

          // Create or get user in in-memory database with the specific userId
          currentUser = await dbUtils.createUserWithId(userId, userForInMemoryDB);
        }
      } catch (profileError) {
        console.log("Could not fetch profile data, using fallback user");
      }

      // If no profile found, create a basic user
      if (!currentUser) {
        // Check for locally stored avatar first
        const localAvatar = localStorage.getItem(`profile_avatar_${userId}`);
        const avatarToUse = localAvatar || 'https://i.pravatar.cc/150?u=' + userId;
        
        const userForInMemoryDB = {
          name: "User",
          email: `${userId}@localink.com`,
          avatar_url: avatarToUse
        };
        
        currentUser = await dbUtils.createUserWithId(userId, userForInMemoryDB);
      }

      // Derive address from selected pincode if user didn't provide one
      const areaFromPin = selectedPincode ? getAreaForPincode(selectedPincode) : null;
      const derivedAddressFromPin = areaFromPin ? `${areaFromPin}, Mumbai (${selectedPincode})` : '';

      // Create the post using dbUtils
      const newPost = await dbUtils.createPost({
        user_id: currentUser.id,
        title: postData.title || postData.content.substring(0, 100),
        content: postData.content,
        post_type: postData.post_type || 'general',
        address: postData.address || derivedAddressFromPin || userProfile?.address || '',
        pincode: selectedPincode || userProfile?.pincode || '',
        hashtags: postData.hashtags || [],
        image_urls: postData.image_urls || [],
        privacy_level: postData.privacy_level || 'public'
      });

      console.log("Post successfully created:", newPost);
      setShowCreatePost(false);
      
      // Optionally refresh the feed or show success message
      window.location.reload(); // Simple refresh to show the new post
    } catch (error) {
      console.error("Error creating post:", error);
      alert("Failed to create post. Please try again.");
    }
  };

  return (
    <div className="flex h-screen bg-background">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 lg:z-auto ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:block`}
      >
        <Sidebar onClose={() => setSidebarOpen(false)} />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-0">
        <Header
          onMenuClick={() => setSidebarOpen(true)}
          onCreatePost={() => setShowCreatePost(true)}
          onRequestService={() => setShowRequestService(true)}
          rightActions={null}
          currentPincode={selectedPincode}
          onPincodeChange={handlePincodeChange}
        />
        <EmergencyBanner />
        
        {/* Content Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Main Feed */}
          <div className="flex-1 overflow-y-auto">
            {React.createElement(CommunityFeed as any, {
               ref: communityFeedRef,
               selectedPincode: selectedPincode,
               onCreatePost: () => setShowCreatePost(true)
             })}
          </div>

          {/* Right Sidebar - Hidden on mobile and tablet, visible on desktop */}
          <div className="hidden xl:block xl:w-80 flex-shrink-0 overflow-y-auto border-l border-border">
            <div className="sticky top-4">
              <TrendingPanel onHashtagClick={handleHashtagClick} selectedPincode={selectedPincode} />
            </div>
          </div>
        </div>
      </div>

      {/* Create Post Modal */}
      <CreatePostModal
        isOpen={showCreatePost}
        onClose={() => setShowCreatePost(false)}
        onSubmit={handleCreatePost}
      />

      {/* Request Service Modal */}
      <RequestServiceModal
        isOpen={showRequestService}
        onClose={() => setShowRequestService(false)}
      />
    </div>
  );
}