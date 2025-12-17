import db from '../../lib/db';
import nodemailer from 'nodemailer';

// 📬 Email Transport
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'mail5016.site4now.net',
  port: Number(process.env.SMTP_PORT) || 465,
  secure: true,
  auth: {
    user: process.env.SMTP_USER || 'hr@birdviewinsurance.com',
    pass: process.env.SMTP_PASS || 'B!rdv!ew@2024',
  },
});

// 🔁 Retry email sender
async function sendMailWithRetry(mailOptions, maxRetries = 3) {
  let attempt = 0;
  let delay = 1000;

  while (attempt < maxRetries) {
    try {
      await transporter.sendMail(mailOptions);
      return;
    } catch (error) {
      attempt++;
      console.warn(`Email send failed, attempt ${attempt} of ${maxRetries}`, error);
      if (attempt === maxRetries) throw error;
      await new Promise(res => setTimeout(res, delay));
      delay *= 2;
    }
  }
}

export default async function autoApproveReject(req, res) {
  const method = req.method;
  const isGet = method === 'GET';
  const isPost = method === 'POST';

  let request_id, action, token, reason;

  if (isPost) {
    ({ request_id, action, token, reason } = req.body);
  } else if (isGet) {
    ({ request_id, action, token, reason } = req.query);
  } else {
    return res.status(405).end();
  }

  if (!request_id || !action || !token) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  if (!['approve', 'reject'].includes(action)) {
    return res.status(400).json({ error: 'Invalid action' });
  }

  const conn = await db.getConnection();

  try {
    // ✅ Validate token
    const [rows] = await conn.execute(
      'SELECT * FROM otps WHERE request_id = ? AND token = ? AND is_used = false',
      [request_id, token]
    );

    if (rows.length === 0) {
      return res.status(403).send('❌ Invalid or expired token.');
    }

    const otp = rows[0];
    const createdAt = new Date(otp.created_at);
    const now = new Date();
    const diffMins = (now - createdAt) / (1000 * 60);

    if (diffMins > 43200) { // 30 days
      return res.status(403).send('⏱️ This link has expired.');
    }

    // ✅ Mark token as used
    await conn.execute(
      'UPDATE otps SET is_used = 1, used_at = NOW() WHERE id = ?',
      [otp.id]
    );

    // ✅ Update leave request
    await conn.execute(
      'UPDATE leave_requests SET status = ?, supervisor_action_at = NOW(), supervisor_comment = ? WHERE request_id = ?',
      [action, reason || `${action} via magic link`, request_id]
    );

    // 📦 Fetch request info to notify
    const [leaveRows] = await conn.query(
      `SELECT lr.id, lr.fullname, lr.leave_type, lr.start_date, lr.end_date,
              u.eimail AS employee_email,
              s.eimail AS supervisor_email
       FROM leave_requests lr
       JOIN users u ON lr.employee_id = u.username
       LEFT JOIN users s ON u.supervisor = s.fullname
       WHERE lr.id = ? LIMIT 1`,
      [request_id]
    );

    if (leaveRows.length === 0) {
      return res.status(404).json({ error: 'Leave request not found' });
    }

    const request = leaveRows[0];

    // 📧 Prepare email
    const subject = action === 'approve'
      ? '✅ Your Leave Request Has Been Approved'
      : '❌ Your Leave Request Has Been Rejected';

    const html = `
      <p>Dear ${request.fullname},</p>
      <p>Your leave request for <strong>${request.leave_type}</strong> from <strong>${new Date(request.start_date).toLocaleDateString()}</strong> to <strong>${new Date(request.end_date).toLocaleDateString()}</strong> has been <strong>${action === 'approve' ? 'approved' : 'rejected'}</strong>.</p>
      ${action === 'reject' ? `<p><strong>Reason:</strong> ${reason}</p>` : ''}
      <p>Thank you.</p>
    `;

    const mailOptions = {
      from: `"HR Department" <${process.env.SMTP_USER}>`,
      to: request.employee_email,
      subject,
      html,
      bcc: [process.env.HR_EMAIL, request.supervisor_email].filter(Boolean).join(','),
    };

    await sendMailWithRetry(mailOptions);
    console.log(`📧 Email sent to ${request.employee_email} (HR/Supervisor BCC)`);

    if (isGet) {
      return res.send(`
        <html>
          <head><title>Leave ${action}</title></head>
          <body style="font-family: Arial; text-align: center; padding-top: 50px;">
            <h1>✅ Leave ${action}d Successfully</h1>
            <p>This action has been recorded and a notification email has been sent.</p>
          </body>
        </html>
      `);
    }

    return res.status(200).json({ message: `✅ Leave ${action}d and email sent.` });

  } catch (err) {
    console.error('Auto approval error:', err.message, err.stack);
    return res.status(500).send('Internal server error.');
  } finally {
    conn.release();
  }
}
