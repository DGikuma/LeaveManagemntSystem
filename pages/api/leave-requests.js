import db from '../../lib/db';

export default async function handler(req, res) {
    if (req.method === 'GET') {
        try {
            const [results] = await db.execute(`
                SELECT lr.*, u.department 
                FROM leave_requests lr
                JOIN users u ON lr.employee_id = u.username
            `);
            res.status(200).json(results);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Database error' });
        }
    } else {
        res.status(405).json({ error: 'Method Not Allowed' });
    }
}
