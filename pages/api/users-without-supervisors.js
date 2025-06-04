import pool from '../../lib/db';

export default async function handler(req, res) {
  try {
    // Get all users
    if (req.method !== 'GET') {
      return res.status(405).json({ error: 'Method not allowed' });
    }
    console.log('API /users-without-supervisors called with method:', req.method);
    console.log('Request body:', req.body);
    const [users] = await pool.query("SELECT * FROM users");

    // Get all supervisors
    const [supervisors] = await pool.query("SELECT fullname FROM users WHERE status = 'supervisor'");

    res.status(200).json({ users, supervisors });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch users or supervisors' });
  }
}
