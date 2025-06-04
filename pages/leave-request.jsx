import { useEffect, useState } from 'react';
import {
  Button, Typography, Box, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  Snackbar, Alert, CircularProgress
} from '@mui/material';
import { FaUserCircle } from 'react-icons/fa';
import EventNoteIcon from '@mui/icons-material/EventNote';
import { useTheme } from '@mui/material/styles';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import Stack from '@mui/material/Stack';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { motion } from 'framer-motion';
import dayjs from 'dayjs';

import DashboardLoader from '../components/DashboardLoader';

export default function LeaveRequest({children}) {
  const [requests, setRequests] = useState([]);
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [selectedRequestId, setSelectedRequestId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const theme = useTheme();
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [loadingId, setLoadingId] = useState(true);
  const [pageLoading, setPageLoading] = useState(true);
  const [loading, setLoading] = useState(true);


  const handleSearch = () => {
    if (!startDate || !endDate) return;
    const filtered = requests.filter(req => {
      const start = new Date(req.start_date);
      return start >= startDate.toDate() && start <= endDate.toDate();
    });
    setFilteredRequests(filtered);
  };

   useEffect(() => {
        const timer = setTimeout(() => setLoading(false), 5000);
        return () => clearTimeout(timer);
    }, []);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem('token');
        if (token) {
          const response = await fetch('/api/user', {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${token}` },
            credentials: 'include',
          });
          if (response.ok) {
            const data = await response.json();
            setUser(data);
          }
        }
      } catch (error) {
        console.error('Failed to fetch user:', error);
      }
    };
  
    const fetchRequests = async () => {
      try {
        const response = await fetch('/api/leave-requests');
        const data = await response.json();
        setRequests(data);
        setFilteredRequests(data);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
  
    const fetchAll = async () => {
      await Promise.all([fetchUser(), fetchRequests()]);
      setPageLoading(false);
    };
  
    fetchAll();
  }, []);
  

  const handleOpenDialog = (id) => {
    setSelectedRequestId(id);
    setOpen(true);
  };

  const handleCloseDialog = () => {
    setOpen(false);
    setReason('');
  };

  const handleSnackbarClose = () => {
    setSnackbar({ ...snackbar, open: false });
  };

    const handleReject = async () => {
    try {
      const response = await fetch('/api/updateLeaveRequest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request_id: selectedRequestId, action: 'reject', reason }),
      });

      if (response.ok) {
        const updatedRequest = await response.json();
        const updatedRequests = requests.map(req =>
          req.id === selectedRequestId ? { ...req, status: 'Rejected', reason } : req
        );
        setRequests(updatedRequests);
        setFilteredRequests(updatedRequests);
      } else {
        throw new Error('Failed to update leave request');
      }
    } catch (error) {
      console.error('Error updating leave request:', error);
    }
    handleCloseDialog();
  };

  const handleApprove = async (id) => {
    try {
      const response = await fetch('/api/updateLeaveRequest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request_id: id, action: 'approve' }),
      });

      if (response.ok) {
        const updatedRequest = await response.json();
        const updatedRequests = requests.map(req =>
          req.id === id ? { ...req, status: 'Approved' } : req
        );
        setRequests(updatedRequests);
        setFilteredRequests(updatedRequests);
      } else {
        throw new Error('Failed to update leave request');
      }
    } catch (error) {
      console.error('Error updating leave request:', error);
    }
  };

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

  if (loading) return <DashboardLoader />;

  return (
        <div className="dashboard-container">
            <aside className="sidebar flex flex-col justify-between min-h-screen">
                <div>
                    <h2 className="logo">Admin Panel</h2>
                    <ul className="menu">
                    <li className="menu-item">
                        <a href="/admin" className="menu-link">
                        <EventNoteIcon className="menu-icon hd-icon" fontSize="large" />
                        <span className="menu-text">Admin</span>
                        </a>
                    </li>
                    <li className="menu-item">
                        <a href="/leave-request" className="menu-link">
                        <EventNoteIcon className="menu-icon hd-icon" fontSize="large" />
                        <span className="menu-text">Leave Requests</span>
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
                    <div className="account-info flex items-center gap-1">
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
                
                <section className="admin-content">
                    <Typography variant="h4" gutterBottom>
                        Manage Leave Requests
                    </Typography>
                    <Box sx={{ overflowX: 'auto' }}>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <Stack direction="row" spacing={2} sx={{ mb: 3, alignItems: 'center' }}>
                        <DatePicker
                        label="Start Date"
                        value={startDate}
                        onChange={setStartDate}
                        renderInput={(params) => <TextField {...params} size="small" />}
                        />
                        <DatePicker
                        label="End Date"
                        value={endDate}
                        onChange={setEndDate}
                        renderInput={(params) => <TextField {...params} size="small" />}
                        />
                        <Button
                        variant="contained"
                        sx={{ textTransform: 'none', backgroundColor: '#333', '&:hover': { backgroundColor: '#555' } }}
                        onClick={handleSearch}
                        >
                        Search
                        </Button>
                    </Stack>
                    </LocalizationProvider>

                    <TableContainer component={Paper} sx={{ boxShadow: 3, borderRadius: 2 }}>
                        <Table sx={{ minWidth: 650 }} aria-label="leave requests table">
                            <TableHead>
                            <TableRow sx={{ backgroundColor: '#e0e0e0' }}>
                                {['Employee ID', 'FullName', 'Leave Type', 'Start Date', 'End Date', 'Status', 'Reason', 'Actions'].map((heading) => (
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
                            {filteredRequests.map((req) => (
                                <TableRow
                                key={req.id}
                                sx={{
                                    '&:hover': {
                                    backgroundColor: '#f9f9f9',
                                    },
                                    transition: 'background-color 0.3s ease',
                                }}
                                >
                                <TableCell>{req.employee_id}</TableCell>
                                <TableCell>{req.fullname}</TableCell>
                                <TableCell>{req.leave_type}</TableCell>
                                <TableCell>{new Date(req.start_date).toLocaleDateString()}</TableCell>
                                <TableCell>{new Date(req.end_date).toLocaleDateString()}</TableCell>
                                <TableCell
                                    sx={{
                                    color:
                                        req.status === 'Approved'
                                        ? '#2e7d32'
                                        : req.status === 'Rejected'
                                        ? '#c62828'
                                        : '#f9a825',
                                    fontWeight: 600,
                                    }}
                                >
                                    {req.status}
                                </TableCell>
                                <TableCell>{req.reason}</TableCell>
                                <TableCell>
                                    {req.status === 'Pending' && (
                                    <>
                                        <Button
                                        onClick={() => handleApprove(req.id)}
                                        sx={{
                                            backgroundColor: '#2e7d32',
                                            color: '#fff',
                                            fontWeight: 500,
                                            borderRadius: '6px',
                                            fontSize: '14px',
                                            textTransform: 'none',
                                            px: 2,
                                            py: 1,
                                            '&:hover': { backgroundColor: '#27632a' },
                                            mr: 1.5,
                                        }}
                                        >
                                        Approve
                                        </Button>
                                        <Button
                                        onClick={() => handleOpenDialog(req.id)}
                                        sx={{
                                            backgroundColor: '#c62828',
                                            color: '#fff',
                                            fontWeight: 500,
                                            borderRadius: '6px',
                                            fontSize: '14px',
                                            textTransform: 'none',
                                            px: 2,
                                            py: 1,
                                            '&:hover': { backgroundColor: '#b71c1c' },
                                        }}
                                        >
                                        Reject
                                        </Button>
                                    </>
                                    )}
                                </TableCell>
                                </TableRow>
                            ))}
                            </TableBody>
                        </Table>
                        </TableContainer>

                    </Box>
                    
                </section>
            </main>
            <Dialog
            open={open}
            onClose={handleCloseDialog}
            TransitionProps={{
                onEntering: (node) => {
                node.style.opacity = 0;
                node.style.transform = 'translateY(-20px)';
                requestAnimationFrame(() => {
                    node.style.transition = 'all 300ms ease';
                    node.style.opacity = 1;
                    node.style.transform = 'translateY(0)';
                });
                },
            }}
            PaperProps={{
                sx: {
                borderRadius: 4,
                boxShadow: '0 12px 24px rgba(0, 0, 0, 0.2)',
                background: 'linear-gradient(to right, #ffffff, #f0f4f8)',
                padding: 3,
                minWidth: { xs: '90%', sm: 400 },
                },
            }}
            >
            <DialogTitle
                sx={{
                fontSize: '1.5rem',
                fontWeight: 'bold',
                textAlign: 'center',
                color: '#2C6B2F',
                mb: 2,
                }}
            >
                🚫 Reject Leave Request
            </DialogTitle>

            <DialogContent>
                <TextField
                autoFocus
                fullWidth
                label="Reason for Rejection"
                variant="outlined"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                multiline
                rows={4}
                sx={{
                    backgroundColor: '#fff',
                    borderRadius: 2,
                    '& .MuiOutlinedInput-root': {
                    '& fieldset': {
                        borderColor: '#c1c1c1',
                    },
                    '&:hover fieldset': {
                        borderColor: '#4CAF50',
                    },
                    '&.Mui-focused fieldset': {
                        borderColor: '#2C6B2F',
                    },
                    },
                    '& .MuiInputLabel-root': {
                    fontWeight: 500,
                    color: '#555',
                    },
                }}
                />
            </DialogContent>

            <DialogActions
                sx={{
                display: 'flex',
                justifyContent: 'center',
                gap: 2,
                mt: 2,
                }}
            >
                <Button
                onClick={handleCloseDialog}
                sx={{
                    px: 3,
                    py: 1,
                    fontWeight: 600,
                    backgroundColor: '#e0e4e8',
                    color: '#333',
                    borderRadius: '10px',
                    '&:hover': {
                    backgroundColor: '#cfd4d9',
                    },
                }}
                >
                Cancel
                </Button>

                <Button
                onClick={handleReject}
                sx={{
                    px: 3,
                    py: 1,
                    fontWeight: 600,
                    backgroundColor: '#ff4d4d',
                    color: '#fff',
                    borderRadius: '10px',
                    '&:hover': {
                    backgroundColor: '#e60000',
                    },
                }}
                >
                Reject
                </Button>
            </DialogActions>
            </Dialog>

        </div>
    );
}
