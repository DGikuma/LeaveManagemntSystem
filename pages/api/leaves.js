import db from '../../lib/db'; 

export default async function handler(req, res) {
  const { username } = req.query;

  if (!username) {
    return res.status(400).json({ error: 'Username is required.' });
  }

  try {
    if (!db) {
      return res.status(500).json({ error: 'Database connection not initialized.' });
    }

    const [testResult] = await db.execute('SELECT 1');
    console.log('Database connection successful:', testResult);

    const [rows] = await db.execute(
      'SELECT * FROM leave_requests WHERE employee_id = ?',
      [username]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'No leave data found for this employee.' });
    }

    console.log('Leave data fetched:', rows);  // Log fetched leave data
    res.status(200).json(rows); // Return the leave data
  } catch (error) {
    console.error('Error fetching leave data:', error); // Log the detailed error
    res.status(500).json({ error: 'Failed to fetch leave data. Please check the server logs for more details.' });
  }
}
