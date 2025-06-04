import db from '../../lib/db';
import bcrypt from 'bcryptjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  // Destructure join_date from req.body and parse it to Date object
  const { fullname, username, password, status, eimail,  department, join_date: rawJoinDate } = req.body;
  const join_date = rawJoinDate ? new Date(rawJoinDate) : new Date();

  if (!username || !password || !fullname || !eimail) {
    return res.status(400).json({ error: 'Username, password, fullname, and eimail are required' });
  }

  const validStatuses = ['admin', 'user'];
  const userStatus = validStatuses.includes(status) ? status : 'user';

  const validDepartments = [
    'none',
    'management',
    'claims',
    'underwriting',
    'ict',
    'finance & administration',
    'operations',
    'hr',
    'marketing',
    'business development',
    'legal',
    'sales',
    'customer service',
    'procurement',
    'product management',
    'project management',
    'data analysis',
  ];

  const userDepartment = validDepartments.includes(department) ? department : 'none';

  try {
    // Check if username or email already exists
    const [existingUser] = await db.execute('SELECT * FROM users WHERE username = ?', [username]);
    if (existingUser.length > 0) {
      return res.status(400).json({ error: 'Username already taken' });
    }

    const [existingEmail] = await db.execute('SELECT * FROM users WHERE eimail = ?', [eimail]);
    if (existingEmail.length > 0) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Format date as 'YYYY-MM-DD' string (for MySQL DATE column)
    const formattedDate = join_date.toISOString().split('T')[0];

    const query = `
      INSERT INTO users (fullname, username, password, status, eimail, join_date, department)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    // Use formattedDate here instead of join_date object
    const queryParams = [fullname, username, hashedPassword, userStatus, eimail, formattedDate, userDepartment];

    await db.execute(query, queryParams);

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      status: userStatus,
    });
  } catch (error) {
    console.error('Database error:', error);
    return res.status(500).json({ error: 'Database error' });
  }
}
