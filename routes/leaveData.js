// routes/leaveData.js
const express = require('express');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    // Logic to fetch leave data from the database
    const data = await getLeaveDataFromDB();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch leave data' });
  }
});

module.exports = router;
