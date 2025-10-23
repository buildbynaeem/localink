// Profile completion middleware - simplified since profile complete page was removed
export const checkProfileCompletion = () => {
  // Always return true since profile completion is no longer enforced
  return true;
};

// Hook to redirect incomplete profiles - no longer redirects
export const useProfileRedirect = () => {
  // Always return true since profile completion is no longer enforced
  return true;
};