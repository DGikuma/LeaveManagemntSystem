import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FaUserCircle, FaBars, FaTimes } from 'react-icons/fa';  // Add FaTimes for close icon
import HomeIcon from '@mui/icons-material/Home';
import EventNoteIcon from '@mui/icons-material/EventNote';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import { useTheme } from '@mui/material/styles';
import { Card, CardContent, Typography, Box, Grid, Button } from '@mui/material';
import { motion } from 'framer-motion';
import SummarizeIcon from '@mui/icons-material/Summarize';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

import DashboardLoader from '../components/DashboardLoader';

import Avatar from '@mui/material/Avatar';

import Snackbar from '@mui/material/Snackbar';
import MuiAlert from '@mui/material/Alert';


export default function Dashboard({children}) {
  const [approvedLeaves, setApprovedLeaves] = useState(0);
  const [rejectedLeaves, setRejectedLeave] = useState(0);
  const [pendingLeaves, setPendingLeave] = useState(0);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [alertType, setAlertType] = useState('true');
  const [alertMessage, setAlertMessage] = useState('');
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const theme = useTheme();
  const [reportMenuOpen, setReportMenuOpen] = useState(false);
  const [leaveData, setLeaveData] = useState({
    labels: [],
    datasets: [],
    chartData: [],
  });
  

  const MotionTypography = motion(Typography);

  const statusColors = {
    Approved: '#4CAF50',
    Pending: '#FFC107',
    Rejected: '#F44336',
    Total_Leaves: '#2196F3',
  };

  useEffect(() => {
        const timer = setTimeout(() => setLoading(false), 5000);
        return () => clearTimeout(timer);
    }, []);

  useEffect(() => {
    const fetchUser = async () => {
      setIsLoading(true);
      const token = localStorage.getItem('token');
      if (!token) {
        setAlertType('error');
        setAlertMessage('No token found. Please log in.');
        setSnackbarOpen(true);
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch('/api/user', {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (!response.ok) {
          setAlertType('error');
          setAlertMessage('Failed to fetch user data');
          setSnackbarOpen(true);
        } else {
          const data = await response.json();
          setUser(data);
        }
      } catch (error) {
        console.error('Error fetching user:', error);
        setAlertType('error');
        setAlertMessage('Error fetching user data');
        setSnackbarOpen(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, []);

  useEffect(() => {
    updateLeaveStatus();
  }, []);

  useEffect(() => {
    let intervalId;

 const fetchLeaveTrends = async () => {
  try {
    console.log('Fetching leave trends...');
    const response = await fetch('/api/admin_leave_trends');

    if (!response.ok) {
      console.error('Failed to fetch leave trends:', response.status);
      return;
    }

    const rawData = await response.json();
    console.log('Raw data received:', rawData);

    const departments = [
    'management',
    'claims',
    'underwriting',
    'ict',
    'finance & administration',
    'operations',
    'hr',
    'marketing',
    'business development',
    'legal',
    'sales',
    'customer service',
    'procurement',
    'product management',
    'project management',
    'data analysis',
    ];

    // Only status types to include in bar chart (✅ no Total_Leaves)
    const barStatuses = ['Approved', 'Rejected', 'Pending'];

    const chartData = departments.map(dep => {
      const match = rawData.find(
        r => r.department && r.department.toLowerCase() === dep.toLowerCase()
      );

      const entry = { department: dep };

      // Populate bar chart values
      barStatuses.forEach(status => {
        entry[status] = match && match[status] !== undefined ? match[status] : 0;
      });

      // Compute Total_Leaves (used in tooltip only)
      entry.Total_Leaves = match?.Total_Leaves ?? (
        (entry.Approved || 0) +
        (entry.Rejected || 0) +
        (entry.Pending || 0)
      );

      // Tooltip-only values
      entry.total_users = match?.total_users ?? 0;
      entry.department_leave_total = match?.department_leave_total ?? 0;

      return entry;
    });

    console.log('Processed chart data:', chartData);

    const datasets = barStatuses.map(status => ({
      label: status,
      dataKey: status,
      data: chartData.map(item => item[status]),
      backgroundColor: statusColors[status],
      borderRadius: 6,
      barPercentage: 0.6,
    }));

    console.log('Final datasets:', datasets);

    setLeaveData({
      labels: departments,
      datasets,
      chartData, // Includes all data for tooltip
    });

    console.log('Leave data set successfully.');

  } catch (error) {
    console.error('Error fetching leave trends:', error);
  }
};


    fetchLeaveTrends();
    intervalId = setInterval(fetchLeaveTrends, 30000);

    return () => clearInterval(intervalId);
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/logout', { method: 'POST', credentials: 'include' });
      localStorage.removeItem('token');
      sessionStorage.removeItem('token');
      window.location.href = '/login';
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const updateLeaveStatus = async () => {
    const token = localStorage.getItem('token');

    try {
      const response = await fetch('/api/admin_update_leave_status', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        }
      });

      if (response.ok) {
        const { statusCounts } = await response.json();
        setApprovedLeaves(statusCounts.approved || 0);
        setRejectedLeave(statusCounts.rejected || 0);
        setPendingLeave(statusCounts.pending || 0);
      } else {
        console.error('Failed to fetch leave status counts');
      }
    } catch (error) {
      console.error('Error fetching leave status counts:', error);
    }
  };

  const cardData = [
    {
      label: 'Approved Leaves',
      value: approvedLeaves,
      gradient: 'linear-gradient(135deg, #48bb78, #38a169)',
    },
    {
      label: 'Rejected Leaves',
      value: rejectedLeaves,
      gradient: 'linear-gradient(135deg, #f56565, #ed64a6)',
    },
    {
      label: 'Pending Leaves',
      value: pendingLeaves,
      gradient: 'linear-gradient(135deg, #f6ad55, #f97316)',
    },
  ];

  const tooltipItemStyle = {
  fontSize: '15px',
  marginBottom: '8px',
  color: '#34495e',
  lineHeight: '1.5',
};

const [newOtp, setNewOtp] = useState('');

  async function handleGenerateOtp() {
    const res = await fetch('/api/generate-otp', { method: 'POST' });
    const data = await res.json();
    if (res.ok) {
      setNewOtp(data.otp);
    } else {
      alert('Error generating OTP');
    }
  }

   if (loading) return <DashboardLoader />;

  return (

      <div>
    {isLoading ? (
      <div className="flex justify-center items-center h-full">
        <span className="text-gray-500 animate-pulse">Loading...</span>
      </div>
    ) : (

    <div className="dashboard-container flex">
      {/* Sidebar */}
      <aside className={`sidebar ${isSidebarOpen ? 'open' : ''} transition-all duration-300 relative h-screen bg-gray-900`}>
      <div className="flex flex-col h-full">
        <div>
          <div className="sidebar-header flex items-center justify-between p-4">
            <h2 className="logo text-2xl font-semibold text-white">Admin Dashboard</h2>
          </div>
          <ul className="menu mt-6">
            {user?.status === 'user' && (
              <>
                <li className="menu-item hover:bg-gray-700 transition-colors">
                  <Link href="/apply-leave" className="menu-link">
                    <HomeIcon className="menu-icon text-white" />
                    <span className="menu-text text-white">Apply / Pre-Plan for Leave</span>
                  </Link>
                </li>
                <li className="menu-item hover:bg-gray-700 transition-colors">
                  <Link href="/withdraw-leave" className="menu-link">
                    <EventNoteIcon className="menu-icon text-white" />
                    <span className="menu-text text-white">Withdraw Leave</span>
                  </Link>
                </li>
              </>
            )}
            {(user?.status === 'admin' || user?.status === 'supervisor') && (
              <>
                <li className="menu-item hover:bg-gray-700 transition-colors">
                  <Link href="/admin" className="menu-link">
                    <EventNoteIcon className="menu-icon text-white" />
                    <span className="menu-text text-white">Admin Panel</span>
                  </Link>
                </li>                
                <li className={`menu-item relative ${reportMenuOpen ? 'open' : ''}`}>
                  <button
                    className="menu-link w-full flex items-center gap-2 px-4 py-2 text-white hover:bg-gray-700 transition-all duration-200 border-none"
                    onClick={() => setReportMenuOpen(!reportMenuOpen)}
                  >
                    <SummarizeIcon className="menu-icon text-white" />
                    <span className="menu-text text-white">Reports</span>
                    <ChevronRightIcon 
                      className={`chevron-icon text-white text-sm ml-auto transform transition-transform duration-300 ${reportMenuOpen ? 'rotate-90' : ''}`} 
                    />
                  </button>

                  {reportMenuOpen && (
                    <ul className="absolute left-full top-0 ml-2 mt-2 w-44 bg-white text-gray-800 rounded-lg shadow-xl z-20 border border-gray-200 transition-all duration-300 ease-out">
                      <li className="submenu-item">
                        <Link href="/reports/leave_summary_report" className="menu-link hover:bg-gray-100">
                          Leave Summary Report
                        </Link>
                      </li>
                      <li className="submenu-item">
                        <Link href="/reports/leave_trends_report" className="menu-link hover:bg-gray-100">
                          Leave Trends Report
                        </Link>
                      </li>
                      <li className="submenu-item">
                        <Link href="/reports/leave_approval_report" className="menu-link hover:bg-gray-100">
                          Leave Approvals Report
                        </Link>
                      </li>
                      <li className="submenu-item">
                        <Link href="/reports/leave_balance_report" className="menu-link hover:bg-gray-100">
                          Leave Balances Report
                        </Link>
                      </li>
                      <li className="submenu-item">
                        <Link href="/reports/department_leave_report" className="menu-link hover:bg-gray-100">
                          Department-wise Leave
                        </Link>
                      </li>
                      <li className="submenu-item">
                        <Link href="/reports/leave_history_report" className="menu-link hover:bg-gray-100">
                          Leave History
                        </Link>
                      </li>
                      <li className="submenu-item">
                        <Link href="/reports/leave_expiry_report" className="menu-link hover:bg-gray-100">
                          Leave Expiry Report
                        </Link>
                      </li>
                      <li className="submenu-item">
                        <Link href="/reports/leave_utilization_report" className="menu-link hover:bg-gray-100">
                          Leave Utilization Report
                        </Link>
                      </li>
                    </ul>
                  )}
                </li>
              </>
            )}
          </ul>
        </div>

        {/* Footer */}
        <div className="mt-auto text-xs text-gray-400 text-center p-4">
          © 2025 BirdSure Software Systems
        </div>
      </div>
    </aside>

      {/* Main Content */}
      <main className={`content flex-1 p-6 transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-0'}`}>
        {children}
        {/* Top Bar */}
        <header className="top-bar flex justify-between items-center mb-6">
          <button className="menu-btn sm:hidden text-white" onClick={() => setIsSidebarOpen(true)}>
            <FaBars />
          </button>
          <h1 className="main-title text-3xl md:text-4xl font-semibold text-gray-800 tracking-wide leading-tight bg-gradient-to-r from-slate-800 via-gray-900 to-slate-800 text-transparent bg-clip-text drop-shadow-md">
            Leave Management System
          </h1>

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
            <button onClick={handleLogout} className="logout-button">
              Logout
            </button>
          </div>
        </header>

        {/* Stats Cards */}
        <section className="mb-6">
            <Box sx={{ width: '100%', maxWidth: '1280px', mx: 'auto', px: { xs: 2, sm: 4, md: 6 } }}>
                <Grid container spacing={3}>
                {cardData.map((card) => (
                    <Grid sx={{ gridColumn: { xs: 'span 12', sm: 'span 6', md: 'span 4' } }}>
                    <Card
                        sx={{
                        background: card.gradient,
                        color: '#fff',
                        borderRadius: 3,
                        boxShadow: 8,
                        height: '100%',
                        transition: 'transform 0.3s ease-in-out',
                        '&:hover': {
                            transform: 'translateY(-5px)',
                        },
                        }}
                    >
                        <CardContent>
                        <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
                            {card.label}
                        </Typography>
                        <MotionTypography
                            variant="h4"
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.5 }}
                        >
                            {card.value}
                        </MotionTypography>
                        </CardContent>
                    </Card>
                    </Grid>
                ))}
                </Grid>
            </Box>
            </section>


        {/* Leave Trends Chart */}
        <section className="leave-trends mb-6">
          <Box component="section" mb={6}>
            <Typography variant="h5" fontWeight="bold" gutterBottom sx={{ color: theme.palette.text.primary, textAlign: 'left', mb: 2 }}>
              Leave Trends
            </Typography>

            <Card elevation={4} sx={{ borderRadius: 4, padding: 2, bgcolor: '#fafafa' }}>
              <CardContent>

                <ResponsiveContainer width="100%" height={550}>
                <BarChart
                data={leaveData.chartData || []}
                width={1400}
                height={700}
                margin={{ top: 50, right: 70, left: 50, bottom: 100 }}
                barCategoryGap={30}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#d3d3d3" />

                <XAxis
                  dataKey="department"
                  stroke="#444"
                  angle={-30}
                  textAnchor="end"
                  height={80}
                  tick={{ fontSize: 16, fill: '#333', fontWeight: 500 }}
                />

                <YAxis
                  stroke="#444"
                  tick={{ fontSize: 16, fill: '#333', fontWeight: 500 }}
                  label={{
                    value: 'Leave Count',
                    angle: -90,
                    position: 'insideLeft',
                    offset: 15,
                    style: { fill: '#333', fontSize: 18, fontWeight: 600 },
                  }}
                />

                <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div
                        style={{
                          background: 'linear-gradient(145deg, #ffffff, #f4f6f8)',
                          borderRadius: '16px',
                          border: '1px solid #e0e6ed',
                          boxShadow: '0px 6px 18px rgba(0, 0, 0, 0.1)',
                          padding: '20px',
                          minWidth: '260px',
                          fontFamily: 'Segoe UI, Roboto, sans-serif',
                          color: '#2C3E50',
                        }}
                      >
                        <p style={{
                          fontSize: '17px',
                          fontWeight: 700,
                          marginBottom: '10px',
                          color: '#0070f3',
                          borderBottom: '1px solid #dce3eb',
                          paddingBottom: '4px',
                        }}>
                          {label.toUpperCase()}
                        </p>

                        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                          <li style={tooltipItemStyle}><strong>✅ Approved:</strong> {data.Approved}</li>
                          <li style={tooltipItemStyle}><strong>❌ Rejected:</strong> {data.Rejected}</li>
                          <li style={tooltipItemStyle}><strong>⏳ Pending:</strong> {data.Pending}</li>
                          <li style={tooltipItemStyle}><strong>👥 Total Users:</strong> {data.total_users}</li>
                          <li style={tooltipItemStyle}><strong>📈 Dept. Leave Total:</strong> {data.department_leave_total}</li>
                        </ul>
                      </div>
                    );
                  }
                  return null;
                }}
                cursor={{ fill: 'rgba(0, 112, 243, 0.05)' }}
              />

                <Legend
                  verticalAlign="top"
                  height={60}
                  iconType="circle"
                  wrapperStyle={{
                    fontSize: 16,
                    fontWeight: 600,
                    color: '#222',
                    paddingBottom: '10px',
                  }}
                />

               {leaveData.datasets?.map((ds, i) => (
                 <Bar
                  key={ds.label}
                  dataKey={ds.dataKey} // ✅ Use the actual field name in chartData
                  fill={ds.backgroundColor}
                  radius={[10, 10, 0, 0]}
                  barSize={40}
                  isAnimationActive={true}
                  animationDuration={1000 + i * 200}
                />
                ))}

              </BarChart>

                </ResponsiveContainer>

                <Typography variant="body2" sx={{ color: theme.palette.text.secondary, textAlign: 'left', mt: 2 }}>
                  This chart shows the leave trends for all Departments.
                </Typography>
              </CardContent>
            </Card>
          </Box>
        </section>
      </main>
    </div>

    
  )
}

 {/* Snackbar alert */}
    <Snackbar 
      open={snackbarOpen} 
      autoHideDuration={6000} 
      onClose={() => setSnackbarOpen(false)}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
    >
      <MuiAlert 
        elevation={6} 
        variant="filled" 
        severity={alertType} 
        onClose={() => setSnackbarOpen(false)}
      >
        {alertMessage}
      </MuiAlert>
    </Snackbar>
  </div>
);
}

