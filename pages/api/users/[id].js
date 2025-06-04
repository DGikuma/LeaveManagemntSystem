import db from '../../../lib/db'; // Adjust based on your actual path

export default async function handler(req, res) {
  const { id } = req.query;

  try {
    const connection = await db();

    switch (req.method) {
      case 'GET': {
        const [rows] = await connection.execute('SELECT * FROM users WHERE id = ?', [id]);
        if (rows.length === 0) return res.status(404).json({ error: 'User not found' });
        return res.status(200).json(rows[0]);
      }

      case 'PUT': {
        const { fullname, eimail, department } = req.body;

        if (!fullname || !eimail || !department)
          return res.status(400).json({ error: 'Missing fields' });

        await connection.execute(
          'UPDATE users SET fullname = ?, eimail = ?, department = ? WHERE id = ?',
          [fullname, eimail, department, id]
        );

        return res.status(200).json({ message: 'User updated successfully' });
      }

      case 'DELETE': {
        await connection.execute('DELETE FROM users WHERE id = ?', [id]);
        return res.status(200).json({ message: 'User deleted successfully' });
      }

      default:
        return res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('API error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
