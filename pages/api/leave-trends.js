import db from '../../lib/db';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET;

export default async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ message: 'Method Not Allowed' });
    }

    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) return res.status(401).json({ message: 'No token provided' });

        const decoded = jwt.verify(token, JWT_SECRET);

        console.log('Decoded JWT:', decoded);

        const employeeId = decoded.employee_id;
        if (!employeeId) {
            return res.status(400).json({ message: 'Employee ID is required' });
        }

        const [results] = await db.execute(`
            SELECT 
                TO_CHAR(start_date, 'YYYY-MM') AS month,
                status,
                COUNT(*) AS total
            FROM leave_requests
            WHERE employee_id = $1
            GROUP BY month, status
            ORDER BY month
        `, [employeeId]);

        if (!results.length) {
            console.log(`No leave records found for employeeId: ${employeeId}`);
        } else {
            console.log(`Leave records found for employeeId: ${employeeId}`, results);
        }

        res.status(200).json(results);
    } catch (err) {
        console.error('Error fetching grouped leave trends:', err);
        res.status(500).json({ message: 'Internal Server Error', error: err.message });
    }
}
