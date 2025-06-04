import db from '../../../lib/db';

export default async function handler(req, res) {
  const [rows] = await db.execute(`
    SELECT u.id, u.name, y.leave_balance
    FROM users u
    LEFT JOIN year_leave_count y ON u.id = y.user_id
    WHERE y.year = YEAR(CURDATE())
  `);
  res.status(200).json(rows);
}
