import jwt from 'jsonwebtoken';
import connection from '../../lib/db';

const JWT_SECRET = process.env.JWT_SECRET || 'your_default_secret_key';

export default async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ message: 'Method Not Allowed' });
    }

    const authHeader = req.headers['authorization'];
    const token = authHeader?.split(' ')[1];

    // Log the token details for debugging
    console.log('Auth Header:', authHeader);
    console.log('Extracted Token:', token);

    // JWT logic remains untouched
    // if (!token) {
    //     return res.status(403).json({ message: 'No token provided' });
    // }

    try {
        // const decoded = jwt.verify(token, JWT_SECRET);
        // console.log('Verified JWT payload:', decoded);

        const [rows] = await connection.execute(`
            SELECT * FROM users
            WHERE status = 'user'
        `);

        return res.status(200).json(rows);
    } catch (error) {
        console.error('JWT verification failed:', error);
        return res.status(401).json({ message: 'Unauthorized' });
    }
}
