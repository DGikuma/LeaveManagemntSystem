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
  tls: { rejectUnauthorized: false },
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
  preplanNote = '',
}) {
  try {
    // 🔍 Employee lookup
    const userRows = await db.query(
      'SELECT eimail, supervisor FROM users WHERE username = $1 LIMIT 1',
      [employeeId]
    );

    if (!userRows.length) throw new Error('Employee not found');

    const employeeEmail = userRows[0].eimail;
    const supervisorName = userRows[0].supervisor?.trim();
    if (!supervisorName) throw new Error('Supervisor not defined');

    const supervisorRows = await db.query(
      'SELECT eimail FROM users WHERE fullname = $1 LIMIT 1',
      [supervisorName]
    );

    if (!supervisorRows.length) throw new Error('Supervisor email not found');

    const supervisorEmail = supervisorRows[0].eimail;

    // 🔐 OTP
    const otp = generateOTP();
    const requestId = uuidv4();

    await db.query(
      `INSERT INTO otps (otp, supervisor, is_used, created_at, request_id)
       VALUES ($1, $2, false, NOW(), $3)`,
      [otp, supervisorName, requestId]
    );

    const supervisorLoginUrl =
      `${process.env.BASE_URL || 'http://192.168.1.35:3002'}/supervisor-login`;

    const leaveDetails =
      leaveState === 'apply'
        ? `
          <li><strong>Leave Type:</strong> ${leaveType}</li>
          <li><strong>Duration:</strong> ${startDate} → ${endDate}</li>
          <li><strong>Department:</strong> ${department}</li>
        `
        : `
          <li><strong>Pre-Plan Note:</strong> ${preplanNote || '—'}</li>
          <li><strong>Leave Breakdown:</strong>
            <ul>
              ${groupedLeaves
          .map(
            g => `
                    <li>
                      <strong>${g.month}:</strong>
                      ${g.start_date} → ${g.end_date}
                    </li>`
          )
          .join('')}
            </ul>
          </li>
        `;

    /* ================= SUPERVISOR EMAIL ================= */
    await transporter.sendMail({
      from: `"Leave Management System" <${process.env.SMTP_USER}>`,
      to: supervisorEmail,
      subject: `Leave Request Submitted – ${fullname}`,
      html: `
        <div style="font-family:Segoe UI,Arial,sans-serif;background:#f8fafc;padding:30px">
          <div style="max-width:680px;margin:auto;background:#ffffff;border-radius:14px;box-shadow:0 20px 45px rgba(0,0,0,.08);overflow:hidden">
            
            <div style="background:#2563eb;padding:22px;color:white">
              <h2 style="margin:0;font-weight:600">Leave Approval Required</h2>
            </div>

            <div style="padding:28px;color:#1f2937">
              <p>Dear <strong>${supervisorName}</strong>,</p>

              <p>
                <strong>${fullname}</strong> has submitted a 
                <strong>${leaveState === 'apply' ? 'leave application' : 'pre-planned leave request'}</strong>.
              </p>

              <ul style="padding-left:18px;line-height:1.7">
                ${leaveDetails}
              </ul>

              <div style="margin:24px 0;padding:16px;border-left:5px solid #dc2626;background:#fef2f2">
                <strong style="color:#dc2626">Supervisor OTP:</strong>
                <span style="font-size:20px;font-weight:700;margin-left:6px">${otp}</span>
              </div>

              <p>
                Please log in to the supervisor portal to review and take action on this request.
              </p>

              <a href="${supervisorLoginUrl}"
                 style="display:inline-block;margin-top:20px;background:#2563eb;color:white;
                        padding:14px 26px;border-radius:10px;text-decoration:none;font-weight:600">
                Open Supervisor Dashboard
              </a>

              <p style="margin-top:30px;font-size:13px;color:#6b7280">
                This OTP is confidential. Do not share it with unauthorized parties.
              </p>
            </div>
          </div>
        </div>
      `,
    });

    /* ================= EMPLOYEE EMAIL ================= */
    await transporter.sendMail({
      from: `"Leave Management System" <${process.env.SMTP_USER}>`,
      to: employeeEmail,
      subject: 'Leave Request Successfully Submitted',
      html: `
        <div style="font-family:Segoe UI,Arial,sans-serif;background:#f8fafc;padding:30px">
          <div style="max-width:680px;margin:auto;background:#ffffff;border-radius:14px;
                      box-shadow:0 20px 45px rgba(0,0,0,.08);overflow:hidden">

            <div style="background:#2563eb;padding:22px;color:white">
              <h2 style="margin:0;font-weight:600">Leave Request Confirmation</h2>
            </div>

            <div style="padding:28px;color:#1f2937">
              <p>Dear <strong>${fullname}</strong>,</p>

              <p>
                Your <strong>${leaveState === 'apply' ? 'leave request' : 'pre-planned leave'}</strong>
                has been submitted successfully.
              </p>

              <ul style="padding-left:18px;line-height:1.7">
                ${leaveDetails}
              </ul>

              <div style="margin-top:20px;padding:16px;border-left:5px solid #2563eb;background:#eff6ff">
                Your supervisor <strong>${supervisorName}</strong> has been notified and will
                review your request shortly.
              </div>

              <p style="margin-top:28px;font-size:13px;color:#6b7280">
                You will receive another notification once a decision is made.
              </p>
            </div>
          </div>
        </div>
      `,
    });

    console.log('✅ Leave notification emails sent successfully');
  } catch (err) {
    console.error('❌ sendLeaveNotification error:', err);
    throw err;
  }
}
