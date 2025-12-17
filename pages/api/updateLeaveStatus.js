import db from '../../lib/db';

export default async function handler(req, res) {
    if (req.method === 'POST') {
        const { employee_id } = req.body;

        console.log('API received:', { employee_id }); 

        if (!employee_id) {
            return res.status(400).json({ message: 'Employee ID is required' });
        }

        try {
            const [rows] = await db.execute(
                `
                SELECT 
                    status, 
                    COUNT(*) AS count 
                FROM leave_requests 
                WHERE LOWER(employee_id) = LOWER($1) 
                GROUP BY status
                `,
                [employee_id]
            );

            const statusCounts = rows.reduce((acc, row) => {
                acc[row.status] = row.count;
                return acc;
            }, {});

            res.status(200).json({ employee_id, statusCounts });
        } catch (err) {
            console.error('Error fetching leave status counts:', err);
            res.status(500).json({ message: 'Internal Server Error' });
        }
    } else {
        res.status(405).json({ message: 'Method Not Allowed' });
    }
}