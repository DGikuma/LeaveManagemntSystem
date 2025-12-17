import db from '../../lib/db';
import bcrypt from 'bcryptjs';
import nodemailer from 'nodemailer';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const {
    fullname,
    username,
    password,
    status,
    eimail,
    department,
    join_date: rawJoinDate,
  } = req.body;

  const join_date = rawJoinDate ? new Date(rawJoinDate) : new Date();

  if (!username || !password || !fullname || !eimail) {
    return res.status(400).json({
      error: 'Username, password, fullname, and eimail are required',
    });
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
  const userDepartment = validDepartments.includes(department)
    ? department
    : 'none';

  try {
    const [existingUser] = await db.execute(
      'SELECT * FROM users WHERE username = $1',
      [username]
    );
    if (existingUser.length > 0) {
      return res.status(400).json({ error: 'Username already taken' });
    }

    const [existingEmail] = await db.execute(
      'SELECT * FROM users WHERE eimail = $1',
      [eimail]
    );
    if (existingEmail.length > 0) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const formattedDate = join_date.toISOString().split('T')[0];

    await db.execute(
      `INSERT INTO users (fullname, username, password, status, eimail, join_date, department)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [fullname, username, hashedPassword, userStatus, eimail, formattedDate, userDepartment]
    );

    // SMTP setup with hardcoded credentials
    const transporter = nodemailer.createTransport({
      host: 'mail5016.site4now.net',
      port: 587, // use 587 for TLS or 465 for SSL
      secure: false, // true for 465, false for 587
      auth: {
        user: 'hr@birdviewinsurance.com',
        pass: 'B!rdv!ew@2024',
      },
      tls: {
        rejectUnauthorized: false,
      },
    });

    // Optional: Check SMTP connection
    transporter.verify((err, success) => {
      if (err) {
        console.error('SMTP verification failed:', err);
      } else {
        console.log('SMTP server is ready:', success);
      }
    });

    const mailOptions = {
      from: '"HR Team" <hr@birdviewinsurance.com>',
      to: eimail,
      subject: 'Welcome to the Birdsure Leave Management Portal',
      html: `
        <p>Dear ${fullname},</p>
        <p>Welcome to the team!</p>
        <p>Your account has been created. Here are your login details:</p>
        <ul>
          <li><strong>Username:</strong> ${username}</li>
          <li><strong>Password:</strong> ${password}</li>
        </ul>
        <p>Please log in and change your password immediately.</p>
        <p><a href="http://server:3002/login">Leave Management Portal Login </a></p>
        <p>Best regards,<br/>HR Team</p>
      `,
    };

    await transporter.sendMail(mailOptions);

    return res.status(201).json({
      success: true,
      message: 'User registered successfully and email sent.',
      status: userStatus,
    });
  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
