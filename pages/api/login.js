import db from '../../lib/db';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Username and password are required' });
  }

  try {
    // Fetch user details from database
    const [rows] = await db.execute('SELECT * FROM users WHERE username = $1', [username]);

    if (rows.length === 0 || !rows[0]?.password) {
      console.log("❌ User not found in database");
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Check password validity
    const isValidPassword = await bcrypt.compare(password, rows[0].password);
    if (!isValidPassword) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const secretKey = process.env.JWT_SECRET;
    if (!secretKey) {
      console.error("❌ JWT_SECRET is missing in environment variables!");
      return res.status(500).json({ success: false, message: "Server error: Missing JWT secret key" });
    }

    const status = rows[0].status || 'user';
    const department = rows[0].department || null;

    // Fetch the join date for leave count calculation
    const [joinDateRow] = await db.execute(
      'SELECT join_date FROM users WHERE username = $1 LIMIT 1',
      [username]
    );

    if (joinDateRow.length === 0 || !joinDateRow[0]?.join_date) {
      return res.status(400).json({ success: false, message: 'Invalid join date' });
    }

    const joinDate = new Date(joinDateRow[0].join_date);
    if (isNaN(joinDate)) {
      return res.status(400).json({ success: false, message: 'Invalid join date format' });
    }

    const today = new Date();
    const todayString = today.toISOString().split('T')[0];
    const currentYear = today.getFullYear();

    // Calculate total leave earned since joining
    const yearDiff = today.getFullYear() - joinDate.getFullYear();
    const monthDiff = today.getMonth() - joinDate.getMonth();
    const totalMonths = yearDiff * 12 + monthDiff + 1;
    const totalLeave = parseFloat((totalMonths * 1.75).toFixed(2));

    // Fetch this year's record
    const [currentYearRow] = await db.execute(
      'SELECT * FROM year_leave_count WHERE username = $1 AND year = $2 LIMIT 1',
      [username, currentYear]
    );

    // Check if previous year exists (for carryover)
    const [previousYearRow] = await db.execute(
      'SELECT * FROM year_leave_count WHERE username = $1 AND year = $2 LIMIT 1',
      [username, currentYear - 1]
    );

    let carryover = 0;
    if (previousYearRow.length > 0) {
      const previousLeave = parseFloat(previousYearRow[0].leave_count || 0);
      carryover = parseFloat((previousLeave * 0.5).toFixed(2));
    }

    if (currentYearRow.length === 0) {
      // Insert new record for the year (on first login in the new year)
      await db.execute(
        'INSERT INTO year_leave_count (date, username, leave_count, last_updated, year) VALUES ($1, $2, $3, $4, $5)',
        [joinDate.toISOString().split('T')[0], username, totalLeave + carryover, todayString, currentYear]
      );
    } else {
      // Update logic based on last_updated
      const currentLeave = parseFloat(currentYearRow[0].leave_count || 0);
      const lastUpdated = new Date(currentYearRow[0].last_updated);
      const monthDiffSinceLastUpdate = (today.getFullYear() - lastUpdated.getFullYear()) * 12 + today.getMonth() - lastUpdated.getMonth();

      if (monthDiffSinceLastUpdate > 0 && currentLeave < totalLeave + carryover) {
        await db.execute(
          'UPDATE year_leave_count SET leave_count = $1, last_updated = $2 WHERE username = $3 AND year = $4',
          [totalLeave + carryover, todayString, username, currentYear]
        );
      }
    }

    // Generate JWT token with 15-minute expiration
   const mustChangePassword = rows[0].must_change_password === true;

// Include mustChangePassword in JWT if needed (optional)
  const token = jwt.sign(
    {
      userId: rows[0].id,
      status: status,
      department: rows[0].department,
      employee_id: rows[0].username,
    },
    secretKey,
    { expiresIn: '15m' }
  );

    const decodedToken = jwt.decode(token);
    const expirationTime = decodedToken.exp * 1000;

    // Send token, status, and expiration time in response
    return res.status(200).json({
    success: true,
    token,
    status,
    expirationTime,
    mustChangePassword,
  });

  } catch (error) {
    console.error('❌ Database error:', error);
    return res.status(500).json({ error: 'Internal server error', message: error.message });
  }
}