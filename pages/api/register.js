import db from '../../lib/db';
import bcrypt from 'bcryptjs';
import nodemailer from 'nodemailer';

// Helper: generate a temporary password
function generateTempPassword(length = 10) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()';
  let pwd = '';
  for (let i = 0; i < length; i++) {
    pwd += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pwd;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const {
      fullname,
      username,
      eimail,
      status,
      department,
      join_date: rawJoinDate,
    } = req.body;

    if (!fullname || !username || !eimail) {
      return res.status(400).json({ error: 'fullname, username, and eimail are required' });
    }

    const joinDate = rawJoinDate ? new Date(rawJoinDate) : new Date();
    const formattedJoinDate = joinDate.toISOString().split('T')[0];
    const currentYear = joinDate.getFullYear();

    // Check username/email uniqueness
    const existingUser = await db.query('SELECT * FROM users WHERE username=$1', [username]);
    if (existingUser.length > 0) return res.status(400).json({ error: 'Username already taken' });

    const existingEmail = await db.query('SELECT * FROM users WHERE eimail=$1', [eimail]);
    if (existingEmail.length > 0) return res.status(400).json({ error: 'Email already registered' });

    // Generate temporary password
    const tempPassword = generateTempPassword();
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    // Set defaults
    const validStatuses = ['admin', 'user'];
    const userStatus = validStatuses.includes(status) ? status : 'user';

    const validDepartments = [
      'none', 'management', 'claims', 'underwriting', 'ict', 'finance & administration', 'operations', 'hr',
      'marketing', 'business development', 'legal', 'sales', 'customer service', 'procurement',
      'product management', 'project management', 'data analysis'
    ];
    const userDepartment = validDepartments.includes(department) ? department : 'none';

    // Create the user with must_change_password = true
    await db.execute(
      `INSERT INTO users (fullname, username, password, status, eimail, join_date, department, must_change_password)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [fullname, username, hashedPassword, userStatus, eimail, formattedJoinDate, userDepartment, true]
    );

    // Pre-calculate leave (1.75 days per month since joining)
    const today = new Date();
    const yearDiff = today.getFullYear() - joinDate.getFullYear();
    const monthDiff = today.getMonth() - joinDate.getMonth();
    const totalMonths = yearDiff * 12 + monthDiff + 1;
    const totalLeave = parseFloat((totalMonths * 1.75).toFixed(2));

    await db.execute(
      `INSERT INTO year_leave_count (date, username, leave_count, last_updated, year)
       VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (username, year) DO NOTHING`,
      [formattedJoinDate, username, totalLeave, today.toISOString().split('T')[0], currentYear]
    );

    // Send welcome email
    const transporter = nodemailer.createTransport({
      host: 'mail5016.site4now.net',
      port: 587,
      secure: false,
      auth: {
        user: 'hr@birdviewinsurance.com',
        pass: 'B!rdv!ew@2024',
      },
      tls: { rejectUnauthorized: false },
    });

    const html = `
      <div style="font-family:Segoe UI, Arial, sans-serif; background:#f8fafc; padding:30px;">
        <div style="max-width:680px; margin:auto; background:#ffffff; border-radius:14px; box-shadow:0 20px 45px rgba(0,0,0,0.08); overflow:hidden;">
          
          <div style="background:#2563EB; padding:24px; color:white; text-align:center;">
            <h1 style="margin:0; font-weight:700; font-size:26px;">Welcome to Birdsure Leave Management!</h1>
          </div>

          <div style="padding:28px; color:#1f2937; line-height:1.6;">
            <p>Dear <strong>${fullname}</strong>,</p>

            <p>We are excited to have you on board. Your account has been successfully created in the Leave Management Portal.</p>

            <div style="margin:20px 0; padding:16px; border-left:5px solid #2563EB; background:#eff6ff; border-radius:6px;">
              <p style="margin:0;"><strong>Temporary Login Credentials:</strong></p>
              <ul style="margin:8px 0 0 0; padding-left:20px;">
                <li>Username: <strong>${username}</strong></li>
                <li>Password: <strong style="color:#DC2626;">${tempPassword}</strong></li>
              </ul>
            </div>

            <p style="color:#DC2626; font-weight:600;">Please log in immediately and change your password to secure your account.</p>

            <div style="text-align:center; margin-top:28px;">
              <a href="http://server:3002/login" 
                 style="display:inline-block; padding:12px 28px; background:#2563EB; color:#fff; text-decoration:none; font-weight:600; border-radius:6px; font-size:16px;">
                Login to Portal
              </a>
            </div>

            <p style="margin-top:28px;">Best regards,<br/><strong>HR Team</strong></p>
          </div>
        </div>
      </div>
    `;

    const mailOptions = {
      from: '"HR Team" <hr@birdviewinsurance.com>',
      to: eimail,
      subject: 'Welcome to Birdsure Leave Management Portal',
      html,
    };

    transporter.sendMail(mailOptions, (err, info) => {
      if (err) console.error('Failed to send welcome email:', err);
      else console.log('Welcome email sent:', info.response);
    });

    return res.status(201).json({
      success: true,
      message: 'User registered successfully. Temporary password sent via email.',
      username,
      mustChangePassword: true,
    });

  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ error: 'Internal server error', message: error.message });
  }
}
