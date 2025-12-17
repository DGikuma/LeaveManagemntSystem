import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import AnimatedWaves from '../components/AnimatedWaves';
import DashboardLoader from '../components/DashboardLoader';

import { Visibility, VisibilityOff } from '@mui/icons-material';
import { CircularProgress } from '@mui/material';

export default function Login() {
    const [credentials, setCredentials] = useState({ username: '', password: '' });
    const [error, setError] = useState('');
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    const [showPage, setShowPage] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingPage, setIsLoadingPage] = useState(true);
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            setShowPage(true);
        }, 1500);

        return () => clearTimeout(timer);
    }, []);

    const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
    };

    const handleChange = (e) => {
        setCredentials(prevState => ({
            ...prevState,
            [e.target.name]: e.target.value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (!credentials.username || !credentials.password) {
            setError('Please enter both username and password');
            setLoading(false);
            return;
        }

        try {
            const res = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(credentials),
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

            if (!res.ok || !data.success) {
                console.warn("Login failed:", data?.message);
                setError(data?.message || 'Invalid credentials');
                setLoading(false);
                return;
            }

            if (data.token) {
                localStorage.setItem('token', data.token);
                const decodedToken = JSON.parse(atob(data.token.split('.')[1]));
                const expirationTime = new Date().getTime() + (decodedToken.exp * 1000);
                localStorage.setItem('tokenExpiration', expirationTime);

                // Store status in localStorage
                localStorage.setItem('status', data.status);

                console.log("Login response:", data);

                if (data.status === 'user' && data.mustChangePassword) {
                    router.push('/change-password');
                } else if (data.status === 'admin') {
                    router.push('/dashboard');
                } else {
                    router.push('/user-dashboard');
                }
            } else {
                setError('Invalid token received. Please try again.');
                setLoading(false);
            }
        } catch (error) {
            console.error("Login error:", error);
            setError('An error occurred while logging in. Please try again later.');
            setLoading(false);
        }
    };

    useEffect(() => {
        const checkTokenExpiration = () => {
            if (typeof window !== 'undefined') {
                const token = localStorage.getItem('token');
                const tokenExpiration = localStorage.getItem('tokenExpiration');
                const currentTime = new Date().getTime();

                if (token && tokenExpiration && currentTime > tokenExpiration) {
                    localStorage.removeItem('token');
                    localStorage.removeItem('tokenExpiration');
                    localStorage.removeItem('status');
                    router.push('/login');
                }
            }
        };

        const intervalId = setInterval(checkTokenExpiration, 30000);

        return () => clearInterval(intervalId);
    }, [router]);

    
    if (!showPage) {
        return <DashboardLoader />;
    }

    return (

        <>
        
        <div className="flex-center">
           <AnimatedWaves />
            <div className="login-container">
                <h2>BirdSure Leave Management </h2>
                <p>Login to your account</p>
                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-6 mb-6">
                        <input 
                            type="text" 
                            name="username" 
                            placeholder="Username" 
                            onChange={handleChange} 
                            className="input-field"
                            required 
                        />
                    </div>
                    <div className="input-password-wrapper">
                    <input
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        placeholder="Password"
                        onChange={handleChange}
                        className="input-field"
                        required
                    />
                    <span className="visibility-toggle" onClick={togglePasswordVisibility}>
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                    </span>
                    </div>

                    {error && <p className="error-text">{error}</p>}
                    <button 
                        type="submit" 
                        className="btn-primary" 
                        disabled={loading}
                        style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center', 
                            gap: '8px',
                            opacity: loading ? 0.7 : 1,
                            cursor: loading ? 'not-allowed' : 'pointer'
                        }}
                    >
                        {loading && <CircularProgress size={20} sx={{ color: 'white' }} />}
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>
                <p className="mt-4">
                    Forgot your password? <a href="mailto:ict@birdviewinsurance.com?subject=Password Reset Request" className="link">
                        Reset here
                    </a>
                </p>
                <p class="text-center text-sm md:text-base text-gray-300 mt-10 font-light tracking-wide border-t border-gray-700 pt-6 max-w-4xl mx-auto">
                <span class="text-gray-400">
                    &copy; 2025 <strong class="text-white font-semibold">BirdSure Software Systems</strong>. All rights reserved.
                    <span class="inline-block ml-1 text-blue-500 font-medium animate-pulse">Crafted with care & precision.</span>
                </span>
                </p>

                
            </div>
        </div>

        </>

        
    );
}
