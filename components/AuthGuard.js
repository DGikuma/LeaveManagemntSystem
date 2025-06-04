import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { isAuthenticated } from '../utils/auth';

const AuthGuard = ({ children }) => {
  const [isChecking, setIsChecking] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const publicPaths = ['/login', '/supervisor-login'];
    const currentPath = router.pathname;

    // Skip auth check for public paths
    if (publicPaths.includes(currentPath)) {
      setIsChecking(false);
      return;
    }

    if (!isAuthenticated()) {
      router.push('/login', '/supervisor-login', { shallow: true });
      setIsChecking(false);
    } else {
      setIsChecking(false);
    }
  }, [router]);

  if (isChecking) {
    return null; // Or return a loader component
  }

  return children;
};

export default AuthGuard;
