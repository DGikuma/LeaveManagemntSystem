const express = require('express');
const mysql = require('mysql2');
const jwt = require('jsonwebtoken');  // Assuming you're using JWT for authentication
const app = express();
const port = 3000;

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',  
  password: '',  
  database: 'leave_management'  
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

app.get('/api/leave-requests', authenticateToken, (req, res) => {
  const { employee_id } = req.user; 
  
  const query = `
    SELECT lr.leave_type, lr.start_date, lr.end_date, lr.status, lr.reason
    FROM users u
    INNER JOIN leave_requests lr ON u.employee_id = lr.employee_id
    WHERE u.employee_id = ? AND u.status = 'active';
  `;

  db.execute(query, [employee_id], (err, results) => {
    if (err) {
      console.error('Error executing query:', err);
      return res.status(500).json({ error: 'Database query failed' });
    }
    return res.json(results);
  });
});

// Start the server
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
