import db from '../../../lib/db';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { startDate, endDate } = req.query;

  if (!startDate || !endDate) {
    return res.status(400).json({ error: 'Both startDate and endDate are required' });
  }

  try {
    const [rows] = await db.execute(`
      SELECT 
        u.id, 
        u.fullname, 
        lr.leave_type,
        lr.department,
        lr.start_date,
        lr.end_date,
        lr.status,
        SUM(DATEDIFF(lr.end_date, lr.start_date) + 1) AS total_days
      FROM leave_requests lr
      JOIN users u ON lr.employee_id = u.id
      WHERE lr.status = 'approved'
        AND lr.start_date >= ? 
        AND lr.end_date <= ?
      GROUP BY u.id, lr.leave_type, lr.department, lr.start_date, lr.end_date
    `, [startDate, endDate]);

    console.log('Fetched leave summary:', rows);

    res.status(200).json(rows);
  } catch (error) {
    console.error('Error fetching leave summary:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
}
