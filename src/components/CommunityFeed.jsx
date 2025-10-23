import { useState, useEffect, forwardRef, useImperativeHandle } from "react";
import {
  Heart,
  MessageCircle,
  Share2,
  MoreHorizontal,
  Camera,
  MapPin,
  Clock,
  AlertTriangle,
  HelpCircle,
  CheckCircle,
  Search,
  Bell
} from "lucide-react";
import { dbUtils } from '../utils/database';
import { getAreaForPincode } from '../utils/pincodeAreas';

const CommunityFeed = forwardRef(({ onCreatePost, selectedPincode }, ref) => {
  const [likedPosts, setLikedPosts] = useState(new Set());
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hashtagFilter, setHashtagFilter] = useState('');
  const [filteredPosts, setFilteredPosts] = useState([]);

  // Expose refresh function and hashtag filter to parent component
  useImperativeHandle(ref, () => ({
    refreshPosts: fetchPosts,
    setHashtagFilter: setHashtagFilter
  }));

  // Fetch posts from database
  useEffect(() => {
    fetchPosts();
  }, [selectedPincode]);

  // Filter posts by hashtag
  useEffect(() => {
    if (!hashtagFilter.trim()) {
      setFilteredPosts(posts);
    } else {
      const filtered = posts.filter(post => 
        post.hashtags.some(hashtag => 
          hashtag.toLowerCase().includes(hashtagFilter.toLowerCase().replace('#', ''))
        )
      );
      setFilteredPosts(filtered);
    }
  }, [posts, hashtagFilter]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      let posts;
      
      // Get user's actual pincode for context
      const userData = localStorage.getItem('user');
      let userPincode = '560001'; // Default fallback
      
      if (userData) {
        try {
          const user = JSON.parse(userData);
          const userId = user.id || user.email || 'user_001';
          const profileResponse = await fetch(`/api/profile?userId=${userId}`);
          if (profileResponse.ok) {
            const { profile } = await profileResponse.json();
            if (profile?.pincode) {
              userPincode = profile.pincode;
            }
          }
        } catch (error) {
          console.log('Could not fetch user pincode, using default');
        }
      }

      // Fetch posts based on selected pincode
      if (selectedPincode === 'all') {
        // Show all posts with context about which are local
        posts = await dbUtils.getPostsWithPincodeContext(userPincode, true);
      } else if (selectedPincode) {
        // Show posts from specific pincode
        posts = await dbUtils.getPostsByPincode(selectedPincode);
        // Add context for whether these are local to user
        posts = posts.map(post => ({
          ...post,
          isLocalPost: post.pincode === userPincode
        }));
      } else {
        // Fallback to all posts
        posts = await dbUtils.getAllPosts();
      }
      
      // Helper function to transform address based on pincode
      const transformAddress = (address, pincode) => {
        // If address contains "navi mumbai" or is generic, derive from pincode
        if (!address || address.toLowerCase().includes('navi mumbai') || address === 'Unknown Location') {
          const areaFromPin = getAreaForPincode(pincode);
          return areaFromPin ? `${areaFromPin}, Mumbai` : address;
        }
        return address;
      };

      // Transform database data to match component format
      const transformedPosts = posts.map(post => ({
        id: post.id,
        user: {
          name: post.user?.name || 'Anonymous User',
          avatar: post.user?.avatar_url || `https://i.pravatar.cc/150?u=${post.user_id}`,
          location: transformAddress(post.address, post.pincode) || 'Unknown Location',
          verified: false,
        },
        timestamp: formatTimestamp(post.created_at),
        type: post.post_type || 'general',
        content: post.content,
        image: post.image_urls && post.image_urls.length > 0 ? post.image_urls[0] : null,
        images: post.image_urls || [],
        likes: post.engagement_count || 0,
        comments: 0,
        shares: 0,
        hashtags: post.hashtags || [],
        pincode: post.pincode,
        isLocalPost: post.isLocalPost || false,
        isNearbyPost: post.isNearbyPost || false,
      }));
      
      setPosts(transformedPosts);
      setFilteredPosts(transformedPosts);
    } catch (error) {
      console.error('Error fetching posts:', error);
      // Fallback to sample data if database isn't available
      setPosts(samplePosts);
      setFilteredPosts(samplePosts);
    } finally {
      setLoading(false);
    }
  };

  const formatTimestamp = (timestamp) => {
    const now = new Date();
    const postTime = new Date(timestamp);
    const diffInHours = Math.floor((now - postTime) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    return `${Math.floor(diffInHours / 24)} days ago`;
  };

  // Sample posts data as fallback
  const samplePosts = [
    {
      id: 1,
      user: {
        name: "Priya Sharma",
        avatar: "https://i.pravatar.cc/150?img=1",
        location: "Bandra West, Mumbai",
        verified: true,
      },
      timestamp: "2 hours ago",
      type: "appreciation",
      content:
        "Found this amazing street art near Forum Mall! The local artist community here is just incredible. #LocalArt #Bangalore #StreetArt",
      image:
        "https://images.pexels.com/photos/1340516/pexels-photo-1340516.jpeg?auto=compress&cs=tinysrgb&w=600",
      likes: 24,
      comments: 8,
      shares: 3,
      hashtags: ["#LocalArt", "#Bangalore", "#StreetArt"],
    },
    {
      id: 2,
      user: {
        name: "Rajesh Kumar",
        avatar: "https://i.pravatar.cc/150?img=3",
        location: "Whitefield, Bangalore",
        verified: false,
      },
      timestamp: "4 hours ago",
      type: "service-request",
      content:
        "Anyone knows a good electrician in Whitefield area? My ceiling fan stopped working and need urgent help. Please recommend someone reliable! 🔌",
      likes: 12,
      comments: 15,
      shares: 2,
      hashtags: ["#Help", "#Electrician", "#Whitefield"],
      priority: "urgent",
    },
    {
      id: 3,
      user: {
        name: "Maya Patel",
        avatar: "https://i.pravatar.cc/150?img=5",
        location: "HSR Layout, Bangalore",
        verified: true,
      },
      timestamp: "6 hours ago",
      type: "community-event",
      content:
        "Organizing a community clean-up drive this Sunday at HSR Lake. Join us to make our neighborhood cleaner and greener! 🌱 Time: 7 AM - 10 AM",
      image:
        "https://images.pexels.com/photos/2409799/pexels-photo-2409799.jpeg?auto=compress&cs=tinysrgb&w=600",
      likes: 45,
      comments: 23,
      shares: 12,
      hashtags: ["#Community", "#CleanUp", "#HSRLayout", "#Environment"],
    },
    {
      id: 4,
      user: {
        name: "Arun Reddy",
        avatar: "https://i.pravatar.cc/150?img=8",
        location: "BTM Layout, Bangalore",
        verified: false,
      },
      timestamp: "8 hours ago",
      type: "complaint",
      content:
        "Road condition near BTM 2nd Stage is terrible! Multiple potholes causing accidents. When will BBMP fix this? It's been 3 months since I first complained. #FixOurRoads",
      image:
        "https://images.pexels.com/photos/1546901/pexels-photo-1546901.jpeg?auto=compress&cs=tinysrgb&w=600",
      likes: 67,
      comments: 31,
      shares: 18,
      hashtags: ["#FixOurRoads", "#BBMP", "#BTMLayout", "#Infrastructure"],
      priority: "high",
    },
    {
      id: 5,
      user: {
        name: "Sneha Iyer",
        avatar: "https://i.pravatar.cc/150?img=9",
        location: "Indiranagar, Bangalore",
        verified: true,
      },
      timestamp: "12 hours ago",
      type: "safety-concern",
      content:
        "Street lights not working on 12th Main Road, Indiranagar since last week. Very unsafe for evening walks, especially for women. Please report to authorities.",
      likes: 34,
      comments: 19,
      shares: 8,
      hashtags: ["#Safety", "#StreetLights", "#Indiranagar", "#WomenSafety"],
      priority: "high",
    },
    {
      id: 6,
      user: {
        name: "Ravi Menon",
        avatar: "https://i.pravatar.cc/150?img=10",
        location: "Jayanagar, Bangalore",
        verified: false,
      },
      timestamp: "1 day ago",
      type: "lost-found",
      content:
        "FOUND: Small brown puppy near Jayanagar 4th Block park. Very friendly, seems lost. Has a red collar but no tag. Please share if anyone is missing their pet! 🐕",
      image:
        "https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg?auto=compress&cs=tinysrgb&w=600",
      likes: 28,
      comments: 12,
      shares: 25,
      hashtags: ["#LostPet", "#Found", "#Jayanagar", "#HelpAnimals"],
    },
    {
      id: 7,
      user: {
        name: "Deepa Krishnan",
        avatar: "https://i.pravatar.cc/150?img=11",
        location: "Malleshwaram, Bangalore",
        verified: true,
      },
      timestamp: "1 day ago",
      type: "water-complaint",
      content:
        "No water supply in our area for 3 days now! Malleshwaram 8th Cross residents are facing severe water crisis. BWSSB not responding to our calls. When will this be resolved?",
      likes: 89,
      comments: 45,
      shares: 32,
      hashtags: ["#WaterCrisis", "#BWSSB", "#Malleshwaram", "#BasicNeeds"],
      priority: "critical",
    },
  ];

  const getPostTypeIcon = (type, priority) => {
    switch (type) {
      case "complaint":
      case "water-complaint":
        return (
          <AlertTriangle
            size={16}
            className={`${priority === "critical" ? "text-red-500" : priority === "high" ? "text-orange-500" : "text-yellow-500"}`}
          />
        );
      case "service-request":
        return <HelpCircle size={16} className="text-blue-500" />;
      case "safety-concern":
        return <AlertTriangle size={16} className="text-red-500" />;
      case "lost-found":
        return <Search size={16} className="text-purple-500" />;
      case "community-event":
        return <CheckCircle size={16} className="text-green-500" />;
      case "local-alert":
        return <Bell size={16} className="text-yellow-500" />;
      default:
        return null;
    }
  };

  const getPostTypeLabel = (type) => {
    switch (type) {
      case "complaint":
        return "Complaint";
      case "water-complaint":
        return "Water Issue";
      case "service-request":
        return "Service Request";
      case "safety-concern":
        return "Safety Alert";
      case "lost-found":
        return "Lost & Found";
      case "community-event":
        return "Community Event";
      case "appreciation":
        return "Community Post";
      case "local-alert":
        return "Local Alert";
      default:
        return "Post";
    }
  };

  const handleLike = (postId) => {
    setLikedPosts((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(postId)) {
        newSet.delete(postId);
      } else {
        newSet.add(postId);
      }
      return newSet;
    });
  };

  return (
    <div className="space-y-4 sm:space-y-6 p-3 sm:p-4 md:p-6">
      {/* Create Post Prompt */}
      <div className="bg-background-card rounded-xl border border-border p-3 sm:p-4 md:p-6">
        <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Camera size={16} sm:size={20} className="text-primary" />
          </div>
          <button
            onClick={onCreatePost}
            className="flex-1 text-left px-3 sm:px-4 py-2 sm:py-3 bg-background rounded-full text-text-secondary hover:bg-background-card transition-all duration-150 text-sm sm:text-base min-h-[44px] flex items-center"
          >
            What's happening in your neighborhood?
          </button>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex gap-2 mt-3 sm:mt-4 flex-wrap">
          <button className="px-2.5 sm:px-3 py-1.5 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-full text-xs font-medium hover:bg-red-100 dark:hover:bg-red-900/30 transition-all duration-150 min-h-[32px]">
            🚨 Report Issue
          </button>
          <button className="px-2.5 sm:px-3 py-1.5 bg-success/10 text-success rounded-full text-xs font-medium hover:bg-success/20 transition-all duration-150 min-h-[32px]">
            📅 Create Event
          </button>
        </div>
      </div>

      {/* Hashtag Search */}
      <div className="bg-background-card rounded-xl border border-border p-3 sm:p-4 md:p-6">
        <div className="flex items-center gap-2 sm:gap-3">
          <Search size={18} className="text-text-secondary flex-shrink-0" />
          <input
            type="text"
            placeholder="Search by hashtag (e.g., #community, #help)"
            value={hashtagFilter}
            onChange={(e) => setHashtagFilter(e.target.value)}
            className="flex-1 bg-transparent text-text-primary placeholder-text-secondary focus:outline-none text-sm sm:text-base"
          />
          {hashtagFilter && (
            <button
              onClick={() => setHashtagFilter('')}
              className="text-text-secondary hover:text-text-primary transition-colors text-sm"
            >
              Clear
            </button>
          )}
        </div>
        {hashtagFilter && (
          <div className="mt-2 text-xs text-text-secondary">
            {filteredPosts.length} post{filteredPosts.length !== 1 ? 's' : ''} found
          </div>
        )}
      </div>

      {/* Posts Feed */}
      <div className="space-y-4 sm:space-y-6">
        {filteredPosts.map((post) => (
          <div
            key={post.id}
            className="bg-background-card rounded-xl border border-border overflow-hidden"
          >
            {/* Post Header */}
            <div className="p-3 sm:p-4 md:p-6 pb-2 sm:pb-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2 sm:gap-3 flex-1 min-w-0">
                  <img
                    src={post.user.avatar}
                    alt={post.user.name}
                    className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1 sm:gap-2 flex-wrap">
                      <h3 className="font-semibold text-text-primary font-inter text-sm sm:text-base truncate">
                        {post.user.name}
                      </h3>
                      {post.user.verified && (
                        <div className="w-3 h-3 sm:w-4 sm:h-4 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                          <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 bg-white rounded-full"></div>
                        </div>
                      )}
                      {/* Post Type Badge */}
                      <div className="flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-full bg-background flex-shrink-0">
                        {getPostTypeIcon(post.type, post.priority)}
                        <span className="text-xs font-medium text-text-secondary">
                          {getPostTypeLabel(post.type)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm text-text-secondary mt-0.5 flex-wrap">
                      <div className="flex items-center gap-1">
                        <MapPin size={10} sm:size={12} />
                        <span className="truncate max-w-[120px] sm:max-w-none">{post.user.location}</span>
                        {/* Pincode indicator */}
                        {post.pincode && (
                          <span className="text-xs text-text-secondary">({post.pincode})</span>
                        )}
                        {/* Local/Nearby indicator */}
                        {selectedPincode === 'all' && (
                          <>
                            {post.isLocalPost && (
                              <span className="px-1.5 py-0.5 bg-green-100 text-green-700 text-xs rounded-full font-medium">
                                Local
                              </span>
                            )}
                            {post.isNearbyPost && !post.isLocalPost && (
                              <span className="px-1.5 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">
                                Nearby
                              </span>
                            )}
                          </>
                        )}
                      </div>
                      <span className="hidden sm:inline">•</span>
                      <div className="flex items-center gap-1">
                        <Clock size={10} sm:size={12} />
                        <span>{post.timestamp}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <button className="p-1.5 sm:p-2 hover:bg-background rounded-full transition-all duration-150 flex-shrink-0 min-w-[44px] min-h-[44px] flex items-center justify-center">
                  <MoreHorizontal
                    size={18} sm:size={20}
                    className="text-text-secondary"
                  />
                </button>
              </div>
            </div>

            {/* Post Content */}
            <div className="px-3 sm:px-4 md:px-6 pb-2 sm:pb-3">
              <p className="text-text-primary font-inter leading-relaxed text-sm sm:text-base">
                {post.content}
              </p>
              {post.hashtags && (
                <div className="mt-2 flex flex-wrap gap-1 sm:gap-2">
                  {post.hashtags.map((tag, index) => (
                    <span
                      key={index}
                      onClick={() => setHashtagFilter(tag.startsWith('#') ? tag : `#${tag}`)}
                      className="text-primary hover:underline cursor-pointer text-xs sm:text-sm transition-colors hover:text-primary/80"
                    >
                      {tag.startsWith('#') ? tag : `#${tag}`}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Post Image */}
            {post.image && (
              <div className="px-3 sm:px-4 md:px-6 pb-2 sm:pb-3">
                <img
                  src={post.image}
                  alt="Post content"
                  className="w-full h-48 sm:h-64 md:h-80 object-cover rounded-lg"
                />
              </div>
            )}

            {/* Post Actions */}
            <div className="px-3 sm:px-4 md:px-6 py-2 sm:py-3 border-t border-border">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 sm:gap-6">
                  <button
                    onClick={() => handleLike(post.id)}
                    className={`flex items-center gap-1 sm:gap-2 transition-all duration-150 min-w-[44px] min-h-[44px] justify-center sm:justify-start ${
                      likedPosts.has(post.id)
                        ? "text-error"
                        : "text-text-secondary hover:text-error"
                    }`}
                  >
                    <Heart
                      size={18} sm:size={20}
                      className={likedPosts.has(post.id) ? "fill-current" : ""}
                    />
                    <span className="text-xs sm:text-sm font-medium">
                      {post.likes + (likedPosts.has(post.id) ? 1 : 0)}
                    </span>
                  </button>

                  <button className="flex items-center gap-1 sm:gap-2 text-text-secondary hover:text-primary transition-all duration-150 min-w-[44px] min-h-[44px] justify-center sm:justify-start">
                    <MessageCircle size={18} sm:size={20} />
                    <span className="text-xs sm:text-sm font-medium">{post.comments}</span>
                  </button>

                  <button className="flex items-center gap-1 sm:gap-2 text-text-secondary hover:text-success transition-all duration-150 min-w-[44px] min-h-[44px] justify-center sm:justify-start">
                    <Share2 size={18} sm:size={20} />
                    <span className="text-xs sm:text-sm font-medium">{post.shares}</span>
                  </button>
                </div>

                {/* Additional action for complaints/service requests */}
                {(post.type === "complaint" ||
                  post.type === "service-request" ||
                  post.type === "water-complaint" ||
                  post.type === "safety-concern") && (
                  <button className="px-3 sm:px-4 py-1.5 sm:py-2 bg-primary/10 text-primary rounded-lg text-xs sm:text-sm font-medium hover:bg-primary/20 transition-all duration-150 min-h-[44px] flex items-center">
                    {post.type === "service-request" ? "Offer Help" : "Support"}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Load More */}
      <div className="text-center py-3 sm:py-4">
        <button className="px-4 sm:px-6 py-2 sm:py-3 bg-background-card border border-border rounded-lg text-text-secondary hover:bg-background transition-all duration-150 font-inter text-sm sm:text-base min-h-[44px]">
          Load More Posts
        </button>
      </div>
    </div>
  );
});

export default CommunityFeed;
