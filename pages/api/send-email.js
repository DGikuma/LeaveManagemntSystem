import db from '../../lib/db'; 
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  console.log('📡 API Hit: /api/send-email');

  if (!token) {
    return res.status(401).json({ message: 'Unauthorized: No token provided' });
  }

  try {
    const secretKey = process.env.JWT_SECRET;
    const decoded = jwt.verify(token, secretKey);
    console.log('🔐 Token verified');

    const username = decoded?.employee_id;
    console.log('✅ Logged-in username:', username);

    const conn = await db.getConnection();

    // Fetch current user's email and supervisor
    const [userRows] = await conn.query(
      'SELECT fullname, eimail, supervisor FROM users WHERE username = $1 LIMIT 1',
      [username]
    );

    if (!userRows || userRows.length === 0) {
      conn.release();
      console.log('❌ User not found in DB');
      return res.status(404).json({ message: 'User not found' });
    }

    const employeeEmail = userRows[0].eimail;
    const employeeName = userRows[0].fullname;
    const supervisorIdRaw = userRows[0].supervisor;

    console.log(' Employee email:', employeeEmail);
    console.log(' Raw Supervisor ID:', supervisorIdRaw);

    const supervisorName = supervisorIdRaw?.trim();
    console.log(' Supervisor Name (from DB):', supervisorName);

    if (!supervisorName) {
      conn.release();
      console.log('❌ Supervisor name is missing');
      return res.status(400).json({ message: 'Supervisor name is missing' });
    }

    // Fetch supervisor's email by fullname
    const [supervisorRows] = await conn.query(
      'SELECT eimail FROM users WHERE fullname = $1 LIMIT 1',
      [supervisorName]
    );
    console.log('🔍 Fetched supervisor rows:', supervisorRows);

    // Fetch latest leave request dates for the current employee
    const [leaveRows] = await conn.query(
      'SELECT leave_type, start_date, end_date FROM leave_requests WHERE fullname = $1 ORDER BY start_date DESC LIMIT 1',
      [employeeName]
    );

    conn.release();

    if (!supervisorRows || supervisorRows.length === 0 || !supervisorRows[0].eimail) {
      console.log('❌ Supervisor email not found');
      return res.status(404).json({ message: 'Supervisor not found or missing email' });
    }

    const supervisorEmail = supervisorRows[0].eimail;
    console.log('📮 Supervisor email:', supervisorEmail);

    if (!leaveRows || leaveRows.length === 0) {
      console.log('❌ No leave request found for this user');
      return res.status(404).json({ message: 'No leave request found for this user' });
    }

    const latestLeave = leaveRows[0];

    // ✅ Use real dates from DB
    const leaveDetails = {
      fullname: employeeName,
      leave_type: latestLeave.leave_type,
      start_date: new Date(latestLeave.start_date),
      end_date: new Date(latestLeave.end_date),
    };

    const emailBody = `Dear Supervisor,\n\nThis is a reminder about ${leaveDetails.fullname}'s leave request for ${leaveDetails.leave_type} from ${leaveDetails.start_date.toLocaleDateString()} to ${leaveDetails.end_date.toLocaleDateString()}.\n\nPlease review the request.\n\nBest regards`;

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
      from: `"Leave Management System" <hr@birdviewinsurance.com>`,
      to: supervisorEmail,
      bcc: employeeEmail,
      subject: `Leave request reminder for ${employeeName}`,
      text: emailBody,
    };

    console.log('📤 Sending email with:', mailOptions);

    await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully');

    return res.status(200).json({
      message: 'Supervisor email fetched successfully and email sent',
      employeeEmail,
      supervisorEmail,
    });

  } catch (error) {
    console.error('🔥 Internal Error:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
}
