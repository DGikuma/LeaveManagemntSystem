import mysql from 'mysql2/promise';

const db = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'leave_management',
});

export default async function handler(req, res) {
  const { username } = req.query;

  if (!username) {
    return res.status(400).json({ error: 'Username is required' });
  }

  try {
    // Query leave request table for approved, rejected, and pending leaves for the user
    const [approvedLeaves] = await db.execute(
      `SELECT COUNT(*) AS count FROM leave_request WHERE username = ? AND status = 'approved'`,
      [username]
    );
    const [rejectedLeaves] = await db.execute(
      `SELECT COUNT(*) AS count FROM leave_request WHERE username = ? AND status = 'rejected'`,
      [username]
    );
    const [pendingLeaves] = await db.execute(
      `SELECT COUNT(*) AS count FROM leave_request WHERE username = ? AND status = 'pending'`,
      [username]
    );

    // Send back the results
    return res.json({
      approvedLeaves: approvedLeaves[0].count,
      rejectedLeaves: rejectedLeaves[0].count,
      pendingLeaves: pendingLeaves[0].count,
    });
  } catch (error) {
    console.error('Database error:', error);
    return res.status(500).json({ error: 'Database error' });
  }
}
