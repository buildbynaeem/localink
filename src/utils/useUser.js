// Stable user hook that reads from localStorage and falls back to a demo user
const useUser = () => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = localStorage.getItem('user');
      if (raw) {
        const parsed = JSON.parse(raw);
        const id = parsed.id || parsed.user_id || parsed.email || 'user_001';
        const name = parsed.name || parsed.full_name || 'User';
        const email = parsed.email || `${id}@localink.com`;
        const avatar_url = parsed.avatar_url || parsed.profile_picture_url || `https://i.pravatar.cc/150?u=${id}`;
        return {
          user: { id, name, email, avatar_url },
          status: 'authenticated',
          loading: false
        };
      }
    }
  } catch (e) {
    console.warn('useUser: failed to read local user, using demo', e);
  }

  // Fallback demo user (stable id)
  const id = 'user_001';
  return {
    user: {
      id,
      name: 'Demo User',
      email: 'demo@localink.com',
      avatar_url: `https://i.pravatar.cc/150?u=${id}`
    },
    status: 'authenticated',
    loading: false
  };
};

export { useUser };
export default useUser;