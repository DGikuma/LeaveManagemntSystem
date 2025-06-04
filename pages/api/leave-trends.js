import db from '../../lib/db';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET;

export default async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ message: 'Method Not Allowed' });
    }

    try {
        const token = req.headers.authorization?.split(' ')[1];
        
        if (!token) {
            return res.status(401).json({ message: 'No token provided' });
        }

        const decoded = jwt.verify(token, JWT_SECRET);
        console.log('Decoded JWT:', decoded);

        const employeeId = decoded.employee_id;

        if (!employeeId) {
            console.error('employeeId is undefined!');
            return res.status(400).json({ message: 'Employee ID is required' });
        }

        const [results] = await db.execute(`
            SELECT 
                DATE_FORMAT(start_date, '%Y-%m') AS month,
                status,
                COUNT(*) AS total
            FROM leave_requests
            WHERE employee_id = ?
            GROUP BY month, status
            ORDER BY month
        `, [employeeId]);

        // ✅ Debug the query result
        if (results.length === 0) {
            console.log(`No leave records found for employeeId: ${employeeId}`);
        } else {
            console.log(`Leave records found for employeeId: ${employeeId}`, results);
        }

        res.status(200).json(results);
    } catch (err) {
        console.error('Error fetching grouped leave trends:', err);  // ✅ More detailed error logging
        res.status(500).json({ message: 'Internal Server Error', error: err.message });
    }
}
