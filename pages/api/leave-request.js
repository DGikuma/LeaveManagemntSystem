const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const mysql = require('mysql2/promise'); 

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '', 
  database: 'leave_management', 
});

const authenticateToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1]; 

  if (!token) {
    return res.status(401).json({ message: 'No token provided' }); 
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid token' }); 
    }
    req.user = user; 
    next();
  });
};

router.get('/leave-request', authenticateToken, async (req, res) => {
  const userId = req.user.employee_id; 

  try {
   
    const [leaveRequests] = await pool.execute(
      `SELECT lr.leave_type, lr.start_date, lr.end_date, lr.status, lr.reason
       FROM leave_requests lr
       INNER JOIN users u ON u.employee_id = lr.employee_id
       WHERE u.employee_id = ? AND u.status = 'active';`, 
      [userId]
    );

    if (leaveRequests.length === 0) {
      return res.status(404).json({ message: 'No leave requests found for this user.' }); 
    }

    res.json(leaveRequests);
  } catch (err) {
    console.error('Error fetching leave requests:', err);
    res.status(500).json({ message: 'Server error. Could not fetch leave requests.' }); 
  }
});

module.exports = router;
