import db from '../../lib/db';  // Adjust path if needed

export default async function handler(req, res) {
    try {
        const rows = await db.query('SELECT 1 + 1 AS result');
        res.status(200).json({ message: 'Connected to database!', result: parseInt(rows[0].result) });
    } catch (error) {
        res.status(500).json({ message: 'Database connection failed', error: error.message });
    }
}
