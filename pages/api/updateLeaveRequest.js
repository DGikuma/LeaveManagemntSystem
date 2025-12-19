import { updateLeaveRequestStatus } from '../../lib/db';
import db from '../../lib/db';
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'mail5016.site4now.net',
  port: Number(process.env.SMTP_PORT) || 465,
  secure: true,
  auth: {
    user: process.env.SMTP_USER || 'hr@birdviewinsurance.com',
    pass: process.env.SMTP_PASS || 'B!rdv!ew@2024',
  },
});

// Retry helper for sending mail with exponential backoff
async function sendMailWithRetry(mailOptions, maxRetries = 3) {
  let attempt = 0;
  let delay = 1000; // 1 second
  while (attempt < maxRetries) {
    try {
      await transporter.sendMail(mailOptions);
      return;
    } catch (error) {
      attempt++;
      console.warn(`Email send failed, attempt ${attempt} of ${maxRetries}`, error);
      if (attempt === maxRetries) throw error;
      await new Promise(res => setTimeout(res, delay));
      delay *= 2; // exponential backoff
    }
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { request_id, action, reason } = req.body;

  if (!request_id || !action) {
    return res.status(400).json({ error: 'Missing request_id or action' });
  }

  const validActions = ['approve', 'reject'];
  if (!validActions.includes(action)) {
    return res.status(400).json({ error: 'Invalid action' });
  }

  if (action === 'reject' && (!reason || reason.trim() === '')) {
    return res.status(400).json({ error: 'Rejection reason is required' });
  }

  const conn = await db.getConnection();

  try {
    // Fetch leave request and employee + supervisor emails
    const [rows] = await conn.query(
      `SELECT lr.id, lr.fullname, lr.leave_type, lr.start_date, lr.end_date,
              u.eimail AS employee_email,
              s.eimail AS supervisor_email
       FROM leave_requests lr
       JOIN users u ON lr.employee_id = u.username
       LEFT JOIN users s ON u.supervisor = s.fullname
       WHERE lr.id = ? LIMIT 1`,
      [request_id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Leave request not found' });
    }

    const request = rows[0];

    const updated = await updateLeaveRequestStatus(request_id, action, reason);
    if (!updated) {
      return res.status(500).json({ error: 'Failed to update leave request' });
    }

    // Email colors
    const primaryColor = action === 'approve' ? '#2563EB' : '#DC2626'; // blue-600 or red-600
    const emoji = action === 'approve' ? '✅' : '❌';
    const subject = `${emoji} Your Leave Request Has Been ${action === 'approve' ? 'Approved' : 'Rejected'}`;

    // HTML email
    const html = `
      <div style="font-family:Segoe UI, Arial, sans-serif; background:#f8fafc; padding:30px;">
        <div style="max-width:680px; margin:auto; background:#ffffff; border-radius:14px; box-shadow:0 20px 45px rgba(0,0,0,0.08); overflow:hidden;">
          
          <div style="background:${primaryColor}; padding:24px; color:white; text-align:center;">
            <h1 style="margin:0; font-weight:700; font-size:24px;">${emoji} Leave Request ${action === 'approve' ? 'Approved' : 'Rejected'}</h1>
          </div>

          <div style="padding:28px; color:#1f2937; line-height:1.6;">
            <p>Dear <strong>${request.fullname}</strong>,</p>

            <p>
              Your leave request for <strong>${request.leave_type}</strong> 
              from <strong>${new Date(request.start_date).toLocaleDateString()}</strong> 
              to <strong>${new Date(request.end_date).toLocaleDateString()}</strong> 
              has been <strong style="color:${primaryColor};">${action === 'approve' ? 'approved' : 'rejected'}</strong>.
            </p>

            ${action === 'reject' ? `<p><strong>Reason for rejection:</strong> ${reason}</p>` : ''}

            <div style="margin-top:24px; padding:16px; border-left:5px solid ${primaryColor}; background:${action === 'approve' ? '#eff6ff' : '#fef2f2'};">
              <p style="margin:0;">You can log in to the HR portal to view details or submit queries.</p>
            </div>

            <p style="margin-top:28px;">Thank you,<br><strong>HR Department</strong></p>
          </div>
        </div>
      </div>
    `;

    const mailOptions = {
      from: `"HR Department" <${process.env.SMTP_USER}>`,
      to: request.employee_email,
      subject,
      html,
      bcc: [process.env.HR_EMAIL, request.supervisor_email].filter(Boolean).join(','),
    };

    await sendMailWithRetry(mailOptions);
    console.log(`📧 Notification sent to ${request.employee_email} (BCC: HR & Supervisor)`);

    res.status(200).json({ message: `Leave ${action}d and notification email sent successfully` });

  } catch (err) {
    console.error('Error updating status and sending email:', err);
    res.status(500).json({ error: 'Internal server error', details: err.message });
  } finally {
    conn.release();
  }
}
