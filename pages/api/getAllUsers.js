import pool from '../../lib/db';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const [rows] = await pool.query('SELECT fullname FROM users');
    res.status(200).json(rows);
  } catch (error) {
    console.error('Failed to fetch fullnames:', error);
    res.status(500).json({ error: 'Failed to fetch fullnames' });
  }
}
