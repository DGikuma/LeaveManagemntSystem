import { useEffect, useState } from 'react';
import React from 'react';
import Link from 'next/link';
import { FaUserCircle, FaBars } from 'react-icons/fa';
import HomeIcon from '@mui/icons-material/Home';
import EventNoteIcon from '@mui/icons-material/EventNote';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import { useTheme } from '@mui/material/styles';
import { Card, CardContent, Typography, Box, Grid } from '@mui/material';
import { motion } from 'framer-motion';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableFooter from '@mui/material/TableFooter';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import IconButton from '@mui/material/IconButton';
import FirstPageIcon from '@mui/icons-material/FirstPage';
import KeyboardArrowLeft from '@mui/icons-material/KeyboardArrowLeft';
import KeyboardArrowRight from '@mui/icons-material/KeyboardArrowRight';
import LastPageIcon from '@mui/icons-material/LastPage';
import DescriptionIcon from '@mui/icons-material/Description';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction'; // for click handling
import { Dialog, DialogTitle, DialogContent } from '@mui/material';
import { Snackbar, Alert, Slide} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import WarningIcon from '@mui/icons-material/Warning';
import InfoIcon from '@mui/icons-material/Info';
import CloseIcon from '@mui/icons-material/Close';
import PropTypes from 'prop-types';
import DashboardLoader from '../components/DashboardLoader';

import Avatar from '@mui/material/Avatar';

function TablePaginationActions(props) {
const theme = useTheme();
const { count, page, rowsPerPage, onPageChange } = props;

const handleFirstPageButtonClick = (event) => {
  onPageChange(event, 0);
};

const handleBackButtonClick = (event) => {
  onPageChange(event, page - 1);
};

const handleNextButtonClick = (event) => {
  onPageChange(event, page + 1);
};

const handleLastPageButtonClick = (event) => {
  onPageChange(event, Math.max(0, Math.ceil(count / rowsPerPage) - 1));
};

return (
  <Box sx={{ flexShrink: 0, ml: 2.5 }}>
    <IconButton
      onClick={handleFirstPageButtonClick}
      disabled={page === 0}
      aria-label="first page"
    >
      {theme.direction === 'rtl' ? <LastPageIcon /> : <FirstPageIcon />}
    </IconButton>
    <IconButton
      onClick={handleBackButtonClick}
      disabled={page === 0}
      aria-label="previous page"
    >
      {theme.direction === 'rtl' ? <KeyboardArrowRight /> : <KeyboardArrowLeft />}
    </IconButton>
    <IconButton
      onClick={handleNextButtonClick}
      disabled={page >= Math.ceil(count / rowsPerPage) - 1}
      aria-label="next page"
    >
      {theme.direction === 'rtl' ? <KeyboardArrowLeft /> : <KeyboardArrowRight />}
    </IconButton>
    <IconButton
      onClick={handleLastPageButtonClick}
      disabled={page >= Math.ceil(count / rowsPerPage) - 1}
      aria-label="last page"
    >
      {theme.direction === 'rtl' ? <FirstPageIcon /> : <LastPageIcon />}
    </IconButton>
  </Box>
);
}

TablePaginationActions.propTypes = {
count: PropTypes.number.isRequired,
onPageChange: PropTypes.func.isRequired,
page: PropTypes.number.isRequired,
rowsPerPage: PropTypes.number.isRequired,
};

export default function SupervisorDashboard({children}) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingPage, setIsLoadingPage] = useState(true);
    const [rows, setRows] = useState([]);
    const [alertMessage, setAlertMessage] = useState('');
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [user, setUser] = useState(null);
    const theme = useTheme();
    const sidebarColor = '#3f51b5';
    const [department, setDepartment] = useState('');

    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);

    const [open, setOpen] = useState(false);
    const [calendarData, setCalendarData] = useState([]);
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [selectedDate, setSelectedDate] = useState(null); 
    const [openDateModal, setOpenDateModal] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [alertType, setAlertType] = useState(null); 
    const [otp, setOtp] = useState('');
    const [otpVerified, setOtpVerified] = useState(false);
    const [supervisorName, setSupervisorName] = useState('');
    const [otpUserId, setOtpUserId] = useState('');


    const [page, setPage] = React.useState(0);
    const [rowsPerPage, setRowsPerPage] = React.useState(5);
  
    // Avoid a layout jump when reaching the last page with empty rows.
    const emptyRows =
      page > 0 ? Math.max(0, (1 + page) * rowsPerPage - rows.length) : 0;
  
    const handleChangePage = (event, newPage) => {
      setPage(newPage);
    };
  
    const handleChangeRowsPerPage = (event) => {
      setRowsPerPage(parseInt(event.target.value, 10));
      setPage(0);
    };

    const kenyanHolidays = [
        { title: 'New Year\'s Day', date: '2025-01-01' },
        { title: 'Good Friday', date: '2025-04-18' },
        { title: 'Easter Monday', date: '2025-04-21' },
        { title: 'Labour Day', date: '2025-05-01' },
        { title: 'Mau Mau Day', date: '2025-10-20' },
        { title: 'Madaraka Day', date: '2025-06-01' },
        { title: 'Kenya Republic Day', date: '2025-12-12' },
        { title: 'Christmas Day', date: '2025-12-25' },
        { title: 'Boxing Day', date: '2025-12-26' },
        { title: 'Heroes Day', date: '2025-10-10' }, 
        { title: 'Eid al-Fitr', date: '2025-05-21' }, 
        { title: 'Eid al-Adha', date: '2025-06-28' }, 
        { title: 'Assumption of Mary', date: '2025-08-15' }, 
        { title: 'All Saints Day', date: '2025-11-01' }, 
      ];

    const handleClose = () => {
        setOpen(false);
        setSelectedEmployee(null);
        setCalendarData([]);
    };
  
    const onEventClick = (info) => {
        const event = info.event;
        const leaveType = event.title.split(' ')[0]; 
        const leaveState = event.title.split(' ')[1]; 
        const leaveStartDate = event.startStr; 
        const leaveEndDate = event.endStr;
      
        setSnackbarMessage(
          `Leave Type: ${leaveType}, Status: ${leaveState}, From: ${leaveStartDate}, To: ${leaveEndDate}`
        );
        setSnackbarOpen(true);
      };

    const [leaveData, setLeaveData] = useState({
        labels: [],
        datasets: []
    });

    const [requests, setRequests] = useState([]);  

      useEffect(() => {
            const timer = setTimeout(() => setLoading(false), 5000);
            return () => clearTimeout(timer);
        }, []);

    useEffect(() => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const decoded = JSON.parse(atob(token.split('.')[1]));
          const userId = decoded.id || '';
          setOtpUserId(userId);
        } catch (err) {
          console.error('Failed to decode token:', err);
        }
      }
      setIsLoading(false);
    }, []);

    useEffect(() => {
    const fetchOTP = async () => {
      if (!otp) return;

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
        const response = await fetch('/api/otps', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ otp })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          setAlertType('error');
          setAlertMessage(data.message || 'OTP verification failed.');
          setSnackbarOpen(true);
        } else {
          setOtpVerified(true);
          setSupervisorName(data.supervisorName);
          setAlertType('success');
          setAlertMessage(`OTP verified! Supervisor: ${data.supervisorName}`);
          setSnackbarOpen(true);
        }
      } catch (error) {
        console.error('❌ Error verifying OTP:', error);
        setAlertType('error');
        setAlertMessage('An unexpected error occurred while verifying OTP.');
        setSnackbarOpen(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOTP();
  }, [otp]);

    useEffect(() => {
        const fetchLeaveRequests = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                console.warn('No token found for fetching leave requests');
                return;
            }

            try {
                const res = await fetch('/api/department_leave_requests', {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (res.ok) {
                    const data = await res.json();
                    console.log('Fetched leave requests:', data.requests); // ✅ Confirm data
                    setRequests(data.requests);
                } else {
                    console.error('Failed to fetch leave requests');
                }
            } catch (err) {
                console.error('Error fetching leave requests:', err);
            }
        };

        fetchLeaveRequests();
    }, []);

    const handleLogout = async () => {
        try {
            await fetch('/api/logout', { method: 'POST', credentials: 'include' });
            localStorage.removeItem('token');
            sessionStorage.removeItem('token');
            window.location.href = '/supervisor-login';
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    useEffect(() => {
    const fetchEmployees = async () => {
      setIsLoading(true);

      const token = localStorage.getItem('token');
      console.log('Received Token from localStorage:', token);

      if (!token) {
        setAlertType('error');
        setAlertMessage('No token found. Please log in.');
        setSnackbarOpen(true);
        setIsLoading(false);
        return;
      }

      try {
        const employeesResponse = await fetch('/api/employeesBySupervisor', {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!employeesResponse.ok) {
          const errorBody = await employeesResponse.text();
          console.error('Server error response:', errorBody);
          throw new Error('Failed to fetch employees');
        }

        const employeesData = await employeesResponse.json();
        setEmployees(employeesData.employees || []);
      } catch (error) {
        console.error('Error fetching employees:', error.message);
        setAlertType('error');
        setAlertMessage('Failed to load employees.');
        setSnackbarOpen(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchEmployees();
  }, []);
    
      const handleOpenCalendar = async (username) => {
      setSelectedEmployee(username);

      try {
        const res = await fetch(`/api/leaves?username=${username}`);

        const contentType = res.headers.get('content-type');

        if (!res.ok) {
          let errorMessage = `Failed to fetch leave data: ${res.statusText}`;
          if (contentType && contentType.includes('application/json')) {
            const errorData = await res.json();
            errorMessage = errorData.error || errorMessage;
          }
          throw new Error(errorMessage);
        }

        if (!contentType || !contentType.includes('application/json')) {
          throw new Error('Invalid response format');
        }

        const data = await res.json();

        if (!Array.isArray(data)) {
          console.error('Unexpected data format:', data);
          throw new Error('Invalid leave data format');
        }

        console.log('Leave data:', data);

        const events = data.map((leave) => {
          const status = leave.status?.trim().toLowerCase() || 'unknown';

          return {
            title: leave.leave_type || 'Leave',
            start: new Date(leave.start_date),
            end: new Date(leave.end_date),
            allDay: true,
            backgroundColor: getStatusColor(status),
            borderColor: getStatusColor(status),
            textColor: '#fff',
          };
        });

        setCalendarData(events);
        setOpen(true);

      } catch (error) {
        console.error('❌ Failed to load calendar data:', error.message);
        alert('Error fetching leave data. Please try again later.');
      }
    };
      
      // Function to map status to colors
      const getStatusColor = (status) => {
        switch (status) {
          case 'approved':
            return '#4CAF50'; // Green
          case 'pending':
            return '#FF9800'; // Orange
          case 'rejected':
            return '#F44336'; // Red
          default:
            return '#2196F3'; // Blue for unknown or fallback
        }
      };
      
       if (loading) return <DashboardLoader />;
      
    return (
        <div className="dashboard-container flex">
            {/* Sidebar */}
            <aside className={`sidebar ${isSidebarOpen ? 'open' : ''} transition-all duration-300 flex flex-col justify-between min-h-screen`}>
            <div>
                <div className="sidebar-header flex items-center justify-between p-4">
                <h2 className="logo text-2xl font-semibold text-white">Supervisor Dashboard</h2>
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
                    <>
                        <li className="menu-item hover:bg-gray-700 transition-colors">
                            <Link href="/supervisor-leave-request" className="menu-link">
                                <EventNoteIcon className="menu-icon text-white" />
                                <span className="menu-text text-white">Leave Requests</span>
                            </Link>
                        </li>
                    </>
                </ul>
            </div>

            <div className="sidebar-footer text-xs text-gray-400 text-center p-4">
                © 2025 BirdSure Software Systems
            </div>
            </aside>

            {/* Main Content */}
            <main className={`content flex-1 p-6 transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-0'}`}>
                 {children}
                <header className="top-bar flex justify-between items-center mb-6">
                    <button className="menu-btn sm:hidden text-white" onClick={() => setIsSidebarOpen(true)}>
                        <FaBars />
                    </button>
                    <h1 className="main-title text-2xl font-semibold">Leave Management System</h1>
                   <div className="account-info flex items-center gap-2">
                   <div className="user-profile">
                      <FaUserCircle className="account-icon" />
                    </div>
                    <button onClick={handleLogout} className="logout-button">
                        Logout
                    </button>
                </div>
                </header>

                {/* Department Leave Request Table */}
                <section className="leave-trends mb-6">
                    <Typography variant="h4" gutterBottom>
                        Department Employees
                    </Typography>
                    <Box sx={{ overflowX: 'auto' }}>
                    <TableContainer component={Paper} sx={{ boxShadow: 3, borderRadius: 2 }}>
                    <Table sx={{ minWidth: 650 }} aria-label="employees table">
                        <TableHead>
                        <TableRow sx={{ backgroundColor: '#e0e0e0' }}>
                            {['Employee ID', 'Full Name', 'Email', 'Department'].map((heading) => (
                            <TableCell
                                key={heading}
                                sx={{
                                fontWeight: 'bold',
                                color: '#333',
                                fontSize: '15px',
                                textTransform: 'uppercase',
                                letterSpacing: '0.5px',
                                }}
                            >
                                {heading}
                            </TableCell>
                            ))}
                        </TableRow>
                        </TableHead>

                        <TableBody>
                        {isLoading ? (
                            <TableRow>
                            <TableCell colSpan={4} align="center">
                                Loading employees...
                            </TableCell>
                            </TableRow>
                        ) : employees.length === 0 ? (
                            <TableRow>
                            <TableCell colSpan={4} align="center">
                                No employees mapped to you.
                            </TableCell>
                            </TableRow>
                        ) : (
                            (rowsPerPage > 0
                            ? employees.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                            : employees
                            ).map((emp) => (
                            <TableRow
                                key={emp.id || emp.username}
                                sx={{
                                '&:hover': { backgroundColor: '#f9f9f9' },
                                transition: 'background-color 0.3s ease',
                                }}
                            >
                                <TableCell sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <IconButton
                                    onClick={() => handleOpenCalendar(emp.username)}
                                    sx={{ color: '#1976d2', p: 0 }}
                                >
                                    <PersonOutlineOutlinedIcon fontSize="large" />
                                </IconButton>
                                {emp.username}
                                </TableCell>
                                <TableCell>{emp.fullname}</TableCell>
                                <TableCell>{emp.eimail}</TableCell>
                                <TableCell>{emp.department}</TableCell>
                            </TableRow>
                            ))
                        )}

                        {/* Empty rows for spacing */}
                        {employees.length > 0 && rowsPerPage > 0 &&
                            (rowsPerPage - Math.min(rowsPerPage, employees.length - page * rowsPerPage)) > 0 && (
                            <TableRow style={{ height: 53 * (rowsPerPage - Math.min(rowsPerPage, employees.length - page * rowsPerPage)) }}>
                            <TableCell colSpan={4} />
                            </TableRow>
                        )}
                        </TableBody>

                        <TableFooter>
                        <TableRow>
                            <TablePagination
                            count={employees.length}
                            page={page}
                            onPageChange={handleChangePage}
                            rowsPerPage={rowsPerPage}
                            onRowsPerPageChange={handleChangeRowsPerPage}
                            rowsPerPageOptions={[5, 10, 25, { label: 'All', value: -1 }]}
                            labelDisplayedRows={({ from, to, count }) => `${from}-${to} of ${count}`}
                            colSpan={4}
                            slotProps={{
                                select: {
                                inputProps: {
                                    'aria-label': 'rows per page',
                                },
                                native: true,
                                },
                            }}
                            ActionsComponent={TablePaginationActions}
                            />
                        </TableRow>
                        </TableFooter>
                    </Table>
                    </TableContainer>
                    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="md" PaperProps={{
                    style: {
                        borderRadius: '20px',
                        boxShadow: '0 8px 30px rgba(0, 0, 0, 0.2)',
                        backgroundColor: '#f9fafb',
                        padding: '10px',
                    }
                }}>

                    <DialogTitle sx={{ fontWeight: 'bold', fontSize: '1.6rem', color: '#0b1f3a', textAlign: 'center' }}>
                        Leave Calendar
                    </DialogTitle>

                    <DialogContent sx={{ padding: '20px', backgroundColor: '#ffffff', borderRadius: '12px' }}>
                        <FullCalendar
                            plugins={[dayGridPlugin, interactionPlugin]}
                            initialView="dayGridMonth"
                            events={[
                                ...calendarData,
                                ...kenyanHolidays.map((holiday) => ({
                                    title: holiday.title,
                                    date: holiday.date,
                                    backgroundColor: '#d32f2f',
                                    borderColor: '#d32f2f',
                                    textColor: '#fff',
                                })),
                            ]}
                            eventClick={onEventClick}
                            dateClick={(info) => {
                                console.log('Date clicked:', info);
                                setSelectedDate(info.dateStr);
                                setOpenDateModal(true);
                            }}
                            headerToolbar={{
                                left: 'prev,next today',
                                center: 'title',
                                right: 'dayGridMonth,dayGridWeek,dayGridDay',
                            }}
                            editable={true}
                            droppable={true}
                            height="auto"
                            themeSystem="bootstrap5"
                            dayMaxEventRows={true}
                            contentHeight="auto"
                            aspectRatio={1.8}
                        />

                    </DialogContent>

                    {/* Snackbar placed here */}
                    <Snackbar
                    open={snackbarOpen}
                    autoHideDuration={6000}
                    onClose={() => setSnackbarOpen(false)}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                    slots={{ transition: Slide }}
                    >
                    <Box
                        sx={{
                        backgroundColor: '#ffffff',
                        maxWidth: '700px',
                        width: '100%',
                        p: 3,
                        m: 2,
                        borderRadius: '20px',
                        boxShadow: '0 12px 30px rgba(0, 0, 0, 0.2)',
                        display: 'flex',
                        flexDirection: 'column',
                        borderLeft: `8px solid ${
                            alertType === 'success'
                            ? '#00b894'
                            : alertType === 'error'
                            ? '#d63031'
                            : alertType === 'warning'
                            ? '#fdcb6e'
                            : '#0984e3'
                        }`,
                        }}
                    >
                        <Box display="flex" alignItems="center" justifyContent="space-between">
                        <Box display="flex" alignItems="center">
                            {alertType === 'success' && <CheckCircleIcon sx={{ fontSize: 28, color: '#00b894', mr: 1 }} />}
                            {alertType === 'error' && <ErrorIcon sx={{ fontSize: 28, color: '#d63031', mr: 1 }} />}
                            {alertType === 'warning' && <WarningIcon sx={{ fontSize: 28, color: '#fdcb6e', mr: 1 }} />}
                            {alertType === 'info' && <InfoIcon sx={{ fontSize: 28, color: '#0984e3', mr: 1 }} />}
                            <Typography
                            variant="h6"
                            sx={{
                                fontWeight: 700,
                                color:
                                alertType === 'success'
                                    ? '#00b894'
                                    : alertType === 'error'
                                    ? '#d63031'
                                    : alertType === 'warning'
                                    ? '#e17055'
                                    : '#0984e3',
                            }}
                            >
                            {alertType?.toUpperCase() || 'INFO'}
                            </Typography>
                        </Box>
                        <IconButton size="small" onClick={() => setSnackbarOpen(false)}>
                            <CloseIcon />
                        </IconButton>
                        </Box>

                        <Typography
                        variant="body1"
                        sx={{
                            mt: 1.5,
                            fontSize: '1rem',
                            color: '#374151', // Tailwind's gray-700 for premium contrast
                            lineHeight: 1.8,
                            fontWeight: 500,
                        }}
                        >
                        {snackbarMessage}
                        </Typography>
                    </Box>
                    </Snackbar>
                </Dialog>

                                    </Box>
                </section>
            </main>
        </div>
    );
}
