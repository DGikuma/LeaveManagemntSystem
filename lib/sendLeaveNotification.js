import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';
import db from './db.js';

dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: true, // Port 465 requires SSL
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  tls: {
    // Prevents certificate issues
    rejectUnauthorized: false,
  },
  logger:true,
  debug:true,
});
// 🔢 Generate a 6-digit OTP
function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function sendLeaveNotification({
  employeeId,
  fullname,
  department,
  leaveState,
  leaveType,
  startDate,
  endDate,
  groupedLeaves = [],
  preplanNote = ''
}) {
  const conn = await db.getConnection();

  try {
    const [dbNameResult] = await conn.query('SELECT DATABASE() AS db');
    console.log('📌 Connected to DB:', dbNameResult[0].db);

    // 🔍 Get employee's email and supervisor
    const [userRows] = await conn.query(
      'SELECT eimail, supervisor FROM users WHERE username = ? LIMIT 1',
      [employeeId]
    );

    if (userRows.length === 0) throw new Error('Employee not found');

    const employeeEmail = userRows[0].eimail;
    const supervisorName = userRows[0].supervisor?.trim();

    if (!supervisorName) throw new Error('Supervisor name not found');

    const [supervisorRows] = await conn.query(
      'SELECT eimail FROM users WHERE fullname = ? LIMIT 1',
      [supervisorName]
    );

    if (supervisorRows.length === 0 || !supervisorRows[0].eimail) {
      throw new Error('Supervisor email not found');
    }

    const supervisorEmail = supervisorRows[0].eimail;

    // 🔐 Generate identifiers
    const otp = generateOTP();
    const requestId = uuidv4();
    const actionToken = uuidv4();
    const createdAt = new Date();

    // 💾 Store OTP + token
    await conn.query(
      'INSERT INTO otps (otp, supervisor, is_used, created_at, used_at, request_id, token) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [otp, supervisorName, false, createdAt, null, requestId, actionToken]
    );

    // 🌐 Use baseUrl for environment flexibility
    const baseUrl = process.env.BASE_URL || "http://localhost:3000";

    const approveUrl = `${baseUrl}/supervisor-login/supervisor-action?request_id=${requestId}&action=approve&token=${actionToken}`;
    const rejectUrl = `${baseUrl}/supervisor-login/supervisor-action?request_id=${requestId}&action=reject&token=${actionToken}`;

    const leaveDetails =
      leaveState === 'apply'
        ? `<li><strong>Dates:</strong> ${startDate} to ${endDate}</li>`
        : `
        <li><strong>Preplan Note:</strong> ${preplanNote || 'None'}</li>
        <li><strong>Breakdown:</strong>
          <ul>
            ${groupedLeaves.map(g => `
              <li>${g.month}: ${g.start_date} to ${g.end_date} (${g.dates.filter(dateStr => {
                const day = new Date(dateStr).getDay();
                return day !== 0 && day !== 6;
              }).length} weekdays)</li>
            `).join('')}
          </ul>
        </li>`;

    // 📧 Supervisor email body
    const supervisorHtml = `
    <p>Dear ${supervisorName},</p>
    <p>${fullname} has submitted a ${leaveState === 'apply' ? 'leave application' : 'pre-planned leave'}:</p>
    <ul>${leaveDetails}</ul>

    <p><strong>One-Time Password (OTP):</strong> <code style="font-size: 16px; letter-spacing: 2px;">${otp}</code></p>

    <p>Please take action directly:</p>
    <a href="${approveUrl}" style="background-color: #28a745; color: white; padding: 10px 16px; text-decoration: none; border-radius: 5px; margin-right: 10px;">
      ✅ Approve Leave
    </a>
    <a href="${rejectUrl}" style="background-color: #dc3545; color: white; padding: 10px 16px; text-decoration: none; border-radius: 5px;">
      ❌ Reject Leave
    </a>

    <p>Or login to your supervisor dashboard:</p>
    <a href="${baseUrl}/supervisor-login" style="color: #007bff; text-decoration: underline;">
      🔐 Supervisor Login
    </a>

    <p><em>This OTP and the links will expire in 10 minutes.</em></p>
  `;

    await transporter.sendMail({
      from: `"Leave Management System" <${process.env.SMTP_USER}>`,
      to: supervisorEmail,
      subject: `Leave Request from ${fullname}`,
      html: supervisorHtml,
    });

    // 📧 Employee confirmation email
    const employeeHtml = `
      <p>Dear ${fullname},</p>
      <p>Your ${leaveState === 'apply' ? 'leave application' : 'pre-planned leave'} has been submitted successfully. Here are the details:</p>
      <ul>
        <li><strong>Employee ID:</strong> ${employeeId}</li>
        <li><strong>Department:</strong> ${department}</li>
        <li><strong>Type:</strong> ${leaveType || 'Annual Leave'}</li>
        ${leaveDetails}
      </ul>
      <p>Your supervisor (${supervisorName}) has been notified.</p>
    `;

    await transporter.sendMail({
      from: `"Leave Management System" <${process.env.SMTP_USER}>`,
      to: employeeEmail,
      subject: `Your Leave Request Has Been Sent`,
      html: employeeHtml,
    });

    console.log(`✅ Emails sent to supervisor (${supervisorEmail}) and employee (${employeeEmail})`);

  } catch (err) {
    console.error('❌ sendLeaveNotification Error:', err.message);
    throw err;
  } finally {
    conn.release();
  }
}
