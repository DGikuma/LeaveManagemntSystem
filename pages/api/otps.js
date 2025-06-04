import db from '../../lib/db';
import jwt from 'jsonwebtoken';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  try {
    const { authorization } = req.headers;

    if (!authorization || !authorization.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Missing or invalid token format' });
    }

    const token = authorization.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const { otp } = req.body;

    if (!otp) {
      return res.status(400).json({ message: 'OTP is required' });
    }

    // Fetch OTP entry and supervisor fullname
    const [rows] = await db.execute(
      `SELECT otp, supervisor 
       FROM otps 
       WHERE otp = ? 
       ORDER BY created_at DESC 
       LIMIT 1`,
      [otp]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'OTP not found or invalid' });
    }

    const match = rows[0];

    res.status(200).json({
      success: true,
      otp: match.otp,
      supervisorFullname: match.supervisor // already the full name
    });
  } catch (error) {
    console.error('❌ Error verifying OTP:', error);
    res.status(500).json({ message: 'Server Error' });
  }
}
