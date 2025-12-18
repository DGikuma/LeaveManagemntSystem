import db from '../../lib/db';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Username and password are required' });
  }

  try {
    const rows = await db.query('SELECT * FROM users WHERE username = $1', [username]);
    if (!rows.length) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const user = rows[0];

    const secretKey = process.env.JWT_SECRET;
    if (!secretKey) {
      return res.status(500).json({ success: false, message: 'Server error: missing JWT secret' });
    }

    // 🔹 First-login enforcement
    if (user.must_change_password) {
      const token = jwt.sign(
        {
          userId: user.id,
          status: user.status,
          department: user.department,
          employee_id: user.username,
          mustChangePassword: true,
        },
        secretKey,
        { expiresIn: '15m' }
      );

      return res.status(200).json({
        success: true,
        token,
        mustChangePassword: true,
        message: 'Password change required on first login',
      });
    }

    // 🔹 Normal login
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      {
        userId: user.id,
        status: user.status,
        department: user.department,
        employee_id: user.username,
      },
      secretKey,
      { expiresIn: '15m' }
    );

    return res.status(200).json({
      success: true,
      token,
      status: user.status,
      mustChangePassword: false,
      message: 'Login successful',
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
}
