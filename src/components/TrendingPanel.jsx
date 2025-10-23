import { useState, useEffect } from "react";
import { TrendingUp, Calendar, AlertCircle, Hash, ExternalLink } from "lucide-react";
import { dbUtils } from '../utils/database';
import { getAreaForPincode } from '../utils/pincodeAreas';

export default function TrendingPanel({ onHashtagClick, selectedPincode }) {
  const [activeTab, setActiveTab] = useState("trending");
  const [localAlerts, setLocalAlerts] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [alertsPincode, setAlertsPincode] = useState('');
  const [alertsPincodeInput, setAlertsPincodeInput] = useState('');

  const trendingHashtags = [
    { tag: "#BangaloreRains", posts: 234, change: "+15%" },
    { tag: "#LocalEvents", posts: 187, change: "+8%" },
    { tag: "#PowerCut", posts: 156, change: "+23%" },
    { tag: "#StreetFood", posts: 134, change: "+5%" },
    { tag: "#TrafficUpdate", posts: 98, change: "+12%" }
  ];

  const formatTimestamp = (timestamp) => {
    const now = new Date();
    const postTime = new Date(timestamp);
    const diffInHours = Math.floor((now - postTime) / (1000 * 60 * 60));
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    return `${Math.floor(diffInHours / 24)} days ago`;
  };

  const deriveSeverity = (hashtags = []) => {
    const lower = (hashtags || []).map(h => (typeof h === 'string' ? h.toLowerCase().replace('#','') : h));
    if (lower.includes('critical') || lower.includes('urgent')) return 'high';
    if (lower.includes('warning') || lower.includes('alert')) return 'medium';
    return 'low';
  };

  const deriveEffectivePincode = async (selectedPincode) => {
    if (selectedPincode && selectedPincode !== 'all') return selectedPincode;
    const userData = localStorage.getItem('user');
    let userId = 'user_001';
    if (userData) {
      const user = JSON.parse(userData);
      userId = user.id || user.email || 'user_001';
    }
    try {
      const profileResponse = await fetch(`/api/profile?userId=${userId}`);
      if (profileResponse.ok) {
        const { profile } = await profileResponse.json();
        return profile?.pincode || '560001';
      }
    } catch {}
    return '560001';
  };

  // Helper: normalize event location using pincode mapping
  const transformLocation = (address, pincode) => {
    if (!address || address.toLowerCase().includes('navi mumbai') || address === 'Local Area') {
      const area = getAreaForPincode(pincode);
      return area ? `${area}, Mumbai` : address || 'Local Area';
    }
    return address;
  };

  // Initialize Local Alerts pincode from selected or user profile
  useEffect(() => {
    const init = async () => {
      const effective = await deriveEffectivePincode(selectedPincode);
      setAlertsPincode(effective);
      setAlertsPincodeInput(effective);
    };
    init();
  }, [selectedPincode]);

  // Fetch Local Alerts strictly by the alertsPincode state
  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const pin = alertsPincode || '560001';
        const posts = await dbUtils.getPostsByPincode(pin);
        const alerts = posts
          .filter(p => (p.post_type || 'general') === 'local-alert')
          .map(p => ({
            id: p.id,
            type: 'local',
            title: p.title || (p.content ? p.content.slice(0, 60) : 'Local Alert'),
            message: p.content || '',
            severity: deriveSeverity(p.hashtags),
            time: formatTimestamp(p.created_at)
          }));
        setLocalAlerts(alerts);
      } catch (e) {
        setLocalAlerts([]);
      }
    };
    if (alertsPincode) fetchAlerts();
  }, [alertsPincode]);

  // Fetch Events by selected/user pincode
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const effectivePincode = await deriveEffectivePincode(selectedPincode);
        const posts = await dbUtils.getPostsByPincode(effectivePincode);
        const events = posts
          .filter(p => (p.post_type || 'general') === 'community-event')
          .map((p, idx) => ({
            id: p.id || idx,
            title: p.title || (p.content ? p.content.slice(0, 60) : 'Community Event'),
            location: transformLocation(p.address, p.pincode || effectivePincode),
            date: formatTimestamp(p.created_at),
            time: '',
            attendees: p.engagement_count || 0,
            type: 'community'
          }));
        setUpcomingEvents(events);
      } catch (e) {
        setUpcomingEvents([]);
      }
    };
    fetchEvents();
  }, [selectedPincode]);

  const applyAlertsPincode = () => {
    const sanitized = (alertsPincodeInput || '').trim();
    // Basic validation: accept 6-digit or non-empty trimmed
    if (!sanitized) return;
    setAlertsPincode(sanitized);
  };

  return (
    <div className="space-y-4 sm:space-y-6 p-3 sm:p-4 md:p-6">
      {/* Upcoming Events */}
      <div className="bg-background-card rounded-xl border border-border p-3 sm:p-4 md:p-6">
        <div className="flex items-center gap-2 mb-3 sm:mb-4">
          <Calendar size={16} sm:size={20} className="text-primary flex-shrink-0" />
          <h3 className="font-semibold text-base sm:text-lg text-text-primary font-inter">
            Upcoming Events
          </h3>
        </div>
        <div className="space-y-3 sm:space-y-4">
          {upcomingEvents.length === 0 ? (
            <div className="p-3 rounded-lg border border-border text-sm text-text-secondary">No events in this area.</div>
          ) : (
            upcomingEvents.map((event) => (
              <div
                key={event.id}
                className="p-3 sm:p-4 border border-border rounded-lg hover:bg-background transition-all duration-150 cursor-pointer"
              >
                <div className="flex items-start justify-between mb-2 gap-2">
                  <h4 className="font-medium text-text-primary text-sm leading-tight flex-1 min-w-0">
                    {event.title}
                  </h4>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium flex-shrink-0 ${
                    event.type === 'community' 
                      ? 'bg-success/10 text-success'
                      : event.type === 'professional'
                      ? 'bg-primary/10 text-primary'
                      : 'bg-warning/10 text-warning'
                  }`}>
                    {event.type}
                  </span>
                </div>
                <p className="text-xs text-text-secondary mb-1 truncate">📍 {event.location}</p>
                <p className="text-xs text-text-secondary mb-2">🕐 {event.date} {event.time && `• ${event.time}`}</p>
                <div className="flex items-center justify-between gap-2">
                </div>
              </div>
            ))
          )}
        </div>
        <button className="w-full mt-3 sm:mt-4 py-2 sm:py-3 text-sm text-primary hover:text-primary/80 font-medium transition-colors duration-150 min-h-[44px] rounded-lg hover:bg-primary/10">View All Events</button>
      </div>

      {/* Local Alerts */}
      <div className="bg-background-card rounded-xl border border-border p-3 sm:p-4 md:p-6">
        <div className="flex items-center gap-2 mb-3 sm:mb-4">
          <AlertCircle size={16} sm:size={20} className="text-warning flex-shrink-0" />
          <h3 className="font-semibold text-base sm:text-lg text-text-primary font-inter">Local Alerts</h3>
        </div>

        {/* Inline pincode switcher for Local Alerts */}
        
        <div className="space-y-3">
          {localAlerts.length === 0 ? (
            <div className="p-3 rounded-lg border border-border text-sm text-text-secondary">No local alerts yet.</div>
          ) : (
            localAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-3 rounded-lg border-l-4 ${
                  alert.severity === 'high' 
                    ? 'border-error bg-error/5'
                    : alert.severity === 'medium'
                    ? 'border-warning bg-warning/5'
                    : 'border-primary bg-primary/5'
                }`}
              >
                <div className="flex items-start gap-2">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-text-primary text-sm">{alert.title}</h4>
                    <p className="text-xs text-text-secondary mt-1 leading-relaxed">{alert.message}</p>
                    <span className="text-xs text-text-secondary mt-2 block">{alert.time}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        <button className="w-full mt-3 sm:mt-4 py-2 sm:py-3 text-sm text-warning hover:text-warning/80 font-medium transition-colors duration-150 min-h-[44px] rounded-lg hover:bg-warning/10">View All Alerts</button>
      </div>
    </div>
  );
}