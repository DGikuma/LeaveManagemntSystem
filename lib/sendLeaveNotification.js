import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import db from './db.js';

dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: true, 
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

/**
 * Generate a 6-digit numeric OTP
 */
function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Send leave notification email to supervisor
 * Automatically resolves supervisor email from employee_id
 */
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
    const [userRows] = await conn.query(
      'SELECT eimail, supervisor FROM users WHERE username = ? LIMIT 1',
      [employeeId]
    );

    if (userRows.length === 0) throw new Error('Employee not found');

    const employeeEmail = userRows[0].eimail;
    const supervisorName = userRows[0].supervisor?.trim();

    if (!supervisorName) throw new Error('Supervisor name not found for employee');

    const [supervisorRows] = await conn.query(
      'SELECT eimail FROM users WHERE fullname = ? LIMIT 1',
      [supervisorName]
    );

    if (supervisorRows.length === 0 || !supervisorRows[0].eimail) {
      throw new Error('Supervisor email not found');
    }

    const supervisorEmail = supervisorRows[0].eimail;

    // 🔐 Generate OTP and insert into `otps` table
    const otp = generateOTP();
    const createdAt = new Date();
    const expiryTime = new Date(createdAt.getTime() + 60 * 60 * 1000); // +1 hour

    await conn.query(
      'INSERT INTO otps (otp, supervisor, is_used, created_at, used_at) VALUES (?, ?, ?, ?, ?)',
      [otp, supervisorName, false, createdAt, null]
    );

    // ✅ Shared leave details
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

    // ✉️ Supervisor email with OTP
    const supervisorHtml = `
      <p>Dear ${supervisorName},</p>
      <p>${fullname} has submitted a ${leaveState === 'apply' ? 'leave application' : 'pre-planned leave'}:</p>
      <ul>
        <li><strong>Employee ID:</strong> ${employeeId}</li>
        <li><strong>Department:</strong> ${department}</li>
        <li><strong>Type:</strong> ${leaveType || 'Annual Leave'}</li>
        ${leaveDetails}
      </ul>
      <p><strong>Approval OTP:</strong> <code style="font-size: 1.3em;">${otp}</code></p>
      <p><em>This OTP will expire at ${expiryTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.</em></p>
      <p>Please use this OTP to approve or verify the leave request.</p>
    `;

    await transporter.sendMail({
      from: `"Leave Management System" <${process.env.SMTP_USER}>`,
      to: supervisorEmail,
      subject: `Leave Request from ${fullname}`,
      html: supervisorHtml,
    });

    // ✉️ Employee confirmation email without OTP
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

    console.log(`✅ Emails sent: supervisor (${supervisorEmail}) and employee (${employeeEmail})`);

  } catch (err) {
    console.error('❌ sendLeaveNotification Error:', err.message);
    throw err;
  } finally {
    conn.release();
  }
}

