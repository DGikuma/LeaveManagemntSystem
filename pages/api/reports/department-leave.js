import db from '../../../lib/db';

export default async function handler(req, res) {
  try {
    const [rows] = await db.execute(`
      SELECT department,
             COUNT(DISTINCT employee_id) AS employees_on_leave,
             SUM(DATEDIFF(end_date, start_date) + 1) AS total_leave_days
      FROM leave_requests
      WHERE status = 'approved'
      GROUP BY department
    `);

    console.log('Department Report Data:', rows);
    res.status(200).json(rows);
  } catch (error) {
    console.error('Error fetching department-wise report:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
