import jwt from 'jsonwebtoken';
import { query } from '../../lib/db';

const JWT_SECRET = process.env.JWT_SECRET;
const OTP_EXPIRY_MINUTES = 10;
const UNIVERSAL_OTP = 'BIRDVIEW-UNIVERSAL';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  const { otp } = req.body;

  if (!otp) {
    return res.status(400).json({ success: false, message: 'OTP is required' });
  }

  try {
    if (otp === UNIVERSAL_OTP) {
      const results = await query(
        'SELECT * FROM otps WHERE otp = ? AND is_universal = 1 LIMIT 1',
        [UNIVERSAL_OTP]
      );
      if (!results || results.length === 0) {
        return res.status(401).json({ success: false, message: 'Invalid universal OTP' });
      }

      const record = results[0];
      const supervisorName = record.supervisor || null;

     const token = jwt.sign(
    {
      id: record.id,
      supervisor: record.supervisor, // ✅ actual supervisor name from OTP table
    },
    JWT_SECRET,
    { expiresIn: '10min' }
  );
      await query(`UPDATE otps SET is_used = 1, used_at = NOW() WHERE id = ?`, [record.id]);

      return res.status(200).json({
        success: true,
        token,
        message: 'Login successful with universal OTP',
        status: 'supervisor',
        supervisor: supervisorName, // (optional) return it in the response
      });
    }

    const results = await query(
      `SELECT * FROM otps WHERE otp = ? AND is_used = 0 ORDER BY created_at DESC LIMIT 1`,
      [otp]
    );

    if (!results || results.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid or already used OTP' });
    }

    const record = results[0];
    const createdAt = new Date(record.created_at).getTime();
    const now = Date.now();
    const ageInMinutes = (now - createdAt) / (1000 * 60);

    if (ageInMinutes > OTP_EXPIRY_MINUTES) {
      return res.status(410).json({ success: false, message: 'OTP expired' });
    }

    await query(`UPDATE otps SET is_used = 1, used_at = NOW() WHERE id = ?`, [record.id]);

    const supervisorName = record.supervisor || null;

    const token = jwt.sign(
      {
        id: record.id,
        role: 'supervisor',
        supervisor: supervisorName, // ✅ Include supervisor name
      },
      JWT_SECRET,
      { expiresIn: '10min' }
    );

    return res.status(200).json({
      success: true,
      token,
      message: 'Login successful',
      status: 'supervisor',
      supervisor: supervisorName, // (optional) return it in the response
    });
  } catch (error) {
    console.error('OTP login error:', error);
    return res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
}
