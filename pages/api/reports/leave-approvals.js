import db from '../../../lib/db';

export default async function handler(req, res) {
  const { startDate, endDate } = req.query;

  try {
    const [rows] = await db.execute(
      `
      SELECT lr.id, u.name AS employee_name, s.name AS supervisor_name, 
             lr.leave_type, lr.start_date, lr.end_date, lr.status
      FROM leave_requests lr
      JOIN users u ON lr.user_id = u.id
      JOIN users s ON lr.supervisor_id = s.id
      WHERE lr.start_date >= ? AND lr.end_date <= ?
      ORDER BY lr.start_date DESC
      `,
      [startDate, endDate]
    );

    res.status(200).json(rows);
  } catch (error) {
    console.error('Error fetching filtered leave approvals:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
}
