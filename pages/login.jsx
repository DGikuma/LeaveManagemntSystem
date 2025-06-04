import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import AnimatedWaves from '../components/AnimatedWaves';
import SystemPageLoader from '../components/SystemPageLoader';

export default function Login() {
    const [credentials, setCredentials] = useState({ username: '', password: '' });
    const [error, setError] = useState('');
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    const [showPage, setShowPage] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingPage, setIsLoadingPage] = useState(true);

useEffect(() => {
    const timer = setTimeout(() => {
        setShowPage(true);
    }, 1500);

    return () => clearTimeout(timer);
}, []);


    const handleChange = (e) => {
        setCredentials(prevState => ({
            ...prevState,
            [e.target.name]: e.target.value
        }));
    };

    const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!credentials.username || !credentials.password) {
        setError('Please enter both username and password');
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
            return;
        }

        if (!res.ok || !data.success) {
            console.warn("Login failed:", data?.message);
            setError(data?.message || 'Invalid credentials');
            return; 
        }

        if (data.token) {
            localStorage.setItem('token', data.token);
            const decodedToken = JSON.parse(atob(data.token.split('.')[1]));
            const expirationTime = new Date().getTime() + (decodedToken.exp * 1000);
            localStorage.setItem('tokenExpiration', expirationTime);

            console.log("Login response:", data);

            // Updated redirection logic (supervisor removed)
            if (data.status === 'admin') {
                window.location.href = '/dashboard';
            } else {
                window.location.href = '/user-dashboard';
            }
        } else {
            setError('Invalid token received. Please try again.');
        }
    } catch (error) {
        console.error("Login error:", error);
        setError('An error occurred while logging in. Please try again later.');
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

    
    if (!showPage || loading) {
        return <SystemPageLoader />;
    }

    return (

        <>
        
        <div className="flex-center">
           <AnimatedWaves />
            <div className="login-container">
                <h2>BirdSure Leave Management System</h2>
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
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-6 mb-6">
                        <input 
                            type="password" 
                            name="password" 
                            placeholder="Password" 
                            onChange={handleChange} 
                            className="input-field"
                            required 
                        />
                    </div>

                    {error && <p className="error-text">{error}</p>}
                    <button type="submit" className="btn-primary">Login</button>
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
