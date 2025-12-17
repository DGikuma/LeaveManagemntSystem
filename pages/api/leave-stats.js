import db from '../../lib/db';

export default async function handler(req, res) {
  const { username } = req.query;

  if (!username) {
    return res.status(400).json({ error: 'Username is required' });
  }

  try {
    // Query leave request table for approved, rejected, and pending leaves for the user
    const approvedLeaves = await db.query(
      `SELECT COUNT(*) AS count FROM leave_requests WHERE employee_id = $1 AND status = 'Approved'`,
      [username]
    );
    const rejectedLeaves = await db.query(
      `SELECT COUNT(*) AS count FROM leave_requests WHERE employee_id = $1 AND status = 'Rejected'`,
      [username]
    );
    const pendingLeaves = await db.query(
      `SELECT COUNT(*) AS count FROM leave_requests WHERE employee_id = $1 AND status = 'Pending'`,
      [username]
    );

    // Send back the results
    return res.json({
      approvedLeaves: parseInt(approvedLeaves[0].count),
      rejectedLeaves: parseInt(rejectedLeaves[0].count),
      pendingLeaves: parseInt(pendingLeaves[0].count),
    });
  } catch (error) {
    console.error('Database error:', error);
    return res.status(500).json({ error: 'Database error' });
  }
}
