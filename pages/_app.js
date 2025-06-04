import { useEffect } from 'react';
import { useRouter } from 'next/router';
import '../../styles/globals.css';

export default function LeaveManagementSystem({ Component, pageProps }) {
  const router = useRouter();

  useEffect(() => {
    const publicRoutes = ['/login', '/register', '/supervisor-login']; 
    const isPublicRoute = publicRoutes.includes(router.pathname);

    const token = localStorage.getItem('token');

    if (!token && !isPublicRoute) {
      router.push('/login');
      return;
    }

    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const currentTime = Math.floor(Date.now() / 1000);
        const timeLeft = (payload.exp - currentTime) * 1000;

        if (timeLeft <= 0 && !isPublicRoute) {
          localStorage.removeItem('token');
          sessionStorage.removeItem('token');
          router.push('/login');
        } else {
          const timeout = setTimeout(() => {
            localStorage.removeItem('token');
            sessionStorage.removeItem('token');
            router.push('/login');
          }, timeLeft);

          return () => clearTimeout(timeout);
        }
      } catch (error) {
        console.error('Invalid token:', error);
        localStorage.removeItem('token');
        sessionStorage.removeItem('token');
        if (!isPublicRoute) router.push('/login');
      }
    }
  }, [router.pathname]);

  return <Component {...pageProps} />;
}
