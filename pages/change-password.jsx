import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import AnimatedWaves from '../components/AnimatedWaves';
import DashboardLoader from '../components/DashboardLoader';
import { Snackbar, Alert, IconButton, InputAdornment, TextField } from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';

export default function ChangePassword() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [passwordStrength, setPasswordStrength] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPage, setShowPage] = useState(false);

  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('success');

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowPage(true);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleSnackbarClose = () => setSnackbarOpen(false);

  const togglePasswordVisibility = (field) => {
    setShowPassword((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === 'newPassword') {
      evaluateStrength(value);
    }
  };

  const evaluateStrength = (password) => {
    let strength = '';
    const conditions = [
      /.{8,}/,
      /[A-Z]/,
      /[a-z]/,
      /[0-9]/,
      /[^A-Za-z0-9]/,
    ];
    const passed = conditions.filter((regex) => regex.test(password)).length;

    if (passed <= 2) strength = 'Weak';
    else if (passed === 3 || passed === 4) strength = 'Medium';
    else if (passed === 5) strength = 'Strong';

    setPasswordStrength(strength);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (formData.newPassword !== formData.confirmPassword) {
      showMessage('New passwords do not match.', 'error');
      setLoading(false);
      return;
    }

    const passwordValid = /.{8,}/.test(formData.newPassword) &&
      /[A-Z]/.test(formData.newPassword) &&
      /[a-z]/.test(formData.newPassword) &&
      /[0-9]/.test(formData.newPassword) &&
      /[^A-Za-z0-9]/.test(formData.newPassword);

    if (!passwordValid) {
      showMessage('Password must be at least 8 characters and include uppercase, lowercase, number, and symbol.', 'error');
      setLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      console.log("TOKEN:", token);
      const response = await axios.post(
        '/api/change-password',
        {
          oldPassword: formData.currentPassword,
          newPassword: formData.newPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      showMessage(response.data.message || 'Password changed successfully.', 'success');
      setFormData({ currentPassword: '', newPassword: '', confirmPassword: '' });

      setTimeout(() => {
        router.push('/login');
      }, 1500);
    } catch (error) {
      showMessage(error.response?.data?.message || 'Something went wrong. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (msg, severity) => {
    setSnackbarMessage(msg);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  if (!showPage) return <DashboardLoader />;

  return (
    <>
      <div className="flex-center min-h-screen bg-gray-50 relative">
        <AnimatedWaves />
        <div className="login-container bg-white shadow-md rounded-lg p-6 max-w-md w-full z-10">
          <h2 className="text-2xl font-semibold mb-2 text-center">BirdSure Leave Management Portal</h2>
          <p className="text-sm text-gray-500 mb-6 text-center">Change your password</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Old Password */}
            <div className="relative">
              <label className="block text-sm mb-1">Old Password</label>
              <TextField
                fullWidth
                type={showPassword.current ? 'text' : 'password'}
                name="currentPassword"
                value={formData.currentPassword}
                onChange={handleChange}
                required
                size="small"
                variant="outlined"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => togglePasswordVisibility('current')} edge="end">
                        {showPassword.current ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </div>

            {/* New Password */}
            <div className="relative">
              <label className="block text-sm mb-1">New Password</label>
              <TextField
                fullWidth
                type={showPassword.new ? 'text' : 'password'}
                name="newPassword"
                value={formData.newPassword}
                onChange={handleChange}
                required
                size="small"
                variant="outlined"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => togglePasswordVisibility('new')} edge="end">
                        {showPassword.new ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              {formData.newPassword && (
                <p
                    className={`text-sm mt-1 font-semibold transition-colors duration-300 ${
                    passwordStrength === 'Strong'
                        ? 'text-green-600'
                        : passwordStrength === 'Medium'
                        ? 'text-yellow-600'
                        : 'text-red-600'
                    }`}
                >
                    Password Strength: {passwordStrength}
                </p>
                )}
            </div>

            {/* Confirm Password */}
            <div className="relative">
              <label className="block text-sm mb-1">Confirm New Password</label>
              <TextField
                fullWidth
                type={showPassword.confirm ? 'text' : 'password'}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                size="small"
                variant="outlined"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => togglePasswordVisibility('confirm')} edge="end">
                        {showPassword.confirm ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary"
            >
              {loading ? 'Changing...' : 'Change Password'}
            </button>
          </form>

          <p className="mt-4 text-sm text-center">
            Need help?{' '}
            <a href="mailto:ict@birdviewinsurance.com" className="text-blue-600 underline">
              Contact IT support
            </a>
          </p>

          <p className="text-center text-sm text-gray-400 mt-10 border-t pt-6">
            &copy; 2025 <strong className="text-gray-700 font-semibold">BirdSure Software Systems</strong>. All rights reserved.
            <span className="inline-block ml-1 text-blue-500 font-medium animate-pulse">Crafted with care & precision.</span>
          </p>
        </div>
      </div>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleSnackbarClose} severity={snackbarSeverity} sx={{ width: '100%' }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </>
  );
}
