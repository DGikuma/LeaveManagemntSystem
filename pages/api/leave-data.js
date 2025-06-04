import { getSession } from 'next-auth/react'; // Assuming you're using next-auth for session handling
import db from '../../lib/db'; // Database connection (you'll need to set this up)

export default async function handler(req, res) {
    if (req.method === 'GET') {
        try {
            const session = await getSession({ req });

            if (!session || !session.user.username) {
                return res.status(401).json({ error: 'Not authenticated' });
            }

            const { username } = session.user; // Assuming username is stored in the session

            // Fetch leave data for the user, grouped by month
            const leaveData = await db.query(`
                SELECT 
                    TO_CHAR(leave_date, 'YYYY-MM') AS month,
                    COUNT(*) AS leaves
                FROM leave_request
                WHERE employee_id = $1
                GROUP BY TO_CHAR(leave_date, 'YYYY-MM')
                ORDER BY month DESC
            `, [username]);

            // If no data found, return empty array
            if (!leaveData.rows.length) {
                return res.status(200).json([]);
            }

            // Format the data as per the frontend requirement
            const formattedData = leaveData.rows.map(row => ({
                month: row.month,
                leaves: row.leaves,
            }));

            res.status(200).json(formattedData);
        } catch (error) {
            console.error('Error fetching leave data:', error);
            res.status(500).json({ error: 'Failed to fetch leave data' });
        }
    } else {
        res.status(405).json({ error: 'Method Not Allowed' });
    }
}
