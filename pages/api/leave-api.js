const express = require('express');
const pg = require('pg');
const jwt = require('jsonwebtoken');  // Assuming you're using JWT for authentication
const app = express();
const port = 3000;

const { Pool } = pg;

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'leave_management',
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 5432,
});

app.use(express.json());

const authenticateToken = (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1]; 
    if (!token) return res.sendStatus(403);  

    jwt.verify(token, 'your_jwt_secret', (err, user) => {
        if (err) return res.sendStatus(403);  
        req.user = user;  
        next();
    });
};

app.get('/api/leave-requests', authenticateToken, async (req, res) => {
  const { employee_id } = req.user; 
  
  const query = `
    SELECT lr.leave_type, lr.start_date, lr.end_date, lr.status, lr.reason
    FROM users u
    INNER JOIN leave_requests lr ON u.username = lr.employee_id
    WHERE u.username = $1 AND u.status = 'user';
  `;

  try {
    const results = await pool.query(query, [employee_id]);
    return res.json(results.rows);
  } catch (err) {
    console.error('Error executing query:', err);
    return res.status(500).json({ error: 'Database query failed' });
  }
});

// Start the server
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
