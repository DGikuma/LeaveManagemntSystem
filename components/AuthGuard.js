import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { isAuthenticated } from '../utils/auth';

const AuthGuard = ({ children }) => {
  const [isChecking, setIsChecking] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const currentPath = router.pathname;

    // ✅ Clearly defined public routes
    const publicPaths = ['/login', '/change-password', '/supervisor-login', '/supervisor-login/supervisor-action'];
    const isPublic = publicPaths.includes(currentPath) || currentPath.startsWith('/supervisor-login/');

    if (isPublic) {
      setIsChecking(false);
      return;
    }

    // ✅ Validate authentication and stop rendering if unauthenticated
    if (!isAuthenticated()) {
      router.push('/login');
      return; // Prevent rendering before redirect
    }

    setIsChecking(false);
  }, [router]);

  // ✅ Optional: Add a loading spinner here if desired
  if (isChecking) return null;

  return children;
};

export default AuthGuard;
