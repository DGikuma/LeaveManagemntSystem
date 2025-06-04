import db from '../../lib/db';

export default async function handler(req, res) {
  const { username } = req.query;

  if (!username) {
    return res.status(400).json({ error: 'Username is required' });
  }

  try {
    console.log("Received request for username:", username);

    // 1. Get user join date
    const [userRows] = await db.execute(
      'SELECT join_date FROM users WHERE username = ? LIMIT 1',
      [username]
    );

    if (userRows.length === 0) {
      console.log("User not found:", username);
      return res.status(404).json({ error: 'User not found' });
    }

    const joinDate = new Date(userRows[0].join_date);
    console.log("User join date:", joinDate);

    const today = new Date();
    const currentYear = today.getFullYear();
    const dayDiff = Math.floor((today - joinDate) / (1000 * 60 * 60 * 24));
    console.log("Days since join date:", dayDiff);

    const totalEntitledLeave = parseFloat((dayDiff * 0.06).toFixed(2));
    console.log("Total entitled leave:", totalEntitledLeave);

    const [leaveCountRows] = await db.execute(
      'SELECT leave_count FROM year_leave_count WHERE username = ? AND year = ?',
      [username, currentYear]
    );

    if (leaveCountRows.length === 0) {
      console.log("No existing leave count found. Inserting...");
      await db.execute(
        'INSERT INTO year_leave_count (username, leave_count, last_updated, year) VALUES (?, ?, ?, ?)',
        [username, totalEntitledLeave, today, currentYear]
      );
    } else {
      const existingLeave = parseFloat(leaveCountRows[0].leave_count);
      console.log("Existing leave count:", existingLeave);
      if (existingLeave < totalEntitledLeave) {
        console.log("Updating leave count...");
        await db.execute(
          'UPDATE year_leave_count SET leave_count = ?, last_updated = ? WHERE username = ? AND year = ?',
          [totalEntitledLeave, today, username, currentYear]
        );
      }
    }

    // 3. Get total taken leave from approved requests
    const [leaveTakenRows] = await db.execute(
      `SELECT SUM(DATEDIFF(end_date, start_date) + 1) as totalTaken 
       FROM leave_requests 
       WHERE employee_id = ? AND status = 'approved'`,
      [username]
    );

    const totalLeaveTaken = leaveTakenRows[0].totalTaken || 0;
    console.log("Total leave taken:", totalLeaveTaken);

    const availableLeave = parseFloat((totalEntitledLeave - totalLeaveTaken).toFixed(2));

    return res.status(200).json({
      id: username,
      leave_count: availableLeave
    });
  } catch (error) {
    console.error('Database error:', error);
    return res.status(500).json({ error: 'Database error' });
  }
}
  