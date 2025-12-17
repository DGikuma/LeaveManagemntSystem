import db from '../../lib/db';

export default async function handler(req, res) {
    if (req.method === 'GET') {
        try {
            const username = req.query.username; // Fetch from query params instead of session
            if (!username) {
                return res.status(400).json({ error: 'Username is required' });
            }

            // Query to get the number of pending, approved, and rejected leaves based on username
            const leaveStats = await db.query(
                `SELECT
                    SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
                    SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) AS approved,
                    SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) AS rejected
                FROM leave_requests
                WHERE employee_id = (SELECT username FROM users WHERE username = $1 LIMIT 1)`,
                [username] // Use username instead of employee_id
            );

            if (leaveStats.length === 0) {
                return res.status(404).json({ message: 'No leave requests found for this user' });
            }

            res.status(200).json(leaveStats[0]);
        } catch (error) {
            console.error('Error fetching leave requests:', error);
            res.status(500).json({ error: 'Failed to fetch leave requests' });
        }
    } else {
        res.status(405).json({ error: 'Method Not Allowed' });
    }
}
