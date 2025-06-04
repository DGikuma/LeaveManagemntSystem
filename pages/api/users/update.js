import db from '../../../lib/db';

export default async function handler(req, res) {
  if (req.method !== 'PUT') {
    console.log('Invalid request method:', req.method);
    return res.status(405).end();
  }

  const { id, fullname, username, eimail, department, status } = req.body;

  console.log('Incoming data:', { id, fullname, username, eimail, department, status });

  if (!id || !fullname || !username || !eimail || !department || !status) {
    console.log('Missing required fields');
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const [result] = await db.execute(
      'UPDATE users SET fullname = ?, username = ?, eimail = ?, department = ?, status = ? WHERE id = ?',
      [fullname, username, eimail, department, status, id]
    );

    console.log('Update result:', result);

    res.status(200).json({ success: true });
  } catch (err) {
    console.error('Database error:', err);
    res.status(500).json({ error: 'Database error' });
  }
}
