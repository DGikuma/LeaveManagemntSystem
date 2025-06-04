// routes/leaveStats.js
const express = require('express');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    // Logic to fetch leave stats from the database
    const data = await getLeaveStatsFromDB();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch leave stats' });
  }
});

module.exports = router;
