'use client';

import { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import {
  Bell,
  BellRing,
  Check,
  CheckCheck,
  X,
  Filter,
  Search,
  Settings,
  AlertTriangle,
  Info,
  MessageCircle,
  Calendar,
  MapPin,
  Users,
  Briefcase,
  Heart,
  Star,
  Clock,
  Archive,
  Trash2,
  MoreVertical,
  Eye,
  EyeOff,
  Volume2,
  VolumeX,
} from "lucide-react";

export default function NotificationsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Get current user ID (reads from localStorage, falls back to demo id)
  const getCurrentUserId = () => {
    try {
      const userData = localStorage.getItem('user');
      if (userData) {
        const user = JSON.parse(userData);
        // Prefer stable id; fallback to email or demo id
        return user.id || user.user_id || user.email || 'user_001';
      }
    } catch (e) {
      console.warn('Failed to parse user from localStorage, using demo id');
    }
    return 'user_001';
  };

  // Fetch notifications from API
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const userId = getCurrentUserId();
      const response = await fetch(`/api/notifications?userId=${userId}&limit=50`);
      if (!response.ok) throw new Error('Failed to fetch notifications');
      const data = await response.json();
      const list = data.notifications || [];
      const normalize = (n: any) => ({
        ...n,
        isRead: n.isRead ?? n.is_read ?? false,
        timestamp: n.timestamp ?? n.created_at ?? ''
      });

      if (list.length === 0) {
        // Seed a welcome notification so the UI shows something and confirms wiring
        try {
          const seedResp = await fetch('/api/notifications', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              userId,
              type: 'welcome',
              title: 'Welcome to Localink',
              message: 'Notifications are enabled for your account.',
              category: 'official',
              priority: 'normal',
              actionRequired: false,
              email: (() => { try { const u = JSON.parse(localStorage.getItem('user') || '{}'); return u.email; } catch { return undefined; } })()
            })
          });
          if (seedResp.ok) {
            const seeded = await seedResp.json();
            setNotifications([normalize(seeded.notification)]);
          } else {
            setNotifications([]);
          }
        } catch (e) {
          console.warn('Failed to seed notification', e);
          setNotifications([]);
        }
      } else {
        setNotifications(list.map(normalize));
      }
      setError(null);
    } catch (err) {
      console.error('Error fetching notifications:', err);
      setError('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  // Fetch notifications on component mount
  useEffect(() => {
    fetchNotifications();
  }, []);

  // Lightweight polling to keep notifications fresh
  useEffect(() => {
    const id = setInterval(fetchNotifications, 20000);
    return () => clearInterval(id);
  }, []);

  const filterOptions = [
    { value: "all", label: "All", count: notifications.length },
    { value: "unread", label: "Unread", count: notifications.filter(n => !n.isRead).length },
    { value: "professional", label: "Professional", count: notifications.filter(n => n.category === "professional").length },
    { value: "community", label: "Community", count: notifications.filter(n => n.category === "community").length },
    { value: "official", label: "Official", count: notifications.filter(n => n.category === "official").length },
  ];

  const filteredNotifications = notifications.filter(notification => {
    const matchesFilter = selectedFilter === "all" || 
                         (selectedFilter === "unread" && !notification.isRead) ||
                         notification.category === selectedFilter;
    
    const matchesSearch = searchQuery === "" || 
                         notification.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         notification.message.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const markAsRead = async (notificationId: number) => {
    try {
      const userId = getCurrentUserId();
      const response = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          notificationId,
          userId,
          isRead: true,
        }),
      });

      if (response.ok) {
        setNotifications(prev => 
          prev.map(notification => 
            notification.id === notificationId 
              ? { ...notification, isRead: true }
              : notification
          )
        );
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, isRead: true }))
    );
  };

  const deleteNotification = (notificationId: number) => {
    setNotifications(prev => 
      prev.filter(notification => notification.id !== notificationId)
    );
  };

  const getNotificationIcon = (type: string, priority: string) => {
    const iconClass = priority === "urgent" ? "text-error" : 
                     priority === "high" ? "text-warning" : 
                     priority === "medium" ? "text-primary" : "text-text-secondary";

    switch (type) {
      case "service_request":
      case "booking_confirmation":
      case "service_completed":
        return <Briefcase className={iconClass} size={20} />;
      case "community_post":
      case "community_event":
        return <Users className={iconClass} size={20} />;
      case "emergency_alert":
        return <AlertTriangle className={iconClass} size={20} />;
      case "like":
        return <Heart className={iconClass} size={20} />;
      case "system_update":
        return <Settings className={iconClass} size={20} />;
      default:
        return <Bell className={iconClass} size={20} />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "border-l-error bg-error/10";
      case "high":
        return "border-l-warning bg-warning/10";
      case "medium":
        return "border-l-primary bg-primary/10";
      default:
        return "border-l-border bg-background-card";
    }
  };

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
          currentPincode="Unknown"
          onPincodeChange={() => {}}
        />

        {/* Content area below header */}
        <div className="flex-1 overflow-hidden">
          <div className="h-full overflow-y-auto">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              {/* Page Header */}
              <div className="bg-background-card rounded-lg border border-border p-6 mb-6">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <BellRing className="text-primary" size={32} />
                      {unreadCount > 0 && (
                        <span className="absolute -top-2 -right-2 bg-error text-white text-xs rounded-full px-2 py-1 min-w-[20px] text-center">
                          {unreadCount}
                        </span>
                      )}
                    </div>
                    <div>
                      <h1 className="text-3xl font-bold text-text-primary">
                        Notifications
                      </h1>
                      <p className="text-text-secondary mt-1">
                        Stay updated with your community and services
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllAsRead}
                        className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg font-medium transition-colors"
                      >
                        <CheckCheck size={16} />
                        Mark All Read
                      </button>
                    )}
                    
                    <button
                      onClick={() => setShowSettings(!showSettings)}
                      className="p-2 text-text-secondary hover:text-text-primary rounded-lg hover:bg-background"
                    >
                      <Settings size={20} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Filters and Search */}
              <div className="bg-background-card rounded-lg border border-border p-4 mb-6">
                <div className="flex flex-col lg:flex-row gap-4">
                  {/* Search */}
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary" size={16} />
                      <input
                        type="text"
                        placeholder="Search notifications..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-text-primary"
                      />
                    </div>
                  </div>
                  
                  {/* Filter Tabs */}
                  <div className="flex flex-wrap gap-2">
                    {filterOptions.map((option) => (
                      <button
                        key={option.value}
                        onClick={() => setSelectedFilter(option.value)}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                          selectedFilter === option.value
                            ? "bg-primary text-white"
                            : "bg-background text-text-secondary hover:text-text-primary hover:bg-background-card border border-border"
                        }`}
                      >
                        {option.label}
                        {option.count > 0 && (
                          <span className={`ml-2 px-2 py-1 text-xs rounded-full ${
                            selectedFilter === option.value
                              ? "bg-white/20 text-white"
                              : "bg-text-secondary/10 text-text-secondary"
                          }`}>
                            {option.count}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Notifications List */}
              <div className="space-y-3">
                {filteredNotifications.length === 0 ? (
                  <div className="bg-background-card rounded-lg border border-border p-8 text-center">
                    <Bell className="mx-auto text-text-secondary mb-4" size={48} />
                    <h3 className="text-lg font-medium text-text-primary mb-2">
                      No notifications found
                    </h3>
                    <p className="text-text-secondary">
                      {searchQuery ? "Try adjusting your search terms" : "You're all caught up!"}
                    </p>
                  </div>
                ) : (
                  filteredNotifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`border-l-4 rounded-lg p-4 transition-all hover:shadow-md ${
                        getPriorityColor(notification.priority)
                      } ${
                        !notification.isRead ? "border-r-4 border-r-primary" : ""
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 mt-1">
                          {getNotificationIcon(notification.type, notification.priority)}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className={`font-semibold ${
                                  !notification.isRead ? "text-text-primary" : "text-text-secondary"
                                }`}>
                                  {notification.title}
                                </h3>
                                {!notification.isRead && (
                                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                                )}
                                {notification.priority === "urgent" && (
                                  <span className="px-2 py-1 text-xs font-medium bg-error text-white rounded-full">
                                    URGENT
                                  </span>
                                )}
                              </div>
                              
                              <p className="text-text-secondary text-sm mb-2">
                                {notification.message}
                              </p>
                              
                              <div className="flex items-center gap-4 text-xs text-text-secondary">
                                <span className="flex items-center gap-1">
                                  <Clock size={12} />
                                  {notification.timestamp}
                                </span>
                                <span className="capitalize px-2 py-1 bg-background rounded-full">
                                  {notification.category}
                                </span>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2">
                              {!notification.isRead && (
                                <button
                                  onClick={() => markAsRead(notification.id)}
                                  className="p-1 text-text-secondary hover:text-primary rounded"
                                  title="Mark as read"
                                >
                                  <Check size={16} />
                                </button>
                              )}
                              
                              <button
                                onClick={() => deleteNotification(notification.id)}
                                className="p-1 text-text-secondary hover:text-error rounded"
                                title="Delete notification"
                              >
                                <Trash2 size={16} />
                              </button>
                              
                              <button className="p-1 text-text-secondary hover:text-text-primary rounded">
                                <MoreVertical size={16} />
                              </button>
                            </div>
                          </div>
                          
                          {notification.actionRequired && (
                            <div className="mt-3 pt-3 border-t border-border">
                              <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
                                Take Action
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}