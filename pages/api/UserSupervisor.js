import { query } from '../../lib/db';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET;

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, message: 'Unauthorized: No token provided' });
  }

  try {
    if (!JWT_SECRET) {
      return res.status(500).json({ success: false, message: 'JWT secret not configured' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);

    const otp = decoded.otp;
    if (!otp) {
      return res.status(400).json({ success: false, message: 'OTP missing in token' });
    }

    // Step 1: Find supervisor tied to this OTP
    const otpResult = await query(
      `
        SELECT supervisor 
        FROM otps 
        WHERE otp = ? 
        ORDER BY created_at DESC 
        LIMIT 1
      `,
      [otp]
    );

    if (!otpResult || otpResult.length === 0) {
      return res.status(404).json({ success: false, message: 'Supervisor not found for this OTP' });
    }

    const supervisorName = otpResult[0].supervisor;

    // Step 2: Fetch supervisor's user record from the users table
    const userResults = await query(
      `
        SELECT id, fullname, username, email, department, join_date 
        FROM users 
        WHERE fullname = ? 
        LIMIT 1
      `,
      [supervisorName]
    );

    if (!userResults || userResults.length === 0) {
      return res.status(404).json({ success: false, message: 'Supervisor user record not found' });
    }

    const supervisor = userResults[0];

    return res.status(200).json({ success: true, supervisor });

  } catch (error) {
    console.error('❌ Error in /api/user:', error.message);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}
