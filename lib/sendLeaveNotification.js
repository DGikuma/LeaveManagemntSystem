import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';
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
  tls: {
    rejectUnauthorized: false,
  },
  logger: true,
  debug: true,
});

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
  const client = await db.connect();

  try {
    const dbNameResult = await client.query('SELECT current_database() AS db');
    console.log('📌 Connected to DB:', dbNameResult.rows[0].db);

    // 🔍 Get employee's email and supervisor
    const userResult = await client.query(
      'SELECT eimail, supervisor FROM users WHERE username = $1 LIMIT 1',
      [employeeId]
    );

    if (userResult.rows.length === 0) {
      throw new Error('Employee not found');
    }

    const employeeEmail = userResult.rows[0].eimail;
    const supervisorName = userResult.rows[0].supervisor?.trim();

    if (!supervisorName) {
      throw new Error('Supervisor name not found');
    }

    const supervisorResult = await client.query(
      'SELECT eimail FROM users WHERE fullname = $1 LIMIT 1',
      [supervisorName]
    );

    if (
      supervisorResult.rows.length === 0 ||
      !supervisorResult.rows[0].eimail
    ) {
      throw new Error('Supervisor email not found');
    }

    const supervisorEmail = supervisorResult.rows[0].eimail;

    // 🔐 Generate identifiers
    const otp = generateOTP();
    const requestId = uuidv4();
    const actionToken = uuidv4();
    const createdAt = new Date();

    // 💾 Store OTP + token
    await client.query(
      `INSERT INTO otps 
      (otp, supervisor, is_used, created_at, used_at, request_id, token) 
      VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [otp, supervisorName, false, createdAt, null, requestId, actionToken]
    );

    const baseUrl = process.env.BASE_URL || 'http://192.168.135:3002';

    const approveUrl = `${baseUrl}/supervisor-login/supervisor-action?request_id=${requestId}&action=approve&token=${actionToken}`;
    const rejectUrl = `${baseUrl}/supervisor-login/supervisor-action?request_id=${requestId}&action=reject&token=${actionToken}`;

    const leaveDetails =
      leaveState === 'apply'
        ? `<li><strong>Dates:</strong> ${startDate} to ${endDate}</li>`
        : `
        <li><strong>Preplan Note:</strong> ${preplanNote || 'None'}</li>
        <li><strong>Breakdown:</strong>
          <ul>
            ${groupedLeaves
          .map(
            g => `
              <li>${g.month}: ${g.start_date} to ${g.end_date} (${g.dates.filter(dateStr => {
              const day = new Date(dateStr).getDay();
              return day !== 0 && day !== 6;
            }).length
              } weekdays)</li>
            `
          )
          .join('')}
          </ul>
        </li>`;

    // 📧 Supervisor email
    await transporter.sendMail({
      from: `"Leave Management System" <${process.env.SMTP_USER}>`,
      to: supervisorEmail,
      subject: `Leave Request from ${fullname}`,
      html: `
        <p>Dear ${supervisorName},</p>
        <p>${fullname} has submitted a ${leaveState === 'apply' ? 'leave application' : 'pre-planned leave'
        }:</p>
        <ul>${leaveDetails}</ul>
        <p><strong>One-Time Password (OTP):</strong> <code>${otp}</code></p>
        <a href="${approveUrl}">Approve</a> | <a href="${rejectUrl}">Reject</a>
      `,
    });

    // 📧 Employee email
    await transporter.sendMail({
      from: `"Leave Management System" <${process.env.SMTP_USER}>`,
      to: employeeEmail,
      subject: 'Your Leave Request Has Been Sent',
      html: `
        <p>Dear ${fullname},</p>
        <p>Your leave request has been submitted successfully.</p>
        <ul>${leaveDetails}</ul>
        <p>Your supervisor (${supervisorName}) has been notified.</p>
      `,
    });

    console.log(
      `✅ Emails sent to supervisor (${supervisorEmail}) and employee (${employeeEmail})`
    );

  } catch (err) {
    console.error('❌ sendLeaveNotification Error:', err.message);
    throw err;
  } finally {
    client.release();
  }
}
