import { useState } from "react";
import { AlertTriangle, X, ExternalLink } from "lucide-react";

export default function EmergencyBanner() {
  const [isVisible, setIsVisible] = useState(true);
  
  // Sample emergency alert data
  const emergencyAlert = {
    type: "weather", // weather, safety, traffic, disaster
    severity: "high", // low, medium, high, critical
    title: "Heavy Rain Alert",
    message: "Heavy rainfall expected in Bangalore from 2 PM to 8 PM today. Avoid waterlogged areas.",
    actionText: "View Details",
    timestamp: "2 hours ago"
  };

  if (!isVisible) return null;

  const getSeverityStyles = (severity) => {
    switch (severity) {
      case "critical":
        return "bg-orange-900  text-white";
      case "high":
        return "bg-red-800 text-white";
      case "medium":
        return "bg-orange-700 text-white";
      default:
        return "bg-orange-600 text-white";
    }
  };

  return (
    <div className={`w-full px-4 md:px-6 py-3 border-b-2 ${getSeverityStyles(emergencyAlert.severity)} relative animate-pulse`}>
      <div className="flex items-center justify-between max-w-6xl mx-auto">
        {/* Alert content */}
        <div className="flex items-center gap-3 flex-1">
          <div className="flex-shrink-0">
            <AlertTriangle size={20} className="text-current" />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <span className="font-semibold text-sm font-inter">
                {emergencyAlert.title}
              </span>
              <span className="text-sm opacity-90 truncate font-inter">
                {emergencyAlert.message}
              </span>
            </div>
          </div>

          {/* Action button */}
          <button className="flex items-center gap-1 px-3 py-1.5 bg-black/30 hover:bg-black/40 rounded-lg transition-all duration-150 active:scale-95 flex-shrink-0">
            <span className="text-sm font-medium">
              {emergencyAlert.actionText}
            </span>
            <ExternalLink size={14} />
          </button>
        </div>

        {/* Close button */}
        <button
          onClick={() => setIsVisible(false)}
          className="ml-3 p-1 hover:bg-black/20 rounded-lg transition-all duration-150 active:scale-95 flex-shrink-0"
        >
          <X size={16} className="text-current" />
        </button>
      </div>

      {/* Pulsing indicator */}
      <div className="absolute left-0 top-0 w-2 h-full bg-gray-400 animate-pulse"></div>
    </div>
  );
}