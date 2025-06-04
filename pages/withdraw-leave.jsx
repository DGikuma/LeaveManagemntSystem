import { useState, useEffect } from 'react';
import { FaUserCircle, FaHome } from 'react-icons/fa';
import CircularProgress from '@mui/material/CircularProgress';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import { FaTrashAlt } from 'react-icons/fa';

import TableContainer from '@mui/material/TableContainer';
import Paper from '@mui/material/Paper';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import DashboardLoader from '../components/DashboardLoader';

import {Select, MenuItem } from "@mui/material";
import { KeyboardArrowLeft, KeyboardArrowRight } from "@mui/icons-material";
import IconButton from '@mui/material/IconButton';

export default function WithdrawLeave({children}) {
    const [isLoading, setIsLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [employee_id, setEmployeeId] = useState(''); 
    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isLoadingPage, setIsLoadingPage] = useState(true);
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [retry, setRetry] = useState(null); // retry will store employee_id to retry


    const [snackbar, setSnackbar] = useState({
        open: false,
        severity: 'info', // 'error' | 'success' | 'warning' | 'info'
        message: '',
    });


    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);
    
    const filteredLeaves = leaves.filter(leave => leave.employee_id === employee_id);
    
    const handleChangePage = (newPage) => {
        setPage(newPage);
    };
    
    const handleChangeRowsPerPage = (e) => {
        setRowsPerPage(parseInt(e.target.value, 10));
        setPage(0); // Reset to first page
    };
    
    const paginatedLeaves = rowsPerPage > 0
        ? filteredLeaves.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
        : filteredLeaves;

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

            const response = await fetch('/api/user', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                setAlertType('error');
                setAlertMessage('Failed to fetch user data');
                setSnackbarOpen(true);
                setIsLoading(false);
                return;
            }

            const data = await response.json();
            console.log('User data:', data);

            setUser(data);
            setEmployeeId(data.username);
            fetchLeaves(data.username); // ✅ Move fetch here AFTER setting employeeId
            setIsLoading(false);

            // ✅ Set interval after fetching first time
            const interval = setInterval(() => {
                fetchLeaves(data.username);
            }, 60000);

            return () => clearInterval(interval); // Cleanup on unmount
        } catch (error) {
            setAlertType('error');
            setAlertMessage('Error fetching user data');
            setSnackbarOpen(true);
            setIsLoading(false);
        }
    };

    fetchUser();
        employee_id && fetchLeaves(employee_id); 
        const interval = setInterval(() => {
            fetchLeaves(employee_id);
        }, 60000); 
    }, []);

    const fetchLeaves = async (employee_id) => {
    setLoading(true);
    setRetry(null); // Clear any previous retry state
    try {
        const token = localStorage.getItem('token');
        if (!employee_id) {
        throw new Error('Employee ID is required');
        }

        const response = await fetch(`/api/leaves?username=${employee_id}`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
        },
        });

        if (!response.ok) {
        let errorMessage = 'Failed to fetch leave records';

        if (response.status === 401) {
            setRetry(() => () => fetchLeaves(employee_id)); // Store retry callback
            throw new Error('Unauthorized. Please log in again or retry.');
        }

        const errorText = await response.text();
        try {
            const errorData = errorText ? JSON.parse(errorText) : {};
            errorMessage = errorData.error || errorMessage;
        } catch {
            errorMessage = errorText || errorMessage;
        }

        throw new Error(errorMessage);
        }

        const data = await response.json();
        setLeaves(data);

        setSnackbar({
        open: true,
        severity: 'success',
        message: 'Leave records fetched successfully!',
        });
    } catch (error) {
        console.error('❌ Error fetching leave records:', error);
        setSnackbar({
        open: true,
        severity: 'error',
        message: `Error: ${error.message}`,
        });
    } finally {
        setLoading(false);
    }
    };

    const handleDeleteLeave = async (leave_id) => {
    const token = localStorage.getItem('token');

    if (!token) {
        setSnackbar({
        open: true,
        severity: 'error',
        message: 'No token found. Please log in.',
        });
        return;
    }

    try {
        const res = await fetch(`/api/withdraw-leave?id=${leave_id}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`,
        },
        });

        if (!res.ok) {
        const errorText = await res.text();
        const errorData = errorText ? JSON.parse(errorText) : { error: 'Unknown error occurred' };
        throw new Error(errorData.error || 'Something went wrong');
        }

        const data = await res.json();

        setSnackbar({
        open: true,
        severity: 'success',
        message: data.message || 'Leave request withdrawn successfully!',
        });

        fetchLeaves(employee_id);

    } catch (error) {
        setSnackbar({
        open: true,
        severity: 'error',
        message: `Error: ${error.message || 'An unknown error occurred'}`,
        });
    }
    };

    const handleWithdrawClick = () => {
        if (!employee_id) {
            setAlertType('error');
            setAlertMessage('Please provide an Employee ID.');
            setSnackbarOpen(true);
            return;
        }

        fetchLeaves(employee_id);
    };

    const handleLogout = async () => {
        try {
            await fetch('/api/logout', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`,
                },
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
            {/* Sidebar */}
            <aside className="sidebar flex flex-col justify-between min-h-screen">
        <div>
            <h2 className="logo">Withdraw Leave Application</h2>
            <ul className="menu">
            <li className="menu-item">
                <a href="/user-dashboard" className="menu-link flex items-center gap-2">
                <FaHome className="menu-icon text-xl" />
                <span className="menu-text">Home</span>
                </a>
            </li>
            </ul>
        </div>

        <footer className="sidebar-footer text-xs text-gray-400 text-center p-4">
            © 2025 BirdSure Software Systems
        </footer>
        </aside>

            {/* Main Content */}
            <main className="content">
                {children}
                {/* Top Bar */}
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

                {/* Leave Application Form */}
                <section className="mt-6">
                    <h2 className="text-lg font-bold mb-2">Withdraw Leave</h2>

                    {/* Input Field for Leave ID */}
                    <input
                    type="text"
                    placeholder="Enter Employee ID"
                    value={employee_id}
                    disabled
                    className="form-input bg-gray-100 cursor-not-allowed"
                    required
                />

                    <button
                        onClick={handleWithdrawClick}
                        className="withdraw-button w-1/1 bg-gray-500 text-white p-2 rounded text-sm"
                    >
                        <LibraryBooksIcon className="text-lg" />
                        Fetch Leaves
                    </button>
                    {loading && (
                    <Box display="flex" justifyContent="center" alignItems="center" p={2}>
                        <CircularProgress size={24} />
                    </Box>
                    )}


                    <TableContainer component={Paper} className="admin-table-container">
                    <table className="admin-table w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-200">
                        <th className="px-4 py-2">Employee ID</th>
                        <th className="px-4 py-2">Leave Type</th>
                        <th className="px-4 py-2">Start Date</th>
                        <th className="px-4 py-2">End Date</th>
                        <th className="px-4 py-2">Status</th>
                        <th className="px-4 py-2">Reason</th>
                        <th className="px-4 py-2">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedLeaves.length > 0 ? (
                        paginatedLeaves.map((leave) => (
                            <tr key={leave.id} className="border-t hover:bg-gray-50">
                            <td className="px-4 py-2">{leave.employee_id}</td>
                            <td className="px-4 py-2">{leave.leave_type}</td>
                            <td className="px-4 py-2">{new Date(leave.start_date).toLocaleDateString()}</td>
                            <td className="px-4 py-2">{new Date(leave.end_date).toLocaleDateString()}</td>
                            <td className={`px-4 py-2 ${leave.status.toLowerCase()} ${leave.status === 'Pending' ? 'font-bold' : ''}`}>
                                {leave.status}
                            </td>
                            <td className="px-4 py-2">{leave.reason}</td>
                            <td className="px-4 py-2">
                                {leave.status === 'Pending' ? (
                                <button onClick={() => handleDeleteLeave(leave.id)} className="reset-button">
                                    Withdraw Leave
                                    <FaTrashAlt className="text-lg ml-1" />
                                </button>
                                ) : (
                                <span className="text-gray-500">Can't Delete Leave</span>
                                )}
                            </td>
                            </tr>
                        ))
                        ) : (
                        <tr>
                            <td colSpan={7} className="text-center py-4">
                            No leave records found.
                            </td>
                        </tr>
                        )}
                    </tbody>
                    </table>
                </TableContainer>

                {/* Pagination Controls */}
                <div className="flex items-center justify-between mt-4 px-2">
                    <div className="text-sm text-gray-600">
                    Rows per page:
                    <Select
                        value={rowsPerPage}
                        onChange={handleChangeRowsPerPage}
                        variant="standard"
                        className="ml-2"
                        size="small"
                    >
                        {[5, 10, 25, { label: "All", value: -1 }].map((option) =>
                        typeof option === "object" ? (
                            <MenuItem key={option.value} value={option.value}>
                            {option.label}
                            </MenuItem>
                        ) : (
                            <MenuItem key={option} value={option}>
                            {option}
                            </MenuItem>
                        )
                        )}
                    </Select>
                    </div>

                   <div className="pagination-container">
                    <IconButton
                        onClick={() => handleChangePage(page - 1)}
                        disabled={page === 0}
                        className={`pagination-button ${page === 0 ? 'disabled' : ''}`}
                    >
                        <KeyboardArrowLeft />
                    </IconButton>

                    <span className="pagination-info">
                        {rowsPerPage === -1
                        ? `1-${filteredLeaves.length} of ${filteredLeaves.length}`
                        : `${page * rowsPerPage + 1}-${Math.min(
                            (page + 1) * rowsPerPage,
                            filteredLeaves.length
                            )} of ${filteredLeaves.length}`}
                    </span>

                    <IconButton
                        onClick={() => handleChangePage(page + 1)}
                        disabled={page >= Math.ceil(filteredLeaves.length / rowsPerPage) - 1}
                        className={`pagination-button ${
                        page >= Math.ceil(filteredLeaves.length / rowsPerPage) - 1 ? 'disabled' : ''
                        }`}
                    >
                        <KeyboardArrowRight />
                    </IconButton>
                    </div>
                    </div>
                </section>
            </main>

            {/* Snackbar for Alerts */}
           <Snackbar
            open={snackbar.open}
            autoHideDuration={3000}
            onClose={() => setSnackbar({ ...snackbar, open: false })}
            anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
            <Alert
            onClose={() => setSnackbar({ ...snackbar, open: false })}
            severity={snackbar.severity}
            sx={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
            >
            <span>{snackbar.message}</span>
            {retry && (
                <Button
                color="inherit"
                size="small"
                onClick={() => {
                    setSnackbar({ ...snackbar, open: false });
                    retry(); // Retry previous call
                }}
                >
                RETRY
                </Button>
            )}
            </Alert>

        </Snackbar>

        </div>
    );
}
