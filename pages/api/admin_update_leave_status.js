import db from '../../lib/db';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const [rows] = await db.execute(
        `
        SELECT 
            status, 
            COUNT(*) AS count 
        FROM leave_requests 
        GROUP BY status
        `
      );

      const statusCounts = {
        approved: 0,
        rejected: 0,
        pending: 0
      };

      rows.forEach(row => {
        const status = row.status.toLowerCase();
        if (statusCounts.hasOwnProperty(status)) {
          statusCounts[status] = row.count;
        }
      });

      res.status(200).json({ statusCounts });
    } catch (err) {
      console.error('Error fetching leave status counts:', err);
      res.status(500).json({ message: 'Internal Server Error' });
    }
  } else {
    res.status(405).json({ message: 'Method Not Allowed' });
  }
}
