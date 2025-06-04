import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FaUserCircle, FaBars } from 'react-icons/fa';
import HomeIcon from '@mui/icons-material/Home';
import EventNoteIcon from '@mui/icons-material/EventNote';
import { useTheme } from '@mui/material/styles';
import { Button, Typography } from '@mui/material';
import { jsPDF } from 'jspdf';
import SummarizeIcon from '@mui/icons-material/Summarize';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

export default function LeaveTrendsReport() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [alertType, setAlertType] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [reportType, setReportType] = useState('monthly');
  const theme = useTheme();
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reportMenuOpen, setReportMenuOpen] = useState(false);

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
            Authorization: `Bearer ${token}`,
          },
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

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const response = await fetch(`/api/report/leave-trends?reportType=${reportType}`);

        if (!response.ok) {
          throw new Error('Error fetching report data');
        }

        const data = await response.json();
        setReportData(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [reportType]);

  const handleDownload = () => {
    const doc = new jsPDF();
    doc.text('Leave Trends Report', 20, 20);
    let y = 30;

    reportData.forEach((row) => {
      doc.text(`${reportType === 'monthly' ? 'Month' : 'Year'}: ${reportType === 'monthly' ? `Month ${row.month}` : row.year}`, 20, y);
      doc.text(`Total Requests: ${row.total_requests}`, 20, y + 10);
      y += 20;
    });

    doc.save('leave_trends_report.pdf');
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

        {/* Select Report Type */}
        <div className="mb-6">
          <Typography variant="h6">Select Report Type</Typography>
          <Button
            onClick={() => setReportType('monthly')}
            variant={reportType === 'monthly' ? 'contained' : 'outlined'}
            className="mr-2"
          >
            Monthly
          </Button>
          <Button
            onClick={() => setReportType('yearly')}
            variant={reportType === 'yearly' ? 'contained' : 'outlined'}
          >
            Yearly
          </Button>
        </div>

        {/* Leave Trends Report */}
        <section className="mb-6">
          <div>
            <h3>{reportType === 'monthly' ? 'Leave Requests by Month' : 'Leave Requests by Year'}</h3>
            <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>{reportType === 'monthly' ? 'Month' : 'Year'}</th>
                  <th>Total Requests</th>
                </tr>
              </thead>
              <tbody>
                {reportData.map((row, index) => (
                  <tr key={index}>
                    <td>{reportType === 'monthly' ? `Month ${row.month}` : row.year}</td>
                    <td>{row.total_requests}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

            <Button onClick={handleDownload} variant="contained" color="primary" className="mt-4">
              Download PDF
            </Button>
          </div>
        </section>
      </main>
    </div>
  );
}
