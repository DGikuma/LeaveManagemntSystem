import db from '../../lib/db';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET;

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized: No token provided' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const otp = decoded.otp;

    if (!otp) {
      return res.status(400).json({ message: 'OTP missing in token' });
    }

    // Step 1: Get supervisor name from OTP table
    const [otpRows] = await db.execute(
      `SELECT supervisor FROM otps WHERE otp = ? ORDER BY created_at DESC LIMIT 1`,
      [otp]
    );

    if (!otpRows || otpRows.length === 0) {
      return res.status(404).json({ message: 'Supervisor not found for OTP' });
    }

    const supervisorName = otpRows[0].supervisor;

    // Step 2: Get all employees reporting to this supervisor
    const [employeeRows] = await db.execute(
      `SELECT username FROM users WHERE supervisor = ?`,
      [supervisorName]
    );

    if (!employeeRows || employeeRows.length === 0) {
      return res.status(200).json({ requests: [] }); // No employees under this supervisor
    }

    const employeeUsernames = employeeRows.map((emp) => emp.username);

    // Step 3: Fetch leave requests for those employees
    const placeholders = employeeUsernames.map(() => '?').join(','); // (?, ?, ?)
    const [leaveRequests] = await db.execute(
      `SELECT * FROM leave_requests WHERE employee_id IN (${placeholders}) ORDER BY created_at DESC`,
      employeeUsernames
    );

    res.status(200).json({ requests: leaveRequests });

  } catch (error) {
    console.error('❌ Error in leave request API:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
}
