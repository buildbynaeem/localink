'use client';

import React, { useState, useEffect } from 'react';
import { Users, UserPlus, Heart, Search, Bell, UserCheck, UserX } from 'lucide-react';
// @ts-ignore
import Sidebar from "../../components/Sidebar";
// @ts-ignore
import Header from "../../components/Header";

interface User {
  user_id?: string;
  friend_id?: string;
  follower_id?: string;
  following_id?: string;
  username: string;
  full_name: string;
  profile_picture_url?: string;
  pincode: string;
  bio?: string;
  is_following?: boolean;
  has_pending_request?: boolean;
  is_friend?: boolean;
  mutual_friends_count?: number;
  friendship_date?: string;
  follow_date?: string;
}

interface FriendRequest {
  id: string;
  requester_id: string;
  requested_id: string;
  message?: string;
  username: string;
  full_name: string;
  profile_picture_url?: string;
  created_at: string;
}

interface ConnectionStats {
  friends_count: number;
  followers_count: number;
  following_count: number;
  pending_requests_count: number;
}

export default function SocialPage() {
  const [activeTab, setActiveTab] = useState('friends');
  const [friends, setFriends] = useState<User[]>([]);
  const [followers, setFollowers] = useState<User[]>([]);
  const [following, setFollowing] = useState<User[]>([]);
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([]);
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [suggestions, setSuggestions] = useState<User[]>([]);
  const [stats, setStats] = useState<ConnectionStats>({
    friends_count: 0,
    followers_count: 0,
    following_count: 0,
    pending_requests_count: 0
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [profileUsername, setProfileUsername] = useState<string | null>(null);
  const [usernameInput, setUsernameInput] = useState('');
  const [profileExists, setProfileExists] = useState<boolean>(false);
  const [settingUsername, setSettingUsername] = useState(false);
  const [showUsernamePanel, setShowUsernamePanel] = useState(false);

  useEffect(() => {
    // Get user ID from localStorage
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        const user = JSON.parse(userData);
        // Use a valid user ID format, defaulting to user_001 for demo
        setCurrentUserId(user.id || user.user_id || 'user_001');
      } catch (error) {
        console.error('Error parsing user data:', error);
        // Default to user_001 for demo purposes
        setCurrentUserId('user_001');
      }
    } else {
      // Default to user_001 for demo purposes when no user data exists
      setCurrentUserId('user_001');
    }
  }, []);

  useEffect(() => {
    if (currentUserId) {
      loadConnectionStats();
      loadSuggestions();
      if (activeTab === 'friends') loadFriends();
      else if (activeTab === 'followers') loadFollowers();
      else if (activeTab === 'following') loadFollowing();
      else if (activeTab === 'requests') loadFriendRequests();
      // Load own profile for username status
      loadSelfProfile();
    }
  }, [activeTab, currentUserId]);

  const loadConnectionStats = async () => {
    try {
      const response = await fetch(`/api/social/stats?userId=${currentUserId}`);
      if (response.ok) {
        const data = await response.json();
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const loadSelfProfile = async () => {
    if (!currentUserId) return;
    try {
      const res = await fetch(`/api/profile?userId=${currentUserId}`);
      if (res.ok) {
        const data = await res.json();
        const uname = data?.profile?.username || null;
        setProfileUsername(uname);
        setProfileExists(!!data?.exists);
        if (!uname) setUsernameInput('');
      }
    } catch (error) {
      console.error('Error loading self profile:', error);
    }
  };

  const handleSetUsername = async () => {
    if (!currentUserId) return;
    const username = usernameInput.trim();
    if (!username) {
      alert('Please enter a username');
      return;
    }
    try {
      setSettingUsername(true);
      const resp = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUserId, username })
      });
      if (resp.ok) {
        await loadSelfProfile();
      } else {
        const err = await resp.json();
        alert(err.error || 'Failed to save username');
      }
    } catch (e) {
      console.error('Error saving username:', e);
      alert('Failed to save username');
    } finally {
      setSettingUsername(false);
    }
  };

  const loadFriends = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/social/friends?userId=${currentUserId}&type=friends`);
      if (response.ok) {
        const data = await response.json();
        setFriends(data.data);
      }
    } catch (error) {
      console.error('Error loading friends:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadFollowers = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/social/follow?userId=${currentUserId}&type=followers`);
      if (response.ok) {
        const data = await response.json();
        setFollowers(data.data);
      }
    } catch (error) {
      console.error('Error loading followers:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadFollowing = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/social/follow?userId=${currentUserId}&type=following`);
      if (response.ok) {
        const data = await response.json();
        setFollowing(data.data);
      }
    } catch (error) {
      console.error('Error loading following:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadFriendRequests = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/social/friends?userId=${currentUserId}&type=requests_received`);
      if (response.ok) {
        const data = await response.json();
        setFriendRequests(data.data);
      }
    } catch (error) {
      console.error('Error loading friend requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSuggestions = async () => {
    try {
      const response = await fetch(`/api/social/search?userId=${currentUserId}&type=suggestions&limit=5`);
      if (response.ok) {
        const data = await response.json();
        setSuggestions(data.data);
      }
    } catch (error) {
      console.error('Error loading suggestions:', error);
    }
  };

  const handleSearch = async () => {
    if (searchQuery.trim().length < 2) return;
    
    setLoading(true);
    try {
      const response = await fetch(`/api/social/search?userId=${currentUserId}&type=search&query=${encodeURIComponent(searchQuery)}`);
      if (response.ok) {
        const data = await response.json();
        setSearchResults(data.data);
        setActiveTab('search');
      }
    } catch (error) {
      console.error('Error searching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendFriendRequest = async (targetUserId: string) => {
    try {
      const response = await fetch('/api/social/friends', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requesterId: currentUserId,
          requestedId: targetUserId,
          message: 'Hi! I would like to connect with you.'
        })
      });
      
      if (response.ok) {
        alert('Friend request sent!');
        // Refresh current view
        if (activeTab === 'search') handleSearch();
        else loadSuggestions();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to send friend request');
      }
    } catch (error) {
      console.error('Error sending friend request:', error);
      alert('Failed to send friend request');
    }
  };

  const respondToFriendRequest = async (requestId: string, response: 'accepted' | 'declined') => {
    try {
      const apiResponse = await fetch('/api/social/friends', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestId, response })
      });
      
      if (apiResponse.ok) {
        alert(`Friend request ${response}!`);
        loadFriendRequests();
        loadConnectionStats();
        if (response === 'accepted') loadFriends();
      } else {
        const error = await apiResponse.json();
        alert(error.error || 'Failed to respond to friend request');
      }
    } catch (error) {
      console.error('Error responding to friend request:', error);
      alert('Failed to respond to friend request');
    }
  };

  const followUser = async (targetUserId: string) => {
    try {
      const response = await fetch('/api/social/follow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          followerId: currentUserId,
          followingId: targetUserId
        })
      });
      
      if (response.ok) {
        alert('Successfully followed user!');
        // Refresh current view
        if (activeTab === 'search') handleSearch();
        else if (activeTab === 'following') loadFollowing();
        else loadSuggestions();
        loadConnectionStats();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to follow user');
      }
    } catch (error) {
      console.error('Error following user:', error);
      alert('Failed to follow user');
    }
  };

  const unfollowUser = async (targetUserId: string) => {
    try {
      const response = await fetch(`/api/social/follow?followerId=${currentUserId}&followingId=${targetUserId}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        alert('Successfully unfollowed user!');
        loadFollowing();
        loadConnectionStats();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to unfollow user');
      }
    } catch (error) {
      console.error('Error unfollowing user:', error);
      alert('Failed to unfollow user');
    }
  };

  const renderUserCard = (user: User, showActions = true) => {
    const userId = user.user_id || user.friend_id || user.follower_id || user.following_id;
    const avatarUrl = user.profile_picture_url || `https://i.pravatar.cc/150?u=${userId}`;
    
    return (
      <div key={userId} className="bg-background-card rounded-xl shadow-sm border border-border p-4 hover:shadow-md transition-all hover:border-primary/20">
        <div className="flex items-center space-x-4">
          <img
            src={avatarUrl}
            alt={user.full_name}
            className="w-14 h-14 rounded-full object-cover border-2 border-border"
          />
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-text-primary truncate">{user.full_name}</h3>
            <p className="text-sm text-text-secondary">@{user.username}</p>
            <p className="text-xs text-text-secondary">{user.pincode}</p>
            {user.bio && <p className="text-sm text-text-primary mt-1 line-clamp-2">{user.bio}</p>}
            {user.mutual_friends_count && user.mutual_friends_count > 0 && (
              <p className="text-xs text-primary mt-1">{user.mutual_friends_count} mutual friends</p>
            )}
          </div>
          {showActions && (
            <div className="flex flex-col sm:flex-row gap-2">
              {!user.is_friend && !user.has_pending_request && (
                <button
                  onClick={() => sendFriendRequest(userId!)}
                  className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
                  title="Send Friend Request"
                >
                  <UserPlus size={16} />
                </button>
              )}
              {user.has_pending_request && (
                <span className="text-xs text-yellow-600 px-3 py-1 bg-yellow-50 rounded-full border border-yellow-200">Pending</span>
              )}
              {user.is_friend && (
                <span className="text-xs text-green-600 px-3 py-1 bg-green-50 rounded-full border border-green-200">Friends</span>
              )}
              {!user.is_following && !user.is_friend && (
                <button
                  onClick={() => followUser(userId!)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  title="Follow"
                >
                  <Heart size={16} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderFriendRequestCard = (request: FriendRequest) => {
    const avatarUrl = request.profile_picture_url || `https://i.pravatar.cc/150?u=${request.requester_id}`;
    
    return (
      <div key={request.id} className="bg-background-card rounded-xl shadow-sm border border-border p-4 hover:shadow-md transition-all hover:border-primary/20">
        <div className="flex items-center space-x-4">
          <img
            src={avatarUrl}
            alt={request.full_name}
            className="w-14 h-14 rounded-full object-cover border-2 border-border"
          />
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-text-primary truncate">{request.full_name}</h3>
            <p className="text-sm text-text-secondary">@{request.username}</p>
            {request.message && (
              <p className="text-sm text-text-primary mt-1 italic line-clamp-2">"{request.message}"</p>
            )}
            <p className="text-xs text-text-secondary mt-1">
              {new Date(request.created_at).toLocaleDateString()}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <button
              onClick={() => respondToFriendRequest(request.id, 'accepted')}
              className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
              title="Accept"
            >
              <UserCheck size={16} />
            </button>
            <button
              onClick={() => respondToFriendRequest(request.id, 'declined')}
              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Decline"
            >
              <UserX size={16} />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar onClose={() => {}} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          onMenuClick={() => {}}
          onCreatePost={() => {}}
          rightActions={null}
          currentPincode="400001"
          onPincodeChange={() => {}}
        />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-background">
          <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="bg-background-card rounded-xl shadow-sm border border-border p-6 mb-6">
          <h1 className="text-2xl font-bold text-text-primary mb-4">Social Connections</h1>
          
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center p-4 bg-background rounded-lg border border-border">
              <div className="text-2xl font-bold text-primary">{stats.friends_count}</div>
              <div className="text-sm text-text-secondary">Friends</div>
            </div>
            <div className="text-center p-4 bg-background rounded-lg border border-border">
              <div className="text-2xl font-bold text-green-600">{stats.followers_count}</div>
              <div className="text-sm text-text-secondary">Followers</div>
            </div>
            <div className="text-center p-4 bg-background rounded-lg border border-border">
              <div className="text-2xl font-bold text-purple-600">{stats.following_count}</div>
              <div className="text-sm text-text-secondary">Following</div>
            </div>
            <div className="text-center p-4 bg-background rounded-lg border border-border">
              <div className="text-2xl font-bold text-orange-600">{stats.pending_requests_count}</div>
              <div className="text-sm text-text-secondary">Requests</div>
            </div>
          </div>

          {/* Search */}
          {(!profileUsername && currentUserId) && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <div className="font-medium text-yellow-800">Set your username to get discovered</div>
                  <div className="text-sm text-yellow-700">Choose a unique handle; it must be available.</div>
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <input
                    type="text"
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    placeholder="e.g. priya_sharma"
                    className="flex-1 px-3 py-2 border border-yellow-300 rounded-lg bg-white text-yellow-900"
                  />
                  <button
                    onClick={handleSetUsername}
                    disabled={settingUsername}
                    className="px-3 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 disabled:opacity-50"
                  >
                    {settingUsername ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </div>
            </div>
          )}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary" size={20} />
              <input
                type="text"
                placeholder="Search users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="w-full pl-10 pr-4 py-3 border border-border rounded-lg bg-background text-text-primary placeholder-text-secondary focus:ring-2 focus:ring-primary focus:border-primary transition-all"
              />
            </div>
            <button
              onClick={handleSearch}
              className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors font-medium"
            >
              Search
            </button>
            <button
              onClick={() => {
                setShowUsernamePanel((prev) => !prev);
                if (!showUsernamePanel) {
                  setUsernameInput(profileUsername || '');
                }
              }}
              className="px-6 py-3 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors font-medium"
            >
              {profileUsername ? 'Change Username' : 'Set Username'}
            </button>
          </div>
          {showUsernamePanel && (
            <div className="mt-3 bg-background-card rounded-lg border border-yellow-300 p-4">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  placeholder="e.g. priya_sharma"
                  className="flex-1 px-3 py-2 border border-yellow-300 rounded-lg bg-white text-text-primary"
                />
                <button
                  onClick={handleSetUsername}
                  disabled={settingUsername}
                  className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 disabled:opacity-50"
                >
                  {settingUsername ? 'Saving...' : 'Save'}
                </button>
              </div>
              {profileUsername && (
                <div className="text-xs text-text-secondary mt-2">Current: @{profileUsername}</div>
              )}
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="bg-background-card rounded-xl shadow-sm border border-border mb-6">
          <div className="flex border-b border-border overflow-x-auto">
            {[
              { id: 'friends', label: 'Friends', icon: Users, count: stats.friends_count },
              { id: 'followers', label: 'Followers', icon: Heart, count: stats.followers_count },
              { id: 'following', label: 'Following', icon: UserPlus, count: stats.following_count },
              { id: 'requests', label: 'Requests', icon: Bell, count: stats.pending_requests_count },
              { id: 'search', label: 'Search', icon: Search, count: searchResults.length }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 md:px-6 py-3 border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-primary text-primary bg-primary/5'
                    : 'border-transparent text-text-secondary hover:text-text-primary hover:bg-background'
                }`}
              >
                <tab.icon size={18} />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.label.charAt(0)}</span>
                {tab.count > 0 && (
                  <span className="bg-background text-text-secondary text-xs px-2 py-1 rounded-full border border-border">
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="p-6">
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto"></div>
                <p className="text-text-secondary mt-3">Loading...</p>
              </div>
            ) : (
              <>
                {activeTab === 'friends' && (
                  <div className="space-y-4">
                    {friends.length === 0 ? (
                      <div className="text-center py-12">
                        <Users className="mx-auto h-12 w-12 text-text-secondary mb-4" />
                        <p className="text-text-secondary">No friends yet. Start connecting!</p>
                      </div>
                    ) : (
                      friends.map(user => renderUserCard(user, false))
                    )}
                  </div>
                )}

                {activeTab === 'followers' && (
                  <div className="space-y-4">
                    {followers.length === 0 ? (
                      <div className="text-center py-12">
                        <Heart className="mx-auto h-12 w-12 text-text-secondary mb-4" />
                        <p className="text-text-secondary">No followers yet.</p>
                      </div>
                    ) : (
                      followers.map(user => renderUserCard(user, false))
                    )}
                  </div>
                )}

                {activeTab === 'following' && (
                  <div className="space-y-4">
                    {following.length === 0 ? (
                      <div className="text-center py-12">
                        <UserPlus className="mx-auto h-12 w-12 text-text-secondary mb-4" />
                        <p className="text-text-secondary">Not following anyone yet.</p>
                      </div>
                    ) : (
                      following.map(user => (
                        <div key={user.following_id} className="bg-background-card rounded-lg border border-border p-4 hover:shadow-md transition-shadow">
                          <div className="flex items-center space-x-3">
                            <img
                              src={user.profile_picture_url || `https://i.pravatar.cc/150?u=${user.following_id}`}
                              alt={user.full_name}
                              className="w-12 h-12 rounded-full object-cover border-2 border-border"
                            />
                            <div className="flex-1">
                              <h3 className="font-semibold text-text-primary">{user.full_name}</h3>
                              <p className="text-sm text-text-secondary">@{user.username}</p>
                              <p className="text-xs text-text-secondary">{user.pincode}</p>
                            </div>
                            <button
                              onClick={() => unfollowUser(user.following_id!)}
                              className="px-4 py-2 text-sm text-red-600 border border-red-600 rounded-lg hover:bg-red-50 transition-colors"
                            >
                              Unfollow
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {activeTab === 'requests' && (
                  <div className="space-y-4">
                    {friendRequests.length === 0 ? (
                      <div className="text-center py-12">
                        <Bell className="mx-auto h-12 w-12 text-text-secondary mb-4" />
                        <p className="text-text-secondary">No pending friend requests.</p>
                      </div>
                    ) : (
                      friendRequests.map(request => renderFriendRequestCard(request))
                    )}
                  </div>
                )}

                {activeTab === 'search' && (
                  <div className="space-y-4">
                    {searchResults.length === 0 && searchQuery ? (
                      <div className="text-center py-12">
                        <Search className="mx-auto h-12 w-12 text-text-secondary mb-4" />
                        <p className="text-text-secondary">No users found for "{searchQuery}"</p>
                      </div>
                    ) : searchResults.length === 0 ? (
                      <div>
                        <h3 className="text-lg font-semibold text-text-primary mb-4">Suggested Connections</h3>
                        {suggestions.length === 0 ? (
                          <div className="text-center py-12">
                            <Users className="mx-auto h-12 w-12 text-text-secondary mb-4" />
                            <p className="text-text-secondary">No suggestions available.</p>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            {suggestions.map(user => renderUserCard(user))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-text-primary">Search Results for "{searchQuery}"</h3>
                        {searchResults.map(user => renderUserCard(user))}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
          </div>
        </main>
      </div>
    </div>
  );
}