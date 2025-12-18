import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import AnimatedWaves from '../components/AnimatedWaves';
import DashboardLoader from '../components/DashboardLoader';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { CircularProgress } from '@mui/material';

export default function Login() {
    const [credentials, setCredentials] = useState({ username: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPage, setShowPage] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const router = useRouter();

    useEffect(() => {
        const timer = setTimeout(() => setShowPage(true), 1000);
        return () => clearTimeout(timer);
    }, []);

    const togglePasswordVisibility = () => setShowPassword(prev => !prev);

    const handleChange = (e) => {
        setCredentials(prev => ({ ...prev, [e.target.name]: e.target.value }));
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

            const data = await res.json();

            if (!res.ok || !data.success) {
                setError(data?.message || 'Invalid credentials');
                setLoading(false);
                return;
            }

            // ✅ Store token first
            localStorage.setItem('token', data.token);
            const decodedToken = JSON.parse(atob(data.token.split('.')[1]));
            localStorage.setItem('tokenExpiration', decodedToken.exp * 1000);

            // 🔹 First login? Redirect to change-password
            if (data.mustChangePassword) {
                router.push('/change-password');
                return;
            }

            // 🔹 Normal login → redirect by role
            if (data.status === 'admin') router.push('/dashboard');
            else router.push('/user-dashboard');

        } catch (err) {
            console.error('Login error:', err);
            setError('An error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (!showPage) return <DashboardLoader />;

    return (
        <div className="flex-center min-h-screen bg-gray-50">
            <AnimatedWaves />
            <div className="login-container bg-white shadow-md rounded-lg p-6 max-w-md w-full z-10">
                <h2 className="text-2xl font-semibold text-center">BirdSure Leave Management</h2>
                <p className="text-sm text-gray-500 mb-6 text-center">Login to your account</p>
                <form onSubmit={handleSubmit}>
                    <input
                        type="text"
                        name="username"
                        placeholder="Username"
                        value={credentials.username}
                        onChange={handleChange}
                        className="input-field mb-4"
                        required
                    />
                    <div className="relative mb-4">
                        <input
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            placeholder="Password"
                            value={credentials.password}
                            onChange={handleChange}
                            className="input-field"
                            required
                        />
                        <span className="absolute right-2 top-2 cursor-pointer" onClick={togglePasswordVisibility}>
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                        </span>
                    </div>

                    {error && <p className="text-red-600 mb-2">{error}</p>}

                    <button
                        type="submit"
                        className="btn-primary w-full flex justify-center items-center gap-2"
                        disabled={loading}
                    >
                        {loading && <CircularProgress size={20} sx={{ color: 'white' }} />}
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>
            </div>
        </div>
    );
}
