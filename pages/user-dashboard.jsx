import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FaUserCircle, FaBars } from 'react-icons/fa';
import HomeIcon from '@mui/icons-material/Home';
import EventNoteIcon from '@mui/icons-material/EventNote';
import { Card, CardContent, Typography, Box, Grid } from '@mui/material';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer  } from 'recharts';
import axios from 'axios';

import { motion } from 'framer-motion';
import Avatar from '@mui/material/Avatar';
import DashboardLoader from '../components/DashboardLoader';

export default function UserDashboard({children}) {
    const [isLoading, setIsLoading] = useState(true);
    const [loading, setLoading] = useState(true);
    const [showPage, setShowPage] = useState(true);
    const [accruedLeave, setAccruedLeave] = useState(0);
    const [approvedLeave, setApprovedLeave] = useState(0);
    const [rejectedLeave, setRejectedLeave] = useState(0);
    const [pendingLeave, setPendingLeave] = useState(0);
    const [totalLeave, setTotalLeave] = useState(0);
    const [department, setDepartment] = useState('');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [user, setUser] = useState(null);
    const [leaveData, setLeaveData] = useState([]);
    const [statuses, setStatuses] = useState([]);
    const [leaveCount, setLeaveCount] = useState({ id: '', remainingLeave: 0 });

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

    const currentYear = new Date().getFullYear();

    const [showOverlay, setShowOverlay] = useState(false);

      useEffect(() => {
            const timer = setTimeout(() => setLoading(false), 5000);
            return () => clearTimeout(timer);
        }, []);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const decodedToken = JSON.parse(atob(token.split('.')[1]));
                const userDepartment = decodedToken.department || '';
                setDepartment(userDepartment);
            } catch (err) {
                console.error('Failed to decode token:', err);
            }
        }
    }, []);

    useEffect(() => {
        const fetchUserAndLeaveCount = async () => {
          const token = localStorage.getItem('token');
          if (!token) return;
      
          try {
            const userRes = await fetch('/api/user', {
              method: 'GET',
              headers: { Authorization: `Bearer ${token}` },
            });
      
            if (!userRes.ok) {
              const errorText = await userRes.text();
              console.error(`Failed to fetch user data: ${userRes.status} - ${errorText}`);
              throw new Error(`Failed to fetch user data: ${userRes.status} - ${errorText}`);
            }
      
            const userData = await userRes.json();
            setUser(userData);
      
            if (userData?.username) {
              const leaveRes = await fetch(`/api/getLeaveCount?username=${userData.username}`);
      
              if (!leaveRes.ok) {
                const errorText = await leaveRes.text();
                console.error(`Failed to fetch leave count: ${leaveRes.status} - ${errorText}`);
                throw new Error(`Failed to fetch leave count: ${leaveRes.status} - ${errorText}`);
              }
      
              const leaveInfo = await leaveRes.json();
      
              if (leaveInfo?.error) {
                throw new Error(`Error from API: ${leaveInfo.error}`);
              }
      
              console.log("Leave Info:", leaveInfo);
      
              setLeaveCount({
                id: leaveInfo.id,
                remainingLeave: leaveInfo.leave_count,
              });
      
              setTotalLeave(leaveInfo.leave_count);
            }
          } catch (err) {
            console.error('Error fetching data:', err);
            alert('Something went wrong while fetching your leave data. Please try again.');
          }
        };
      
        fetchUserAndLeaveCount();
        updateLeaveStatus();
      }, []);
      
    // Fetch leave trends
    useEffect(() => {
        const fetchLeaveTrends = async () => {
          try {
            const token = localStorage.getItem('token');
            console.log('Token:', token);  
    
            const response = await fetch('/api/leave-trends', {
              headers: {
                'Authorization': `Bearer ${token}`,
              },
            });
    
            if (!response.ok) {
              const errText = await response.text();
              console.error('Fetch failed:', errText);
              return;
            }
    
            const rawData = await response.json();
            console.log('Fetched data:', rawData);
    
            // Group by month
            const grouped = {};
    
            rawData.forEach(({ month, status, total }) => {
              if (!grouped[month]) {
                grouped[month] = { month, approved: 0, pending: 0, rejected: 0 };
              }
              const statusKey = status.toLowerCase(); 
              grouped[month][statusKey] = total;
            });
    
            const finalData = Object.values(grouped);
            console.log('📊 Final transformed data:', finalData);
    
            // Summarize for Pie Chart
            const totals = finalData.reduce(
              (acc, item) => {
                acc.approved += item.approved || 0;
                acc.pending += item.pending || 0;
                acc.rejected += item.rejected || 0;
                return acc;
              },
              { approved: 0, pending: 0, rejected: 0 }
            );
    
            const pieChartData = [
              { name: 'Approved', value: totals.approved },
              { name: 'Pending', value: totals.pending },
              { name: 'Rejected', value: totals.rejected },
            ];
    
            console.log('Pie chart data:', pieChartData);
            setLeaveData(pieChartData);
    
          } catch (error) {
            console.error('Error fetching leave trends:', error);
          }
        };
    
        fetchLeaveTrends();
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
        let employee = '';
        if (token) {
         
                const decodedToken = JSON.parse(atob(token.split('.')[1]));
                employee = decodedToken.employee_id || '';
                
           console.log('Decoded Token:', decodedToken);
        }
         
       
    
        try {
            const response = await fetch('/api/updateLeaveStatus', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ employee_id: employee }),  
            });
    
            if (response.ok) {
                const updatedCounts = await response.json();
                console.log('Received from API:', updatedCounts); 
                setApprovedLeave(updatedCounts.statusCounts.Approved); 
                setRejectedLeave(updatedCounts.statusCounts.Rejected);
                setPendingLeave(updatedCounts.statusCounts.Pending);
            } else {
                console.error('Failed to update leave status');
            }
        } catch (error) {
            console.error('Error updating leave status:', error);
        }
    };   
    
    useEffect(() => {
        const fetchAccruedLeave = async () => {
          const token = localStorage.getItem('token');
      
          if (!token) {
            console.warn('No token found in localStorage');
            return;
          }
      
          // Check if token format is valid (JWT has 3 parts)
          const parts = token.split('.');
          if (parts.length !== 3) {
            console.error('Invalid token format');
            return;
          }
      
          try {
            // Decode JWT payload (middle part)
            const payload = JSON.parse(atob(parts[1]));
            console.log('Decoded JWT payload:', payload);
      
            const username = payload?.username;
      
            if (!username) {
              console.error('Username not found in token payload');
              return;
            }
      
            console.log(`Fetching leave balance for username: ${username}`);
      
            const response = await fetch(`/api/previous-leave-balance?username=${username}`);
      
            if (response.ok) {
              const data = await response.json();
              console.log('Leave balance response:', data);
              setAccruedLeave(data.leave_count);
            } else {
              console.error('Failed to fetch accrued leave:', response.status);
            }
          } catch (error) {
            console.error('Error decoding token or fetching accrued leave:', error);
          }
        };
      
        fetchAccruedLeave();
      }, []);      

    const MotionTypography = motion(Typography);

    const cardData = [
        {
            label: `Leaves Carried Forward`,
            value: accruedLeave,
            gradient: 'linear-gradient(135deg, #38b2ac, #2c7a7b)',
        },
        {
            label: `${currentYear} - Earned Leaves`,
            value: leaveCount.remainingLeave,
            gradient: 'linear-gradient(135deg, #f6e05e, #dd6b20)',
        },
        {
            label: 'Leave Balance',
            value: totalLeave,
            gradient: 'linear-gradient(135deg, #667eea, #764ba2)',
        },
        {
            label: 'Approved Leaves',
            value: approvedLeave,
            gradient: 'linear-gradient(135deg, #48bb78, #38a169)',
        },
        {
            label: 'Rejected Leaves',
            value: rejectedLeave,
            gradient: 'linear-gradient(135deg, #f56565, #ed64a6)',
        },
        {
            label: 'Pending Leaves',
            value: pendingLeave,
            gradient: 'linear-gradient(135deg, #f6ad55, #f97316)',
        },
    ];

     if (loading) return <DashboardLoader />;
    
    return (
        <div className="dashboard-container flex">
            {/* Sidebar */}
            <aside className={`sidebar ${isSidebarOpen ? 'open' : ''} transition-all duration-300 flex flex-col justify-between min-h-screen`}>
            <div>
                <div className="sidebar-header flex items-center justify-between p-4">
                <h2 className="logo text-2xl font-semibold text-white">Dashboard</h2>
                </div>
                <ul className="menu mt-6">
                {user && user.status === 'user' && (
                    <>
                    <li className="menu-item hover:bg-gray-700 transition-colors">
                        <Link href="/apply-leave" className="menu-link flex items-center gap-2 p-2 text-white">
                        <HomeIcon />
                        <span>Apply / Pre-Plan for Leave</span>
                        </Link>
                    </li>
                    <li className="menu-item hover:bg-gray-700 transition-colors">
                        <Link href="/withdraw-leave" className="menu-link flex items-center gap-2 p-2 text-white">
                        <EventNoteIcon />
                        <span>Withdraw Leave</span>
                        </Link>
                    </li>
                    <li className="menu-item hover:bg-gray-700 transition-colors">
                        <Link href="/remind-leave" className="menu-link flex items-center gap-2 p-2 text-white">
                        <EventNoteIcon />
                        <span>Leave Approval Reminder</span>
                        </Link>
                    </li>
                    </>
                )}
                </ul>
            </div>

            <footer className="sidebar-footer text-xs text-gray-400 text-center p-4">
                © 2025 BirdSure Software Systems
            </footer>
            </aside>

            {/* Main Content */}
            <main className={`content flex-1 p-6 transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-0'}`}>
              {children}
                {/* Top Bar */}
                <header className="top-bar flex justify-between items-center mb-6">
                    <button className="menu-btn sm:hidden text-white" onClick={() => setIsSidebarOpen(true)}>
                        <FaBars />
                    </button>
                    <h1 className="main-title text-2xl font-semibold">Leave Management System</h1>
                    <div className="account-info flex items-center gap-2">
                        <div className="user-profile flex items-center gap-1 text-white">
                            <FaUserCircle className="account-icon" />
                            <div>
                                {department ? (
                                    <span className="username">{department}</span>
                                ) : (
                                    <span className="loading">Loading...</span>
                                )}
                                <span className="mx-1 text-white">:</span>
                                {user ? (
                                    <span className="username">{user.username}</span>
                                ) : (
                                    <span className="loading">Loading...</span>
                                )}
                            </div>
                        </div>
                        {/* <button
    onClick={() => setShowOverlay(true)}
    className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 transition"
>
    View Summary
</button> */}
                        <button onClick={handleLogout} className="logout-button px-3 py-1 bg-red-500 text-white rounded">
                            Logout
                        </button>
                    </div>
                </header>

                {/* Stats Cards */}
                <section style={{ width: '100%', overflow: 'hidden' }}>
                <Box sx={{ flexGrow: 1, mb: 6, px: { xs: 2, sm: 4, md: 6 } }}>
                    <Grid container spacing={3}>
                        {cardData.map((card, index) => (
                            <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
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


                {/* Leave Trends Chart (Bar Chart) */}
                <section className="leave-trends mb-6">
            <Card elevation={4} sx={{ borderRadius: 4, padding: 2, bgcolor: '#fafafa' }}>
                <CardContent>
                    <Typography variant="h6" gutterBottom sx={{ color: '#333', fontWeight: 'bold' }}>
                        Leave Trends
                    </Typography>

                    <ResponsiveContainer width="95%" height={450}>
                    <PieChart>
                    <Pie
                        data={leaveData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={120}
                        fill="#8884d8"
                        label
                    >
                        {leaveData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={36} />
                    </PieChart>

                    </ResponsiveContainer>
                </CardContent>
            </Card>
        </section>
        {/* {showOverlay && (
  <div className="fullscreen-overlay">
    <div className="fullscreen-content">
      <h2>Leave Summary</h2>
      <p>Here's a fullscreen view with animations, blur, and color gradients.</p>
      <button onClick={() => setShowOverlay(false)}>Close</button>
    </div>
  </div>
)} */}
            </main>
        </div>
    );
}
