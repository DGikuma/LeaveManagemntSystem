import { useState, useEffect } from 'react';
import { FaUserCircle, FaHome } from 'react-icons/fa';
import CircularProgress from '@mui/material/CircularProgress';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import { FaTrashAlt } from 'react-icons/fa';

import TableContainer from '@mui/material/TableContainer';
import Paper from '@mui/material/Paper';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import { styled } from '@mui/system';
import DashboardLoader from '../components/DashboardLoader';
import {Select, MenuItem } from "@mui/material";
import { KeyboardArrowLeft, KeyboardArrowRight } from "@mui/icons-material";
import IconButton from '@mui/material/IconButton';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';


const DialogWrapper = styled(Dialog)(({ theme }) => ({
    '& .MuiDialog-paper': {
        backgroundColor: '#F9FAFB',
        borderRadius: '12px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)', // A bit more floating shadow
        width: '100%',
        maxWidth: '500px', // Max width for dialog box
        margin: theme.spacing(2),
    },
}));

const Title = styled(DialogTitle)(({ theme }) => ({
    fontSize: '1.75rem',
    fontWeight: 600,
    color: '#2C3E50',
    textAlign: 'center',
    padding: theme.spacing(2),
}));

const CustomTextField = styled(TextField)(({ theme }) => ({
    backgroundColor: '#fff',
    borderRadius: '8px',
    '& .MuiOutlinedInput-root': {
        '& fieldset': {
            borderColor: '#BDC3C7',
        },
        '&:hover fieldset': {
            borderColor: '#3498DB',
        },
    },
}));

const CustomButton = styled(Button)(({ theme, color }) => ({
    textTransform: 'none',
    borderRadius: '8px',
    fontWeight: 'bold',
    padding: '12px 20px',
    backgroundColor: color === 'cancel' ? '#E74C3C' : '#3498DB',
    color: '#fff',
    '&:hover': {
        backgroundColor: color === 'cancel' ? '#C0392B' : '#2980B9',
    },
}));
export default function RemindLeave({children}) {
    const [isLoading, setIsLoading] = useState(true);
    const [loading, setLoading] = useState(true);
    const [isLoadingPage, setIsLoadingPage] = useState(true);
    const [showPage, setShowPage] = useState(false);
    const [user, setUser] = useState(null);
    const [supervisorEmail, setSupervisorEmail] = useState('');
    const [employee_id, setEmployeeId] = useState(''); 
    const [leaves, setLeaves] = useState([]);
    const [openDialog, setOpenDialog] = useState(false);
    const [emailSubject, setEmailSubject] = useState('');
    const [emailBody, setEmailBody] = useState('');

    const [snackbar, setSnackbar] = useState({
    open: false,
    severity: 'info', // 'success', 'error', 'warning', etc.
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
                setUser(data);
                setEmployeeId(data.username); // Assuming username is the employee ID
                const supervisorId = data.supervisor_id;
        
                // Fetch supervisor data (email and name)
                if (supervisorId) {
                    const supervisorResponse = await fetch(`/api/users?id=${supervisorId}`, {
                        headers: {
                            'Authorization': `Bearer ${token}`,
                        },
                    });
        
                    if (supervisorResponse.ok) {
                        const supervisorData = await supervisorResponse.json();
                        setSupervisorEmail(supervisorData.email); 
                    } else {
                        setAlertType('error');
                        setAlertMessage('Failed to fetch supervisor data');
                        setSnackbarOpen(true);
                    }
                }
        
                setIsLoading(false);
            } catch (error) {
                setAlertType('error');
                setAlertMessage('Error fetching user data');
                setSnackbarOpen(true);
                setIsLoading(false);
            }
        };
        fetchUser();
    }, []);  
    
    const handleWithdrawClick = () => {
        if (!employee_id) {
            setAlertType('error');
            setAlertMessage('Please provide an Employee ID.');
            setSnackbarOpen(true);
            return;
        }

        fetchLeaves(employee_id);
    };

    const fetchLeaves = async (employee_id) => {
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

            console.log('Response:', response); // Log the response object
            console.log('Response URL:', response.url); // Log the URL of the response

            if (!response.ok) {
                const errorText = await response.text();
                const errorData = errorText ? JSON.parse(errorText) : { error: 'Unknown error occurred' };
                throw new Error(errorData.error || 'Failed to fetch leave records');
            }

            const data = await response.json();
            setLeaves(data);
        } catch (error) {
            console.error('❌ Error fetching leave records:', error);
            setAlertType('error');
            setAlertMessage(`Error fetching leave records: ${error.message}`);
            setSnackbarOpen(true);
        }
    };

    const handleDialogOpen = (leaveDetails) => {
        setEmailSubject(`Leave request reminder for ${leaveDetails.fullname}`);
        setEmailBody(`Dear Supervisor,\n\nThis is a reminder about ${leaveDetails.fullname}'s leave request for ${leaveDetails.leave_type} from ${new Date(leaveDetails.start_date).toLocaleDateString()} to ${new Date(leaveDetails.end_date).toLocaleDateString()}. \n\nPlease review the request.\n\nBest regards`);
        setOpenDialog(true);
    };
    
    const handleDialogClose = () => {
        setOpenDialog(false);
    };
    
    const handleSendEmail = async () => {
    try {
        const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
            subject: emailSubject,
            body: emailBody,
        }),
        });

        const data = await response.json();

        if (response.ok) {
        setSnackbar({
            open: true,
            severity: 'success',
            message: 'Reminder email sent successfully!',
        });
        setOpenDialog(false);
        } else {
        setSnackbar({
            open: true,
            severity: 'error',
            message: data.error || 'Error sending email: Unknown error',
        });
        }
    } catch (error) {
        setSnackbar({
        open: true,
        severity: 'error',
        message: `Error: ${error.message || 'Unknown error'}`,
        });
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
            {/* Sidebar */}
            <aside className="sidebar flex flex-col justify-between min-h-screen">
        <div>
            <h2 className="logo">Leave Approval Reminder</h2>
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
                    <h2 className="text-lg font-bold mb-2">Approval Reminder</h2>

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
                                <button onClick={() => handleDialogOpen(leave)} className="submit-button">
                                    Send Reminder
                                </button>
                                ) : (
                                <span className="text-gray-500">Can't Send Reminder</span>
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

            <DialogWrapper open={openDialog} onClose={handleDialogClose}>
            <Title>Send Reminder Email</Title>
            <DialogContent>
                <CustomTextField
                    label="Subject"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    fullWidth
                    margin="normal"
                />
                <CustomTextField
                    label="Body"
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                    fullWidth
                    multiline
                    rows={4}
                    margin="normal"
                />
            </DialogContent>
            <DialogActions>
                <CustomButton onClick={handleDialogClose} color="cancel">
                    Cancel
                </CustomButton>
                <CustomButton onClick={handleSendEmail} color="send">
                    Send
                </CustomButton>
            </DialogActions>
        </DialogWrapper>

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
                sx={{ width: '100%' }}
            >
                {snackbar.message}
            </Alert>
            </Snackbar>

        </div>
    );
}
