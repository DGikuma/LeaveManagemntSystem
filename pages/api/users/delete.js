import db from '../../../lib/db';

export default async function handler(req, res) {
  console.log('API /users/delete called with method:', req.method);
  console.log('Request body:', req.body);
  if (req.method !== 'POST') return res.status(405).end();

  const { id, ids } = req.body;

  try {
    if (Array.isArray(ids) && ids.length > 0) {
      // Delete multiple users - PostgreSQL uses $1, $2, etc.
      const placeholders = ids.map((_, index) => `$${index + 1}`).join(',');
      await db.execute(`DELETE FROM users WHERE id IN (${placeholders})`, ids);
      return res.status(200).json({ success: true, deletedCount: ids.length });
    } else if (id) {
      // Delete a single user
      await db.execute('DELETE FROM users WHERE id = $1', [id]);
      return res.status(200).json({ success: true, deletedId: id });
    } else {
      return res.status(400).json({ error: 'Missing id or ids to delete' });
    }
  } catch (error) {
    console.error('Delete error:', error);
    return res.status(500).json({ error: 'Database error', details: error.message });
  }
}
