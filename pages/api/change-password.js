import { verify } from 'jsonwebtoken';
import db from '../../lib/db';
import bcrypt from 'bcryptjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { oldPassword, newPassword } = req.body;
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  let decoded;
  try {
    decoded = verify(token, process.env.JWT_SECRET);
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Invalid token' });
    } else if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired' });
    } else {
      console.error('Change password error:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  }

  const username = decoded.employee_id; // ✅ Use employee_id from token payload

  if (!username) {
    return res.status(401).json({ message: 'Invalid token payload: missing employee_id' });
  }

  try {
    const [rows] = await db.execute('SELECT password FROM users WHERE username = $1', [username]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const hashedPassword = rows[0].password;
    const match = await bcrypt.compare(oldPassword, hashedPassword);

    if (!match) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    const newHashedPassword = await bcrypt.hash(newPassword, 10);
    await db.execute('UPDATE users SET password = $1, must_change_password = false WHERE username = $2', [newHashedPassword, username]);

    return res.status(200).json({ message: 'Password changed successfully' });

  } catch (error) {
    console.error('Change password error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}
