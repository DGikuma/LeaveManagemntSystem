import { verify } from 'jsonwebtoken';
import db from '../../lib/db';
import bcrypt from 'bcryptjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { oldPassword, newPassword } = req.body;
  if (!oldPassword || !newPassword) {
    return res.status(400).json({ message: 'Old and new passwords are required' });
  }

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

  const username = decoded.employee_id;
  if (!username) {
    return res.status(401).json({ message: 'Invalid token payload: missing employee_id' });
  }

  try {
    // ✅ Fetch user safely
    const rows = await db.query('SELECT password, must_change_password FROM users WHERE username = $1', [username]);
    const user = rows[0];

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // ✅ If the user is required to change password, skip old password check
    if (user.must_change_password) {
      // Only allow first-time change
      const newHashedPassword = await bcrypt.hash(newPassword, 10);
      await db.query(
        'UPDATE users SET password = $1, must_change_password = false WHERE username = $2',
        [newHashedPassword, username]
      );

      return res.status(200).json({ message: 'Password changed successfully. You can now log in.' });
    }

    // ✅ Normal password change flow
    const match = await bcrypt.compare(oldPassword, user.password);
    if (!match) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    const newHashedPassword = await bcrypt.hash(newPassword, 10);
    await db.query(
      'UPDATE users SET password = $1, must_change_password = false WHERE username = $2',
      [newHashedPassword, username]
    );

    return res.status(200).json({ message: 'Password changed successfully' });

  } catch (error) {
    console.error('Change password error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}
