import { useEffect, useState } from 'react';
import { FaUserCircle } from 'react-icons/fa';
import HomeIcon from '@mui/icons-material/Home';
import EventNoteIcon from '@mui/icons-material/EventNote';

export default function LeaveRequest() {
    const [requests, setRequests] = useState([]);
    const [user, setUser] = useState(null); 

    useEffect(() => {
        const fetchUser = async () => {
            try {
                // Get the token from localStorage or sessionStorage
                const token = localStorage.getItem('token'); // or sessionStorage.getItem('token')
                if (token) {
                    const response = await fetch('/api/user', {
                        method: 'GET',
                        headers: {
                            'Authorization': `Bearer ${token}`, // Add the token in Authorization header
                        },
                        credentials: 'include',
                    });

                    if (response.ok) {
                        const data = await response.json();
                        setUser(data); // Store user data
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
        const fetchRequests = async () => {
            try {
                const response = await fetch('/api/leave-requests');
                const data = await response.json();
                setRequests(data); // Assuming the response is an array of requests
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };

        fetchRequests();
    }, []);
    
    const handleAction = async (id, action) => {
        try {
            // Send the request to update the leave request in the database
            const response = await fetch('/api/updateLeaveRequest', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ request_id: id, action }),
            });
    
            if (response.ok) {
                const updatedRequest = await response.json();
                
                // Ensure updatedRequest contains the expected data
                if (!updatedRequest || !updatedRequest.status) {
                    throw new Error('Invalid response from the server');
                }
    
                // Update the state with the updated request status
                setRequests(requests.map(req => req.id === id ? { ...req, status: updatedRequest.status } : req));
            } else {
                throw new Error('Failed to update leave request: Server error');
            }
        } catch (error) {
            console.error('Error updating leave request:', error);
            // You can add UI feedback here if needed, such as a message to the user
        }
    
        // Your original logic to update the status locally, independent of the API call
        setRequests(requests.map(req => req.id === id ? { ...req, status: action === 'approve' ? 'Approved' : 'Rejected' } : req));
    };       

    const handleLogout = async () => {
        try {
            await fetch('/api/logout', {
                method: 'POST',
                credentials: 'include',
            });

            // Clear token from localStorage or sessionStorage
            localStorage.removeItem('token');
            sessionStorage.removeItem('token');

            window.location.href = '/login';
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    return (
        <div className="dashboard-container">
            <aside className="sidebar">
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
            </aside>
            
            <main className="content">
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
                    <h2 className="section-title">Manage Leave Requests</h2>
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Employee ID</th>
                                <th>Leave Type</th>
                                <th>Start Date</th>
                                <th>End Date</th>
                                <th>Status</th>
                                <th>Reason</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {requests.map(req => (
                                <tr key={req.id}>
                                    <td>{req.employee_id}</td>
                                    <td>{req.leave_type}</td>
                                    <td>{req.start_date}</td>
                                    <td>{req.end_date}</td>
                                    <td className={`status ${req.status.toLowerCase()}`}>{req.status}</td>
                                    <td>{req.reason}</td>
                                    <td>
                                        {req.status === 'Pending' && (
                                            <>
                                                <button onClick={() => handleAction(req.id, 'approve')} className="btn-approve">Approve</button>
                                                <button onClick={() => handleAction(req.id, 'reject')} className="btn-reject">Reject</button>
                                            </>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>
            </main>
        </div>
    );
}