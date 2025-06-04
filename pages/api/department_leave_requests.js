import db from '../../lib/db';
import jwt from 'jsonwebtoken';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  try {
    const { authorization } = req.headers;

    if (!authorization || !authorization.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Invalid or missing token format' });
    }

    const token = authorization.split(' ')[1];

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ message: 'JWT secret not configured' });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    const supervisorFullname = decoded.supervisor; // ✅ From token
    if (!supervisorFullname) {
      return res.status(400).json({ message: 'Supervisor not found in token' });
    }

    // 🔍 Fetch employees under this supervisor
    const [employees] = await db.execute(
      'SELECT username FROM users WHERE supervisor = ?',
      [supervisorFullname]
    );

    if (employees.length === 0) {
      return res.status(200).json({ requests: [] }); // No employees
    }

    const employeeUsernames = employees.map(emp => emp.username);

    // 📋 Fetch leave requests for these employees
    const placeholders = employeeUsernames.map(() => '?').join(',');
    const [leaveRequests] = await db.execute(
      `SELECT * FROM leave_requests WHERE employee_id IN (${placeholders})`,
      employeeUsernames
    );

    return res.status(200).json({ requests: leaveRequests });

  } catch (error) {
    console.error('❌ Error fetching leave requests:', error.message);
    return res.status(500).json({ message: 'Server Error' });
  }
}
