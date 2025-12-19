import db from '../../lib/db';

export default async function handler(req, res) {
  const { username } = req.query;

  if (!username) return res.status(400).json({ error: 'Username is required' });

  try {
    console.log("Received request for username:", username);

    // Get user join date
    const [userRows] = await db.execute(
      'SELECT join_date FROM users WHERE username = $1 LIMIT 1',
      [username]
    );

    if (!userRows.length) return res.status(404).json({ error: 'User not found' });

    const joinDate = new Date(userRows[0].join_date);
    const today = new Date();
    const currentYear = today.getFullYear();
    const dayDiff = Math.floor((today.getTime() - joinDate.getTime()) / (1000 * 60 * 60 * 24));

    const totalEntitledLeave = parseFloat((dayDiff * 0.06).toFixed(2));

    // Check existing leave count
    const [leaveCountRows] = await db.execute(
      'SELECT leave_count FROM year_leave_count WHERE username = $1 AND year = $2',
      [username, currentYear]
    );

    if (!leaveCountRows.length) {
      console.log("No existing leave count found. Inserting...");
      // Provide a value for `date` column (required NOT NULL)
      await db.execute(
        'INSERT INTO year_leave_count (date, username, leave_count, last_updated, year) VALUES ($1, $2, $3, $4, $5)',
        [today, username, totalEntitledLeave, today, currentYear]
      );
    } else {
      const existingLeave = parseFloat(leaveCountRows[0].leave_count);
      if (existingLeave < totalEntitledLeave) {
        console.log("Updating leave count...");
        await db.execute(
          'UPDATE year_leave_count SET leave_count = $1, last_updated = $2 WHERE username = $3 AND year = $4',
          [totalEntitledLeave, today, username, currentYear]
        );
      }
    }

    // Get total leave taken
    const [leaveTakenRows] = await db.execute(
      `SELECT SUM((end_date - start_date) + 1) as "totalTaken"
       FROM leave_requests
       WHERE employee_id = $1 AND status = 'Approved'`,
      [username]
    );

    const totalLeaveTaken = parseFloat(leaveTakenRows[0]?.totalTaken || 0);
    const availableLeave = parseFloat((totalEntitledLeave - totalLeaveTaken).toFixed(2));

    return res.status(200).json({ id: username, leave_count: availableLeave });
  } catch (error) {
    console.error('Database error:', error);
    return res.status(500).json({ error: 'Database error', details: error.message });
  }
}
