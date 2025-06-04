import db from '../../../lib/db';

export default async function handler(req, res) {
  const [rows] = await db.execute(`
    SELECT u.name, y.leave_balance, y.year
    FROM users u
    JOIN year_leave_count y ON u.id = y.user_id
    WHERE y.year = YEAR(CURDATE()) AND y.leave_balance > 0
  `);
  res.status(200).json(rows);
}
