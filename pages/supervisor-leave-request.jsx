import { useEffect, useState } from 'react';
import { Button,  Typography,  Box,  Paper,  Table,  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@mui/material';
import TableFooter from "@mui/material/TableFooter";
import TablePagination from "@mui/material/TablePagination";
import IconButton from "@mui/material/IconButton";
import FirstPageIcon from "@mui/icons-material/FirstPage";
import KeyboardArrowLeft from "@mui/icons-material/KeyboardArrowLeft";
import KeyboardArrowRight from "@mui/icons-material/KeyboardArrowRight";
import LastPageIcon from "@mui/icons-material/LastPage";
import { FaUserCircle } from 'react-icons/fa';
import EventNoteIcon from '@mui/icons-material/EventNote';
import { useTheme } from '@mui/material/styles';
import PropTypes from "prop-types";
import DashboardLoader from '../components/DashboardLoader';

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
            {theme.direction === "rtl" ? <LastPageIcon /> : <FirstPageIcon />}
        </IconButton>
        <IconButton
            onClick={handleBackButtonClick}
            disabled={page === 0}
            aria-label="previous page"
        >
            {theme.direction === "rtl" ? (
            <KeyboardArrowRight />
            ) : (
            <KeyboardArrowLeft />
            )}
        </IconButton>
        <IconButton
            onClick={handleNextButtonClick}
            disabled={page >= Math.ceil(count / rowsPerPage) - 1}
            aria-label="next page"
        >
            {theme.direction === "rtl" ? (
            <KeyboardArrowLeft />
            ) : (
            <KeyboardArrowRight />
            )}
        </IconButton>
        <IconButton
            onClick={handleLastPageButtonClick}
            disabled={page >= Math.ceil(count / rowsPerPage) - 1}
            aria-label="last page"
        >
            {theme.direction === "rtl" ? <FirstPageIcon /> : <LastPageIcon />}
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

export default function SupervisorLeaveRequest({children}) {
    const [requests, setRequests] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingPage, setIsLoadingPage] = useState(true);
    const [showPage, setShowPage] = useState(false);
    const [user, setUser] = useState(null);
    const [open, setOpen] = useState(false);
    const [reason, setReason] = useState('');
    const [selectedRequestId, setSelectedRequestId] = useState(null);
    const theme = useTheme();
    const [department, setDepartment] = useState('');
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);


    const sidebarColor = '#2C6B2F'; 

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
        const fetchUser = async () => {
            try {
                const token = localStorage.getItem('token');
                if (token) {
                    const response = await fetch('/api/user', {
                        method: 'GET',
                        headers: {
                            'Authorization': `Bearer ${token}`,
                        },
                        credentials: 'include',
                    });

                    if (response.ok) {
                        const data = await response.json();
                        setUser(data);
                    } else {
                        console.error('Failed to fetch user');
                    }
                } else {
                    console.error('No token found');
                }
            } catch (error) {
                console.error('Failed to fetch user:', error);
            }
        };

        fetchUser();
    }, []);    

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

      const handleChangePage = (event, newPage) => {
        setPage(newPage);
        };

        const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
        };
            
    const handleOpenDialog = (id) => {
        setSelectedRequestId(id);
        setOpen(true);
    };

    const handleCloseDialog = () => {
        setOpen(false);
        setReason('');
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
                setRequests(requests.map(req => req.id === selectedRequestId ? { ...req, status: 'Rejected', reason } : req));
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
                setRequests(requests.map(req => req.id === id ? { ...req, status: 'Approved' } : req));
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
                <h2 className="logo">Supervisor Panel</h2>
                <ul className="menu">
                <li className="menu-item">
                    <a href="/supervisor-dashboard" className="menu-link">
                    <EventNoteIcon className="menu-icon hd-icon" fontSize="large" />
                    <span className="menu-text">Home</span>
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
                        </div>
                        <button onClick={handleLogout} className="logout-button">Logout</button>
                    </div>
                </header>
                
                <section className="admin-content">
                    <Typography variant="h4" gutterBottom>
                        Manage Leave Requests
                    </Typography>
                    <Box sx={{ overflowX: 'auto' }}>
                    <TableContainer component={Paper} sx={{ boxShadow: 5, borderRadius: 3, overflow: 'hidden' }}>
                    <Table sx={{ minWidth: 750 }} aria-label="leave requests table">
                        <TableHead>
                            <TableRow sx={{ backgroundColor: sidebarColor, color: '#fff', borderBottom: '2px solid #e0e0e0' }}>
                                <TableCell sx={{ fontWeight: 'bold', color: '#fff', fontSize: 16 }}>Employee ID</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', color: '#fff', fontSize: 16 }}>FullName</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', color: '#fff', fontSize: 16 }}>Leave Type</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', color: '#fff', fontSize: 16 }}>Start Date</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', color: '#fff', fontSize: 16 }}>End Date</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', color: '#fff', fontSize: 16 }}>Status</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', color: '#fff', fontSize: 16 }}>Reason</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', color: '#fff', fontSize: 16 }}>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {(rowsPerPage > 0
                                ? requests.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                                : requests
                                ).map((req) => (
                                <TableRow
                                    key={req.id}
                                    sx={{
                                        '&:hover': { backgroundColor: '#f5f5f5' },
                                        transition: 'background-color 0.3s ease',
                                        borderBottom: '1px solid #e0e0e0',
                                    }}
                                >
                                    <TableCell sx={{ fontSize: 14, fontWeight: 500, color: '#333' }}>{req.employee_id}</TableCell>
                                    <TableCell sx={{ fontSize: 14, fontWeight: 500, color: '#333' }}>{req.fullname}</TableCell>
                                    <TableCell sx={{ fontSize: 14, fontWeight: 500, color: '#333' }}>{req.leave_type}</TableCell>
                                    <TableCell sx={{ fontSize: 14, fontWeight: 500, color: '#333' }}>
                                        {new Date(req.start_date).toLocaleDateString()}
                                    </TableCell>
                                    <TableCell sx={{ fontSize: 14, fontWeight: 500, color: '#333' }}>
                                        {new Date(req.end_date).toLocaleDateString()}
                                    </TableCell>
                                    <TableCell
                                        sx={{
                                            color: req.status === 'Approved' ? '#4CAF50' : req.status === 'Rejected' ? '#f44336' : '#FF9800',
                                            fontWeight: 600,
                                            fontSize: 14,
                                        }}
                                    >
                                        {req.status}
                                    </TableCell>
                                    <TableCell sx={{ fontSize: 14, fontWeight: 500, color: '#333' }}>{req.reason}</TableCell>
                                    <TableCell>
                                        {req.status === 'Pending' && (
                                            <>
                                                <Button
                                                    onClick={() => handleApprove(req.id)}
                                                    sx={{
                                                        backgroundColor: '#4CAF50',
                                                        color: '#fff',
                                                        fontWeight: '600',
                                                        borderRadius: '12px',
                                                        '&:hover': { backgroundColor: '#45a049' },
                                                        padding: '6px 16px',
                                                        marginRight: '12px',
                                                    }}
                                                >
                                                    Approve
                                                </Button>
                                                <Button
                                                    onClick={() => handleOpenDialog(req.id)}
                                                    sx={{
                                                        backgroundColor: '#f44336',
                                                        color: '#fff',
                                                        fontWeight: '600',
                                                        borderRadius: '12px',
                                                        '&:hover': { backgroundColor: '#e53935' },
                                                        padding: '6px 16px',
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
                        <TableFooter>
                        <TableRow>
                            <TablePagination
                            count={requests.length}
                            page={page}
                            onPageChange={handleChangePage}
                            rowsPerPage={rowsPerPage}
                            onRowsPerPageChange={handleChangeRowsPerPage}
                            rowsPerPageOptions={[5, 10, 25, { label: 'All', value: -1 }]}
                            labelDisplayedRows={({ from, to, count }) => `${from}-${to} of ${count}`}
                            colSpan={8}
                            ActionsComponent={TablePaginationActions}
                            />
                        </TableRow>
                        </TableFooter>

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
