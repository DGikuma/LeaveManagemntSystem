import db from '../../lib/db';
import handler from './updateLeaveRequest'; // reuse logic

export default async function autoHandler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { request_id, action, token, reason } = req.body;

  if (!request_id || !action || !token) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // Validate token
  const [rows] = await db.execute(
    'SELECT * FROM leave_action_tokens WHERE request_id = ? AND token = ? AND expires_at > NOW()',
    [request_id, token]
  );

  if (rows.length === 0) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }

  // Delete token to prevent reuse
  await db.execute('DELETE FROM leave_action_tokens WHERE token = ?', [token]);

  // Delegate to your existing POST handler logic
  req.body.reason = reason || '';
  return handler(req, res); // forwards to your main approval/rejection logic
}
