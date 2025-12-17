import jwt from 'jsonwebtoken';
import db from '../../lib/db';
import dotenv from 'dotenv';

dotenv.config();

const SECRET_KEY = process.env.JWT_SECRET;

export default async function handler(req, res) {
    console.log("🔹 Received request method:", req.method);

    if (req.method !== 'DELETE') {
        console.error('❌ Invalid method:', req.method);
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    if (!SECRET_KEY) {
        console.error("❌ JWT Secret Key is missing! Check your .env file.");
        return res.status(500).json({ error: "Server error: JWT secret key is missing" });
    }

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        console.error("❌ No token or invalid format");
        return res.status(401).json({ error: 'No token provided or invalid format' });
    }

    const token = authHeader.split(' ')[1];
    console.log("🔹 Received Token:", token);

    try {
        const decoded = jwt.verify(token, SECRET_KEY); 
        console.log("✅ Decoded Token:", decoded);

        const { id } = req.query; 
        console.log("🔹 Leave Request ID:", id);

        if (!id) {
            console.error('❌ Leave ID is missing');
            return res.status(400).json({ error: 'Leave ID is required' });
        }

        if (!decoded.employee_id) {
            console.error('❌ Token is missing employee ID');
            return res.status(401).json({ error: 'Invalid token: missing employee ID' });
        }
        
        console.log("🔹 Authenticated user (employee_id):", decoded.employee_id);
        
        const query = 'SELECT * FROM leave_requests WHERE id = $1 AND employee_id = $2 AND status IN (\'Pending\', \'Rejected\')';
        console.log("🔹 Executing query:", query, "with values:", [id, decoded.employee_id]);
        
        const [leaveRequest] = await db.execute(query, [id, decoded.employee_id]);
        
        console.log("🔹 Query result:", leaveRequest);

        if (!leaveRequest || leaveRequest.length === 0) {
            console.error('❌ Leave request not found or not eligible for withdrawal');
            return res.status(404).json({ error: 'Leave request not found or unauthorized, or not eligible for withdrawal' });
        }

        console.log('🔹 Deleting leave request with ID:', id);
        await db.execute('DELETE FROM leave_requests WHERE id = $1', [id]);

        console.log('✅ Leave request deleted successfully');
        return res.status(200).json({ message: 'Leave request withdrawn successfully' });

    } catch (error) {
        console.error('❌ JWT verification or database error:', error);

        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ error: 'Token has expired' });
        }
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ error: 'Invalid token. Ensure you are using the correct token.' });
        }

        return res.status(500).json({ error: 'Internal Server Error' });
    }
}
