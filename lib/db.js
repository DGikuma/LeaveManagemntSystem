import mysql from 'mysql2/promise';

const db = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'leave_management',
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

export async function query(sql, params) {
  console.log('Executing query:', sql, 'with params:', params);
  try {
    const [results] = await db.query(sql, params);
    console.log('Query results:', results);
    return results;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
}

// Existing function (unchanged, but you can refactor to use query() helper if you want)
export async function updateLeaveRequestStatus(requestId, action, reason = null) {
  const status = action === 'approve' ? 'Approved' : 'Rejected';

  try {
    const [result] = await db.query(
      'UPDATE leave_requests SET status = ?, reason = CASE WHEN ? = "Rejected" THEN ? ELSE reason END WHERE id = ?',
      [status, status, reason, requestId]
    );

    if (result.affectedRows === 0) {
      return null;
    }

    const [updatedRequest] = await db.query(
      'SELECT * FROM leave_requests WHERE id = ?',
      [requestId]
    );

    return updatedRequest[0];
  } catch (error) {
    console.error('Database error:', error);
    throw error;
  }
}

export default db;
