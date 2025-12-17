const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const pg = require('pg');

const { Pool } = pg;

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'leave_management',
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 5432,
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
   
    const leaveRequests = await pool.query(
      `SELECT lr.leave_type, lr.start_date, lr.end_date, lr.status, lr.reason
       FROM leave_requests lr
       INNER JOIN users u ON u.username = lr.employee_id
       WHERE u.username = $1 AND u.status = 'user';`, 
      [userId]
    );

    if (leaveRequests.rows.length === 0) {
      return res.status(404).json({ message: 'No leave requests found for this user.' }); 
    }

    res.json(leaveRequests.rows);
  } catch (err) {
    console.error('Error fetching leave requests:', err);
    res.status(500).json({ message: 'Server error. Could not fetch leave requests.' }); 
  }
});

module.exports = router;
