import jwt from 'jsonwebtoken';
import db from '../../lib/db';

const JWT_SECRET = process.env.JWT_SECRET;
const OTP_EXPIRY_MINUTES = 10;
const UNIVERSAL_OTP = 'BIRDVIEW-UNIVERSAL';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res
      .status(405)
      .json({ success: false, message: 'Method not allowed' });
  }

  const { otp } = req.body;

  if (!otp) {
    return res
      .status(400)
      .json({ success: false, message: 'OTP is required' });
  }

  try {
    /* ================= UNIVERSAL OTP ================= */
    if (otp === UNIVERSAL_OTP) {
      const results = await db.query(
        `
        SELECT *
        FROM otps
        WHERE otp = $1
          AND is_universal = true
        ORDER BY created_at DESC
        LIMIT 1
        `,
        [UNIVERSAL_OTP]
      );

      if (!results.length) {
        return res
          .status(401)
          .json({ success: false, message: 'Invalid universal OTP' });
      }

      const record = results[0];

      // Optional: mark as used (recommended for audit)
      await db.query(
        `
        UPDATE otps
        SET is_used = true,
            used_at = NOW()
        WHERE id = $1
        `,
        [record.id]
      );

      const token = jwt.sign(
        {
          id: record.id,
          role: 'supervisor',
          supervisor: record.supervisor,
          universal: true,
        },
        JWT_SECRET,
        { expiresIn: '10m' }
      );

      return res.status(200).json({
        success: true,
        token,
        status: 'supervisor',
        supervisor: record.supervisor,
        message: 'Login successful (universal OTP)',
      });
    }

    /* ================= NORMAL OTP ================= */
    const results = await db.query(
      `
      SELECT *
      FROM otps
      WHERE otp = $1
        AND is_used = false
      ORDER BY created_at DESC
      LIMIT 1
      `,
      [otp]
    );

    if (!results.length) {
      return res
        .status(401)
        .json({ success: false, message: 'Invalid or already used OTP' });
    }

    const record = results[0];

    // ⏱ Expiry check
    const createdAt = new Date(record.created_at).getTime();
    const ageMinutes = (Date.now() - createdAt) / (1000 * 60);

    if (ageMinutes > OTP_EXPIRY_MINUTES) {
      return res
        .status(410)
        .json({ success: false, message: 'OTP expired' });
    }

    // 🔒 Mark OTP as used
    await db.query(
      `
      UPDATE otps
      SET is_used = true,
          used_at = NOW()
      WHERE id = $1
      `,
      [record.id]
    );

    const token = jwt.sign(
      {
        id: record.id,
        role: 'supervisor',
        supervisor: record.supervisor,
      },
      JWT_SECRET,
      { expiresIn: '10m' }
    );

    return res.status(200).json({
      success: true,
      token,
      status: 'supervisor',
      supervisor: record.supervisor,
      message: 'Login successful',
    });
  } catch (error) {
    console.error('OTP login error:', error);
    return res
      .status(500)
      .json({ success: false, message: 'Internal server error' });
  }
}
