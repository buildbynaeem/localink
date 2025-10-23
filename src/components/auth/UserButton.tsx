import { UserButton as ClerkUserButton, useUser } from '@clerk/clerk-react';

export default function UserButton() {
  const { isSignedIn, user } = useUser();

  if (!isSignedIn) {
    return null;
  }

  return (
    <div className="flex items-center space-x-2">
      <ClerkUserButton 
        appearance={{
          elements: {
            avatarBox: "w-8 h-8",
            userButtonPopoverCard: "shadow-lg border border-gray-200",
            userButtonPopoverActionButton: "hover:bg-gray-50",
            userButtonPopoverActionButtonText: "text-gray-700",
            userButtonPopoverFooter: "border-t border-gray-200"
          }
        }}
        afterSignOutUrl="/"
        userProfileMode="navigation"
        userProfileUrl="/profile"
      />
      <span className="text-sm font-medium text-gray-700 hidden sm:block">
        {user?.firstName || user?.username || 'User'}
      </span>
    </div>
  );
}