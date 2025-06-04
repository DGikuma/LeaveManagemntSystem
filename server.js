const express = require('express');
const app = express();
const port = 5000;
const jwt = require('jsonwebtoken');

// Import routes
const leaveStatsRoute = require('./routes/leaveStats');
const leaveDataRoute = require('./routes/leaveData');  

// Middleware (for JWT authentication)
function authenticateToken(req, res, next) {
  const token = req.headers['authorization'];

  if (!token) return res.status(403).json({ error: 'Token is required' });

  jwt.verify(token, 'your-secret-key', (err, user) => {
    if (err) return res.status(403).json({ error: 'Token is not valid' });
    req.user = user;  // Attach user details to request
    next();
  });
}

app.use(express.json());

// Use the leave-stats and leave-data routes under /api
app.use('/api/leave-stats', authenticateToken, leaveStatsRoute);  
app.use('/api/leave-data', authenticateToken, leaveDataRoute);    

// Start the server
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
