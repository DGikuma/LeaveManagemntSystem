import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import AnimatedWaves from '../components/AnimatedWaves';
import MuiOtpInput from '../components/MuiOtpInput';
import SystemPageLoader from '../components/SystemPageLoader';

export default function OtpLogin() {
    const [otp, setOtp] = useState('');
    const [error, setError] = useState('');
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [showPage, setShowPage] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingPage, setIsLoadingPage] = useState(true);
    const [alertType, setAlertType] = useState(null); 
    const [alertMessage, setAlertMessage] = useState(null);
    const [alertVisible, setAlertVisible] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            setShowPage(true);
        }, 1500);
        return () => clearTimeout(timer);
    }, []);

      const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!otp || otp.length !== 6) {
      setError('Please enter the full 6-digit OTP');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/otp-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ otp }),
      });

      let data;
      try {
        data = await res.json();
      } catch (jsonError) {
        console.error("Invalid JSON in response", jsonError);
        setError('Unexpected server response. Please try again later.');
        setLoading(false);
        return;
      }

      if (!res.ok || !data.success || !data.token) {
        setError(data?.message || 'Invalid OTP');
        setLoading(false);
        return;
      }

      localStorage.setItem('token', data.token);
      const decodedToken = JSON.parse(atob(data.token.split('.')[1]));
      const expirationTime = new Date().getTime() + (decodedToken.exp * 1000);
      localStorage.setItem('tokenExpiration', expirationTime);

      router.push('/supervisor-dashboard');
    } catch (error) {
      console.error("Login error:", error);
      setError('An error occurred. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

    useEffect(() => {
        const checkTokenExpiration = () => {
            if (typeof window !== 'undefined') {
                const tokenExpiration = localStorage.getItem('tokenExpiration');
                const currentTime = new Date().getTime();
                if (tokenExpiration && currentTime > tokenExpiration) {
                    localStorage.clear();
                    router.push('/otp-login');
                }
            }
        };
        const intervalId = setInterval(checkTokenExpiration, 30000);
        return () => clearInterval(intervalId);
    }, [router]);

    if (!showPage || loading) {
        return <SystemPageLoader />;
    }

    return (
        <div className="flex-center">
            <AnimatedWaves />
            <div className="login-container">
                <h2>BirdSure Leave Management System</h2>
                <p>Enter your One-Time Pin</p>
                <form onSubmit={handleSubmit}>
                <MuiOtpInput length={6} onChange={setOtp} />

                {error && <p style={{ color: 'red', marginTop: '8px' }}>{error}</p>}

                <button className='btn-primary' type="submit" disabled={loading} style={{ marginTop: '16px' }}>
                    {loading ? 'Verifying...' : 'Verify OTP'}
                </button>
                </form>
                <p className="mt-4">
                    Didn’t receive your OTP? <a href="mailto:ict@birdviewinsurance.com?subject=OTP Request" className="link">
                        Contact support
                    </a>
                </p>

                <p className="text-center text-sm md:text-base text-gray-300 mt-10 font-light tracking-wide border-t border-gray-700 pt-6 max-w-4xl mx-auto">
                    <span className="text-gray-400">
                        &copy; 2025 <strong className="text-white font-semibold">BirdSure Software Systems</strong>. All rights reserved.
                        <span className="inline-block ml-1 text-blue-500 font-medium animate-pulse">Crafted with care & precision.</span>
                    </span>
                </p>
            </div>
        </div>
    );
}
