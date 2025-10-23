import { useState } from "react";
import { Search, Bell, Menu, MapPin, Plus, HelpCircle } from "lucide-react";
import { useAuth } from '@clerk/clerk-react';
import UserButton from './auth/UserButton';
import PincodeSelector from './PincodeSelector';

export default function Header({ onMenuClick, onCreatePost, onRequestService, rightActions, currentPincode, onPincodeChange }) {
  const [searchValue, setSearchValue] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const { isSignedIn } = useAuth();

  return (
    <div className="h-14 sm:h-16 bg-background flex items-center justify-between px-3 sm:px-4 md:px-6 flex-shrink-0 border-b border-border">
      {/* Left side - Mobile menu button and location */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Mobile menu button */}
        <button
          onClick={onMenuClick}
          className="lg:hidden p-1.5 sm:p-2 rounded-lg transition-all duration-150 hover:bg-background-card active:bg-background-card active:scale-95 min-w-[44px] min-h-[44px] flex items-center justify-center"
        >
          <Menu size={18} className="text-text-secondary" />
        </button>

        {/* Pincode selector - Responsive */}
        <div className="flex items-center">
          <PincodeSelector 
            currentPincode={currentPincode}
            onPincodeChange={onPincodeChange}
          />
        </div>
      </div>

      {/* Center - Search bar - More responsive */}
      <div className="flex-1 max-w-xs sm:max-w-md mx-2 sm:mx-4">
        <div className="relative">
          <input
            type="text"
            placeholder="Search..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
            className={`w-full h-8 sm:h-10 pl-8 sm:pl-10 pr-3 sm:pr-4 rounded-full bg-background-card border transition-all duration-200 font-inter text-xs sm:text-sm text-text-primary placeholder-text-secondary placeholder-opacity-80 ${
              isSearchFocused
                ? "border-primary"
                : "border-border hover:border-text-secondary"
            }`}
          />
          <Search
            size={14}
            className="absolute left-2.5 sm:left-3.5 top-1/2 transform -translate-y-1/2 text-text-secondary"
          />
        </div>
      </div>

      {/* Right side - Action buttons and profile - More compact on mobile */}
      <div className="flex items-center space-x-1 sm:space-x-2">
        {/* Custom Right Actions */}
        {rightActions && (
          <div className="flex items-center space-x-1 mr-1">
            {rightActions}
          </div>
        )}

        {/* Request Service Button - More compact on mobile */}
        <button 
          onClick={onRequestService}
          className="h-8 sm:h-10 px-2 sm:px-4 md:px-6 rounded-full bg-secondary text-white font-semibold text-xs sm:text-sm transition-all duration-150 hover:opacity-90 active:scale-95 font-inter flex items-center gap-1 sm:gap-2 min-w-[44px] min-h-[44px] justify-center"
        >
          <HelpCircle size={14} sm:size={16} />
          <span className="hidden sm:inline">Request</span>
        </button>

        {/* Create Post Button - More compact on mobile */}
        <button 
          onClick={onCreatePost}
          className="h-8 sm:h-10 px-2 sm:px-4 md:px-6 rounded-full bg-primary text-white font-semibold text-xs sm:text-sm transition-all duration-150 hover:opacity-90 active:scale-95 font-inter flex items-center gap-1 sm:gap-2 min-w-[44px] min-h-[44px] justify-center"
        >
          <Plus size={14} sm:size={16} />
          <span className="hidden sm:inline">Post</span>
        </button>

        {/* Notification Bell - Touch-friendly */}
        <button className="relative w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-background-card border border-border flex items-center justify-center transition-all duration-150 hover:bg-background active:bg-background active:scale-95 min-w-[44px] min-h-[44px]">
          <Bell size={16} sm:size={18} className="text-text-secondary" />
          <div className="absolute -top-0.5 -right-0.5 sm:-top-1 sm:-right-1 w-2.5 h-2.5 sm:w-3 sm:h-3 bg-error rounded-full border-2 border-background"></div>
        </button>



        {/* User Avatar - Touch-friendly */}
        {isSignedIn ? (
          <UserButton />
        ) : (
          <div className="flex items-center space-x-2">
            <a
              href="/auth/sign-in"
              className="px-3 py-1.5 bg-primary text-white text-sm font-medium rounded-lg hover:bg-primary/90 transition-colors"
            >
              Sign In
            </a>
          </div>
        )}
      </div>
    </div>
  );
}