import db from '../../lib/db';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  try {
    // 1. Get leave status counts per department
    const [statusResults] = await db.execute(`
      SELECT 
        department,
        status,
        COUNT(*) AS count
      FROM leave_requests
      GROUP BY department, status
    `);

    // 2. Get total users per department
    const [userCounts] = await db.execute(`
      SELECT department, COUNT(*) AS total_users
      FROM users
      GROUP BY department
    `);

    // 3. Get total leave counts per department (join with users on username)
    const [leaveSums] = await db.execute(`
      SELECT u.department, SUM(y.leave_count) AS department_leave_total
      FROM users u
      JOIN year_leave_count y ON u.username = y.username
      GROUP BY u.department
    `);

    // 4. Merge all data into a single object per department
    const departments = {};

    statusResults.forEach(({ department, status, count }) => {
      if (!departments[department]) departments[department] = { department };
      departments[department][status] = count;
    });

    userCounts.forEach(({ department, total_users }) => {
      if (!departments[department]) departments[department] = { department };
      departments[department].total_users = total_users;
    });

    leaveSums.forEach(({ department, department_leave_total }) => {
      if (!departments[department]) departments[department] = { department };
      departments[department].department_leave_total = department_leave_total;
    });

    // 5. Compute fallback Total_Leaves if missing
    Object.values(departments).forEach(dep => {
      if (!dep.Total_Leaves) {
        dep.Total_Leaves =
          (dep.Approved || 0) +
          (dep.Rejected || 0) +
          (dep.Pending || 0);
      }
    });

    res.status(200).json(Object.values(departments));
  } catch (err) {
    console.error('Error fetching leave trends:', err);
    res.status(500).json({ message: 'Internal Server Error' });
  }
}
