import { useState } from "react";
import { Link, useLocation } from "react-router";
import {
  Home,
  Users,
  UserPlus,
  User,
  Briefcase,
} from "lucide-react";
import ServiceModal from "./ServiceModal";

export default function Sidebar({ onClose }) {
  const location = useLocation();
  const pathname = location.pathname;
  const [activeItem, setActiveItem] = useState("Home");
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);

  const handleItemClick = (itemName) => {
    setActiveItem(itemName);
    
    // Handle Services button click to open modal
    if (itemName === "Services") {
      setIsServiceModalOpen(true);
      return;
    }
    
    // Close sidebar on mobile when item is clicked
    if (onClose && typeof window !== "undefined" && window.innerWidth < 1024) {
      onClose();
    }
  };

  const navigationItems = [
    { name: "Home", icon: Home, href: "/" },
    { name: "Social", icon: UserPlus, href: "/social" },
    { name: "Professional", icon: Briefcase, href: "/professional" },
    { name: "Profile", icon: User, href: "/profile" },
  ];

  return (
    <div className="w-60 bg-background flex-shrink-0 flex flex-col h-full border-r border-border lg:border-r-0">
      {/* Brand Logo */}
      <div className="p-4 flex items-center gap-3">
        <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
          <Users size={24} className="text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-text-primary font-inter">
            Localink
          </h1>
          <p className="text-xs text-text-secondary">
            Neighborhood Platform
          </p>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-4">
        <div className="space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <div key={item.name}>
                {item.isModal ? (
                  <button
                    onClick={() => handleItemClick(item.name)}
                    className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 ${
                      isActive
                        ? "bg-background-card border border-border text-text-primary"
                        : "text-text-secondary hover:text-text-primary hover:bg-background-card/50 active:bg-background-card/70 active:scale-[0.98]"
                    }`}
                  >
                    <Icon
                      size={20}
                      className={
                        isActive
                          ? "text-text-primary"
                          : "text-text-secondary"
                      }
                    />
                    <span
                      className={`font-medium text-sm font-plus-jakarta ${
                        isActive
                          ? "text-text-primary"
                          : "text-text-secondary"
                      }`}
                    >
                      {item.name}
                    </span>
                  </button>
                ) : (
                  <Link
                    to={item.href}
                    onClick={() => handleItemClick(item.name)}
                    className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 ${
                      isActive
                        ? "bg-background-card border border-border text-text-primary"
                        : "text-text-secondary hover:text-text-primary hover:bg-background-card/50 active:bg-background-card/70 active:scale-[0.98]"
                    }`}
                  >
                    <Icon
                      size={20}
                      className={
                        isActive
                          ? "text-text-primary"
                          : "text-text-secondary"
                      }
                    />
                    <span
                      className={`font-medium text-sm font-plus-jakarta ${
                        isActive
                          ? "text-text-primary"
                          : "text-text-secondary"
                      }`}
                    >
                      {item.name}
                    </span>
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </nav>

      {/* Emergency Contact */}
      <div className="p-4">
        <button className="w-full bg-error/10 border border-error/20 rounded-lg p-3 transition-all duration-200 hover:bg-error/15">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 bg-error rounded-full animate-pulse"></div>
            <span className="text-sm font-semibold text-error">
              Emergency
            </span>
          </div>
          <p className="text-xs text-error/80 text-left">
            Need help? Contact local emergency services
          </p>
        </button>
      </div>
      
      {/* Service Modal */}
      <ServiceModal 
        isOpen={isServiceModalOpen} 
        onClose={() => setIsServiceModalOpen(false)} 
      />
    </div>
  );
}