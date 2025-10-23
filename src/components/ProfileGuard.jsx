import { useUser } from '@clerk/clerk-react';

const ProfileGuard = ({ children }) => {
  const { isSignedIn } = useUser();
  
  // Simply render children without profile completion checks
  // since the profile complete page has been removed
  return children;
};

export default ProfileGuard;