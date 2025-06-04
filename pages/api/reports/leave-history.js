import db from '../../../lib/db';

export default async function handler(req, res) {
  const { userId } = req.query;

  const [rows] = await db.execute(`
    SELECT lr.leave_type, lr.start_date, lr.end_date, lr.status, s.name AS supervisor
    FROM leave_requests lr
    JOIN users s ON lr.supervisor_id = s.id
    WHERE lr.user_id = ?
    ORDER BY lr.start_date DESC
  `, [userId]);

  res.status(200).json(rows);
}
