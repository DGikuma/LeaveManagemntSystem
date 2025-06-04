import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FaUserCircle, FaBars } from 'react-icons/fa';
import HomeIcon from '@mui/icons-material/Home';
import EventNoteIcon from '@mui/icons-material/EventNote';
import { useTheme } from '@mui/material/styles';
import { Button, TextField, Typography } from '@mui/material';
import SummarizeIcon from '@mui/icons-material/Summarize';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

// Custom Tooltip for Chart
const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-300 rounded shadow">
          <p className="font-bold mb-2">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: {entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };
  
  export default function LeaveUtilizationReport() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [alertType, setAlertType] = useState('');
    const [alertMessage, setAlertMessage] = useState('');
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [user, setUser] = useState(null);
    const theme = useTheme();
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [reportMenuOpen, setReportMenuOpen] = useState(false);
  
    const [leaveData, setLeaveData] = useState({
      labels: [],
      datasets: []
    });
  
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
  
    const handleGenerate = async () => {
    
      console.log('Generating leave utilization report from', startDate, 'to', endDate);
    };
  
    const handleDownload = () => {

      console.log('Downloading report PDF');
    };
       
  return (
    <div className="dashboard-container flex">
      {/* Sidebar */}
      <aside className={`sidebar ${isSidebarOpen ? 'open' : ''} transition-all duration-300`}>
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
            <li className="menu-item hover:bg-gray-700 transition-colors">
              <Link href="/admin" className="menu-link">
                <EventNoteIcon className="menu-icon text-white" />
                <span className="menu-text text-white">Admin Panel</span>
              </Link>
            </li>
          )}
          {(user?.status === 'admin' || user?.status === 'supervisor') && (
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
           )}                            
        </ul>
      </aside>

      {/* Main Content */}
      <main className={`content flex-1 p-6 transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-0'}`}>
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

        {/* Leave Summary Report*/}
        <section className="mb-6">
        <div className="p-4">
      <Typography variant="h5">Leave Summary Report</Typography>
      <div className="flex gap-4 mt-4">
        <TextField
          label="Start Date"
          type="date"
          InputLabelProps={{ shrink: true }}
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
        />
        <TextField
          label="End Date"
          type="date"
          InputLabelProps={{ shrink: true }}
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
        />
        <Button variant="contained" color="primary" onClick={handleGenerate}>
          Generate
        </Button>
        <Button variant="outlined" color="secondary" onClick={handleDownload}>
          Download PDF
        </Button>
      </div>
      {/* Report output here */}
    </div>
        </section>
      </main>
    </div>
  );
}
