import { useState, useEffect, useRef } from 'react';
import { FaUserCircle } from 'react-icons/fa';
import CircularProgress from '@mui/material/CircularProgress';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import { useRouter } from 'next/router';
import EventNoteIcon from '@mui/icons-material/EventNote';
import DashboardLoader from '../components/DashboardLoader';

export default function RegisterUser({ children }) {
    const [isLoading, setIsLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [alertType, setAlertType] = useState('');
    const [alertSeverity, setAlertSeverity] = useState('info');
    const [alertMessage, setAlertMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [showPage, setShowPage] = useState(false);
    const [submitting, setSubmitting] = useState(false); // New state for submission spinner
    const dropdownRef = useRef(null);
    const [isLoadingPage, setIsLoadingPage] = useState(true);
    const [showSnackbar, setShowSnackbar] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [snackbarSeverity, setSnackbarSeverity] = useState('info');
    const [formData, setFormData] = useState({
        fullname: '',
        username: '',
        password: '',
        status: 'user',
        eimail: '',
        join_date: '',
        department: 'none', // <-- set to 'none'
    });

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [supervisors, setSupervisors] = useState([]);

    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'success',
    });

    const router = useRouter();

    useEffect(() => {
        const timer = setTimeout(() => setLoading(false), 5000);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    setAlertType('error');
                    setAlertMessage('No token found. Please log in.');
                    setSnackbarOpen(true);
                    setIsLoading(false);
                    return;
                }

                console.log('Submitting:', formData);

                const response = await fetch('/api/user', {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    },
                    credentials: 'include',
                });

                if (!response.ok) {
                    setAlertType('error');
                    setAlertMessage('Failed to fetch user data');
                    setSnackbarOpen(true);
                    setIsLoading(false);
                    return;
                }

                const data = await response.json();
                setUser(data);
                setIsLoading(false);
            } catch (error) {
                console.error('Error fetching user:', error);
                setAlertType('error');
                setAlertMessage('Error fetching user data');
                setSnackbarOpen(true);
                setIsLoading(false);
            }
        };

        fetchUser();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        if (formData.department === 'none') {
            setSnackbar({
                open: true,
                message: 'Please select a valid department.',
                severity: 'error',
            });
            setSubmitting(false);
            return;
        }

        try {
            const res = await fetch('/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            const data = await res.json();

            if (res.ok) {
                setSnackbar({
                    open: true,
                    message: 'User registered successfully!',
                    severity: 'success',
                });

                // Clear form
                setFormData({
                    fullname: '',
                    username: '',
                    password: '',
                    eimail: '',
                    join_date: '',
                    status: 'user',
                    department: 'none',
                });

            } else {
                setSnackbar({
                    open: true,
                    message: data.error || 'An error occurred. Please try again.',
                    severity: 'error',
                });
            }

        } catch (err) {
            setSnackbar({
                open: true,
                message: 'An error occurred. Please try again.',
                severity: 'error',
            });
        } finally {
            setSubmitting(false);
        }
    };

    const handleReset = () => {
        setFormData({
            fullname: '',
            username: '',
            password: '',
            status: 'user',
            eimail: '',
            join_date: '',
            department: ''
        });

    };

    const handleLogout = async () => {
        try {
            await fetch('/api/logout', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`,
                },
                credentials: 'include',
            });
            localStorage.removeItem('token');
            sessionStorage.removeItem('token');
            window.location.href = '/login';
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    if (loading) return <DashboardLoader />;

    return (
        <div className="dashboard-container">
            {/* Removed full-page spinner overlay */}

            <aside className="sidebar flex flex-col justify-between min-h-screen">
                <div>
                    <h2 className="logo">User Registration</h2>
                    <ul className="menu">
                        <li className="menu-item">
                            <a href="/admin" className="menu-link flex items-center gap-2">
                                <EventNoteIcon className="menu-icon text-xl" />
                                <span className="menu-text">Admin</span>
                            </a>
                        </li>
                    </ul>
                </div>

                <div className="sidebar-footer text-xs text-gray-400 text-center p-4">
                    © 2025 BirdSure Software Systems
                </div>
            </aside>

            <main className="content">
                {children}
                <header className="top-bar">
                    <div className="account-info flex items-center gap-2">
                        <div className="user-profile">
                            <FaUserCircle className="account-icon" />
                            <div>
                                {user ? (
                                    <span className="username">{user.username}</span>
                                ) : (
                                    <span className="loading">Loading...</span>
                                )}
                            </div>
                        </div>
                        <button onClick={handleLogout} className="logout-button">Logout</button>
                    </div>
                </header>

                <section className="apply-leave-section">
                    <Snackbar
                        open={snackbar.open}
                        autoHideDuration={3000}
                        onClose={() => setSnackbar({ ...snackbar, open: false })}
                        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                    >
                        <Alert
                            onClose={() => setSnackbar({ ...snackbar, open: false })}
                            severity={snackbar.severity}
                            sx={{ width: '100%' }}
                        >
                            {snackbar.message}
                        </Alert>
                    </Snackbar>
                    <h2 className="section-title">Employee Registration</h2>
                    <form onSubmit={handleSubmit} className="leave-form">
                        <input
                            type="text"
                            name="fullname"
                            placeholder="Full Name"
                            value={formData.fullname}
                            onChange={handleChange}
                            className="form-input"
                            required
                        />
                        <input
                            type="text"
                            name="username"
                            placeholder="Username"
                            value={formData.username}
                            onChange={handleChange}
                            className="form-input"
                            required
                        />
                        <input
                            type="password"
                            name="password"
                            placeholder="Password"
                            value={formData.password}
                            onChange={handleChange}
                            className="form-input"
                            required
                        />
                        <select
                            name="status"
                            value={formData.status}
                            onChange={handleChange}
                            className="form-input"
                        >
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                        </select>

                        <input
                            type="email"
                            name="eimail"
                            placeholder="Email"
                            value={formData.eimail}
                            onChange={handleChange}
                            className="form-input"
                            required
                        />
                        <input
                            type="date"
                            name="join_date"
                            value={formData.join_date}
                            onChange={handleChange}
                            className="form-input"
                            required
                        />
                        <select
                            name="department"
                            value={formData.department}
                            onChange={handleChange}
                            className="form-input"
                        >
                            <option value="none" disabled>Select Department</option>
                            <option value="management">Management</option>
                            <option value="claims">Claims</option>
                            <option value="underwriting">Underwriting</option>
                            <option value="ict">ICT</option>
                            <option value="finance & administration">Finance & Administration</option>
                            <option value="operations">Operations</option>
                            <option value="hr">HR</option>
                            <option value="marketing">Marketing</option>
                            <option value="business development">Business Development</option>
                            <option value="legal">Legal</option>
                            <option value="sales">Sales</option>
                            <option value="customer service">Customer Service</option>
                            <option value="procurement">Procurement</option>
                            <option value="product management">Product Management</option>
                            <option value="project management">Project Management</option>
                            <option value="data analysis">Data Analysis</option>
                        </select>

                        {error && <p className="error-text">{error}</p>}
                        {success && <p className="success-text">{success}</p>}

                        <div className="flex justify-center gap-6 mt-6">
                            <button
                                type="submit"
                                className="submit-button w-1/3 bg-blue-500 text-white p-2 rounded text-sm flex items-center justify-center"
                                disabled={submitting}
                            >
                                {submitting ? (
                                    <>
                                        <CircularProgress size={20} color="inherit" className="mr-2" />
                                        Registering...
                                    </>
                                ) : (
                                    "Submit"
                                )}
                            </button>
                            <button
                                type="button"
                                onClick={handleReset}
                                className="reset-button w-1/3 bg-gray-500 text-white p-2 rounded text-sm"
                            >
                                Reset
                            </button>
                        </div>

                    </form>
                </section>
            </main>

        </div>
    );
}