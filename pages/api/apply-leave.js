import jwt from 'jsonwebtoken';
import db from '../../lib/db';
import dotenv from 'dotenv';
import { sendLeaveNotification } from '../../lib/sendLeaveNotification.js';

dotenv.config();

const SECRET_KEY = process.env.JWT_SECRET;

function groupDatesByMonth(dates) {
  const grouped = {};

  dates.forEach(dateStr => {
    const date = new Date(dateStr);
    if (isNaN(date)) return; // skip invalid dates
    const yearMonth = date.toISOString().slice(0, 7); // '2025-09'

    if (!grouped[yearMonth]) {
      grouped[yearMonth] = {
        month: date.toLocaleString('default', { month: 'long', year: 'numeric' }), // e.g. 'September 2025'
        start_date: null,
        end_date: null,
        dates: [],
      };
    }

    grouped[yearMonth].dates.push(dateStr);

    // Update start_date and end_date per month
    const currentStart = grouped[yearMonth].start_date ? new Date(grouped[yearMonth].start_date) : null;
    const currentEnd = grouped[yearMonth].end_date ? new Date(grouped[yearMonth].end_date) : null;
    if (!currentStart || date < currentStart) {
      grouped[yearMonth].start_date = dateStr;
    }
    if (!currentEnd || date > currentEnd) {
      grouped[yearMonth].end_date = dateStr;
    }
  });

  return Object.values(grouped);
}

function formatDateToYMD(date) {
  const d = new Date(date);
  if (isNaN(d)) return null; // invalid date
  const year = d.getFullYear();
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const day = d.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function calculateWeekdays(start, end) {
  let count = 0;
  const current = new Date(start);
  const endDate = new Date(end);

  while (current <= endDate) {
    const day = current.getDay();
    if (day !== 0 && day !== 6) {
      count++;
    }
    current.setDate(current.getDate() + 1);
  }

  return count;
}

function calculateEntitledLeave(joinDate) {
  const now = new Date();
  const start = new Date(joinDate);
  const months = Math.floor((now - start) / (1000 * 60 * 60 * 24 * 30));
  return parseFloat((months * 1.75).toFixed(2));
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {

    console.log('Request body:', req.body);

    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  if (!SECRET_KEY) {
    return res.status(500).json({ error: 'Server error: JWT secret key is missing' });
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided or invalid format' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, SECRET_KEY);

    const {          
      employee_id,
      fullname,
      department,
      leave_state,
      leave_type,
      start_date,
      end_date,
      monthly_leave_ranges,
      preplan_note,    // <-- new field here
    } = req.body;

    let groupedLeaves = [];

    console.log("monthly_leave_ranges:", monthly_leave_ranges);

    // Basic required fields validation
    if (!employee_id || !fullname || !department || !leave_state) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Validation for applying leave
    if (leave_state === 'apply') {
      if (!leave_type) {
        return res.status(400).json({ error: 'Leave type is required when applying for leave' });
      }
      if (!start_date || !end_date) {
        return res.status(400).json({ error: 'Start date and end date are required for applying leave' });
      }
      // monthly_leave_ranges is not required for 'apply' state, so no check here
    }

    // Validation for pre-plan leave
    if (leave_state === 'pre-plan') {
    // Check monthly_leave_ranges is an object and has at least one property
    if (
        !monthly_leave_ranges ||
        typeof monthly_leave_ranges !== 'object' ||
        Object.keys(monthly_leave_ranges).length === 0
    ) {
        return res.status(400).json({ error: 'Monthly leave ranges are required for pre-plan leave' });
    }

    // Optional: check each month has a non-empty array of valid dates
    for (const [month, dates] of Object.entries(monthly_leave_ranges)) {
        if (!Array.isArray(dates) || dates.length === 0) {
        return res.status(400).json({ error: `Monthly leave range for ${month} must be a non-empty array` });
        }
        // Optionally validate date formats
        for (const dateStr of dates) {
        if (isNaN(new Date(dateStr).getTime())) {
            return res.status(400).json({ error: `Invalid date "${dateStr}" in monthly leave range for ${month}` });
        }
        }
    }
    }

    // Fetch user's join date
    const [userRows] = await db.execute(
      'SELECT join_date FROM users WHERE username = $1',
      [employee_id]
    );

    if (userRows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const joinDate = new Date(userRows[0].join_date);
    const entitledLeave = calculateEntitledLeave(joinDate);

    // Calculate requested leave days
    let requestedDays = 0;

    if (leave_state === 'apply') {
      requestedDays = calculateWeekdays(start_date, end_date);
    } else if (leave_state === 'pre-plan') {
      // Flatten and format all dates to 'YYYY-MM-DD'
      const allLeaveDates = Object.values(monthly_leave_ranges)
        .flat()
        .map(dateStr => formatDateToYMD(dateStr))
        .filter(date => date !== null);

      requestedDays = allLeaveDates.reduce((count, dateStr) => {
        const day = new Date(dateStr).getDay();
        if (day !== 0 && day !== 6) {
          return count + 1;
        }
        return count;
      }, 0);

      console.log("Incoming Pre-Plan Leave Payload:", req.body);
      console.log("Total Requested Days:", requestedDays);
    }

    const currentYear = new Date().getFullYear();
    const lastYear = currentYear - 1;

    // Get current year leave count - PostgreSQL uses EXTRACT(YEAR FROM date) instead of YEAR(date)
    const [currentYearLeave] = await db.execute(
      'SELECT leave_count FROM year_leave_count WHERE username = $1 AND EXTRACT(YEAR FROM date) = $2',
      [employee_id, currentYear]
    );

    let earned = 0;
    if (currentYearLeave.length > 0) {
      earned = currentYearLeave[0].leave_count;
    } else {
      earned = entitledLeave;
      await db.execute(
        'INSERT INTO year_leave_count (username, date, leave_count, year, last_updated) VALUES ($1, $2, $3, $4, $2)',
        [employee_id, `${currentYear}-01-01`, earned, currentYear]
      );
    }

    // Get previous year carry forward
    const [prevYearLeave] = await db.execute(
      'SELECT leave_count FROM year_leave_count WHERE username = $1 AND EXTRACT(YEAR FROM date) = $2',
      [employee_id, lastYear]
    );
    const carriedForward = prevYearLeave[0]?.leave_count || 0;

    // Check max days for pre-plan leave
    if (leave_state === 'pre-plan' && requestedDays > 10) {
      return res.status(400).json({ error: 'Pre-planned leave cannot exceed 10 days' });
    }

    const totalAvailable = earned + carriedForward;
    if (requestedDays > totalAvailable) {
      return res.status(400).json({
        error: `Requested leave (${requestedDays} days) exceeds available leave (${totalAvailable} days)`
      });
    }

    // Insert leave requests
    if (leave_state === 'pre-plan') {
      // Flatten all dates from monthly_leave_ranges into a single array
      const allLeaveDates = Object.values(monthly_leave_ranges).flat();

      // Format dates to 'YYYY-MM-DD' and filter invalid ones
      const formattedDates = allLeaveDates
        .map(dateStr => formatDateToYMD(dateStr))
        .filter(date => date !== null);

      // Group leave dates by year-month
      const groupedLeaves = groupDatesByMonth(formattedDates);

      let totalRequestedDays = 0;

      

      // Insert one leave request per month group
      for (const monthGroup of groupedLeaves) {
        const { start_date, end_date, dates } = monthGroup;

        // Filter weekdays only (Mon-Fri)
        const weekdaysOnly = dates.filter(dateStr => {
          const day = new Date(dateStr).getDay();
          return day !== 0 && day !== 6;
        });

        if (weekdaysOnly.length === 0) continue;

        await db.execute(
          `INSERT INTO leave_requests 
          (employee_id, fullname, department, leave_state, leave_type, start_date, end_date, status, preplan_note) 
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [
            employee_id,
            fullname,
            department,
            'pre-plan',
            'Annual Leave',
            start_date,
            end_date,
            'Pre-Planned',
            preplan_note || null,
          ]
        );

        totalRequestedDays += weekdaysOnly.length;
      }

      // Deduct leave count now
      const newBalance = Math.max(0, earned - totalRequestedDays);
      await db.execute(
        'UPDATE year_leave_count SET leave_count = $1 WHERE username = $2 AND EXTRACT(YEAR FROM date) = $3',
        [newBalance, employee_id, currentYear]
      );
    } else {
      // For apply leave, insert one row with date range
      // Check for duplicate leave request
const [rows] = await db.execute(
  'SELECT COUNT(*) AS count FROM leave_requests WHERE employee_id = $1 AND start_date = $2 AND end_date = $3',
  [employee_id, start_date, end_date]
);

if (parseInt(rows[0].count) > 0) {
  return res.status(409).json({
    error: 'You have already submitted a leave request for the selected date range.'
  });
}

// Proceed to insert leave request
    await db.execute(
    `INSERT INTO leave_requests 
    (employee_id, fullname, department, leave_state, leave_type, start_date, end_date, status) 
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
        employee_id,
        fullname,
        department,
        leave_state,
        leave_type,
        start_date,
        end_date,
        'Pending'
    ]
    );
    }

    // Deduct leave count now
    const newBalance = Math.max(0, earned - requestedDays);
    await db.execute(
    'UPDATE year_leave_count SET leave_count = $1 WHERE username = $2 AND EXTRACT(YEAR FROM date) = $3',
    [newBalance, employee_id, currentYear]
    );

    // Update leave count for the previous year if applicable
    if (requestedDays > carriedForward) {
      const remainingDays = requestedDays - carriedForward;
      await db.execute(
        'UPDATE year_leave_count SET leave_count = $1 WHERE username = $2 AND EXTRACT(YEAR FROM date) = $3',
        [Math.max(0, carriedForward - remainingDays), employee_id, lastYear]
      );
    }
    // Update leave count for the current year
    await db.execute(
      'UPDATE year_leave_count SET leave_count = $1 WHERE username = $2 AND EXTRACT(YEAR FROM date) = $3',
      [Math.max(0, newBalance), employee_id, currentYear]
    );
    // Update leave count for the previous year
    if (requestedDays > carriedForward) {
      const remainingDays = requestedDays - carriedForward;
      await db.execute(
        'UPDATE year_leave_count SET leave_count = $1 WHERE username = $2 AND EXTRACT(YEAR FROM date) = $3',
        [Math.max(0, carriedForward - remainingDays), employee_id, lastYear]
      );
    }

    // Send notification email
    try {
      await sendLeaveNotification({
        employeeId: employee_id,
        fullname,
        department,
        leaveState: leave_state,
        leaveType: leave_type || 'Annual Leave',
        startDate: start_date,
        endDate: end_date,
        groupedLeaves: leave_state === 'pre-plan' ? groupDatesByMonth(
          Object.values(monthly_leave_ranges).flat().map(formatDateToYMD).filter(Boolean)
        ) : [],
        preplanNote: preplan_note || ''
      });
      console.log('✅ Leave notification email sent.');
    } catch (emailErr) {
      console.error('❌ Failed to send leave notification email:', emailErr);
    }

    // Return success response

   return res.status(200).json({
  message: 'Leave request submitted successfully',
  ...(leave_state === 'pre-plan' && { 
    processedMonths: groupedLeaves.map(g => ({
      month: g.month,
      start_date: g.start_date,
      end_date: g.end_date,
      days: g.dates.filter(dateStr => {
        const day = new Date(dateStr).getDay();
        return day !== 0 && day !== 6;
      }).length
    }))
  })
});

  } catch (error) {
    console.error(error);
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

