import db from '../../../lib/db'; // adjust path as needed

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end('Method Not Allowed');

  const { otp } = req.body;

  if (!otp) return res.status(400).json({ error: 'OTP is required' });

  const conn = await db.getConnection();

  try {
    const [rows] = await conn.query(
      'SELECT supervisor FROM otps WHERE otp = ? AND is_used = false AND created_at >= NOW() - INTERVAL 1 HOUR LIMIT 1',
      [otp]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Valid supervisor not found for this OTP' });
    }

    res.status(200).json({ supervisor: rows[0].supervisor });
  } catch (err) {
    console.error('❌ Error fetching supervisor by OTP:', err);
    res.status(500).json({ error: 'Internal server error' });
  } finally {
    conn.release();
  }
}
