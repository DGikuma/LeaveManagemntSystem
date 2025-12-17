import pg from 'pg';
import nodemailer from 'nodemailer';

const { Pool } = pg;

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'leave_management',
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 5432,
});

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const { employee_id, fullname, department } = req.body;

  if (!employee_id || !fullname || !department) {
    return res.status(400).json({ success: false, message: 'Missing required fields' });
  }

  try {
    // Step 1: Get supervisor email for this department
    const supRows = await pool.query(
      "SELECT email FROM users WHERE department = $1 AND status = 'supervisor' LIMIT 1",
      [department]
    );

    if (supRows.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Supervisor not found for this department' });
    }

    const supervisorEmail = supRows.rows[0].email;

    // Step 2: Generate a 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Step 3: Store OTP in DB
    await pool.query(
      'INSERT INTO otps (employee_id, otp, is_used, is_universal, created_at) VALUES ($1, $2, false, false, NOW())',
      [employee_id, otp]
    );

    // Step 4: Send OTP to supervisor via email
   const transporter = nodemailer.createTransport({
         host: 'mail5016.site4now.net',
         port: 465,
         secure: true,
         auth: {
           user: "hr@birdviewinsurance.com",
           pass: "B!rdv!ew@2024",
         },
       });

    const mailOptions = {
      from: `"Birdview Leave System" <${process.env.SMTP_USER}>`,
      to: supervisorEmail,
      subject: 'New Leave Request - OTP for Approval',
      html: `
        <p>Dear Supervisor,</p>
        <p>Employee <strong>${fullname}</strong> (ID: ${employee_id}) has submitted a leave request.</p>
        <p>OTP for Approval: <strong>${otp}</strong></p>
        <p>This OTP is valid for one-time use only.</p>
        <p>Best regards,<br/>Birdview Leave Management System</p>
      `,
    };

    await transporter.sendMail(mailOptions);

    return res.status(200).json({ success: true, otp, message: 'OTP generated and sent to supervisor email' });

  } catch (error) {
    console.error('Error generating/sending OTP:', error);
    return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
}
