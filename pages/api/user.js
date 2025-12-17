import jwt from 'jsonwebtoken';
import db from '../../lib/db';

export default async function handler(req, res) {
    const token = req.headers['authorization']?.split(' ')[1]; 

    if (!token) {
        return res.status(401).json({ message: 'No token found. Please log in.' });
    }

    try {
        console.log("🔹 Received Token:", token);

        const decodedToken = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret'); 
        console.log("✅ Decoded User ID:", decodedToken.userId);

        const [results] = await db.execute('SELECT username, status FROM users WHERE id = $1', [decodedToken.userId]);

        // ✅ Inject department here (new lines only)
        if (results.length > 0) {
            const [deptResults] = await db.execute('SELECT department, fullname FROM users WHERE id = $1', [decodedToken.userId]);
            const department = deptResults[0]?.department || '';
            const fullname = deptResults[0]?.fullname || '';
            return res.status(200).json({ 
                username: results[0].username, 
                status: results[0].status,
                department,
                fullname
            });
        } else {
            return res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        console.error("❌ JWT verification error:", error);
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
}
