import db from '../../../lib/db';

export default async function handler(req, res) {
  const [rows] = await db.execute(`
    SELECT u.id, u.name, y.leave_balance,
           SUM(DATEDIFF(lr.end_date, lr.start_date) + 1) AS used
    FROM users u
    LEFT JOIN leave_requests lr ON u.id = lr.user_id AND lr.status = 'approved'
    LEFT JOIN year_leave_count y ON u.id = y.user_id AND y.year = YEAR(CURDATE())
    GROUP BY u.id
  `);
  res.status(200).json(rows);
}
