import db from '../../../lib/db';

export default async function handler(req, res) {
  try {
    const { reportType } = req.query; 

    let query = '';
    
    if (reportType === 'monthly') {
      // Report: Leave Requests by Month
      query = `
        SELECT MONTH(start_date) AS month, COUNT(*) AS total_requests
        FROM leave_requests
        WHERE status = 'approved'
        GROUP BY MONTH(start_date)
      `;
    } else if (reportType === 'yearly') {
      // Report: Leave Requests by Year
      query = `
        SELECT YEAR(start_date) AS year, COUNT(*) AS total_requests
        FROM leave_requests
        WHERE status = 'approved'
        GROUP BY YEAR(start_date)
      `;
    } else {
     
      return res.status(400).json({ error: 'Invalid report type. Please use "monthly" or "yearly".' });
    }

    const [rows] = await db.execute(query); 
    
    console.log('Fetched Report Data:', rows);

    res.status(200).json(rows); // Return the result as JSON

  } catch (error) {
    console.error('Error generating report:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
