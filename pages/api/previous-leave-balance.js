import db from '../../lib/db';

export default async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    const { username } = req.query;

    if (!username) {
        return res.status(400).json({ message: 'Username is required' });
    }

    const lastYear = new Date().getFullYear() - 1;

    try {
        // Get user's join_date
        const [userResult] = await db.execute(
            'SELECT join_date FROM users WHERE username = ?',
            [username]
        );

        if (userResult.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        const dateJoined = new Date(userResult[0].join_date);
        const joinedYear = dateJoined.getFullYear();

        if (joinedYear > lastYear) {
            return res.status(200).json({
                year: lastYear,
                username,
                leave_count: 0,
                message: 'No previous leave balance. User joined after last year.'
            });
        }

        // Fetch leave count for last year
        const [rows] = await db.execute(
            'SELECT leave_count FROM year_leave_count WHERE username = ? AND YEAR(date) = ?',
            [username, lastYear]
        );

        const balance = rows.length > 0 ? rows[0].leave_count : 0;

        res.status(200).json({
            year: lastYear,
            username,
            leave_count: balance,
        });

    } catch (error) {
        console.error('❌ Error fetching previous leave balance:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}
