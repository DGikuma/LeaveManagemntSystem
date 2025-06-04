import pool from '../../lib/db';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { userId, supervisor } = req.body;
  if (!userId || !supervisor) return res.status(400).json({ error: 'Missing fields' });

  try {
    await pool.query('UPDATE users SET supervisor = ? WHERE id = ?', [supervisor, userId]);
    res.status(200).json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database update failed' });
  }
}
