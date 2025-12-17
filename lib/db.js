import pg from 'pg';
const { Pool } = pg;

const pool = new Pool({
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'leave_management',
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 5432,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Helper function to convert MySQL-style ? placeholders to PostgreSQL $1, $2, etc.
function convertPlaceholders(sql, params) {
  if (!params || params.length === 0) return { sql, params };
  
  let paramIndex = 1;
  const convertedSql = sql.replace(/\?/g, () => `$${paramIndex++}`);
  return { sql: convertedSql, params };
}

// Helper function to execute queries with MySQL-style interface
async function execute(sql, params = []) {
  const { sql: convertedSql, params: convertedParams } = convertPlaceholders(sql, params);
  console.log('Executing query:', convertedSql, 'with params:', convertedParams);
  try {
    const result = await pool.query(convertedSql, convertedParams);
    console.log('Query results:', result.rows);
    return [result.rows];
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
}

// Helper function for query (returns rows directly, not wrapped in array)
async function query(sql, params = []) {
  const { sql: convertedSql, params: convertedParams } = convertPlaceholders(sql, params);
  console.log('Executing query:', convertedSql, 'with params:', convertedParams);
  try {
    const result = await pool.query(convertedSql, convertedParams);
    console.log('Query results:', result.rows);
    return result.rows;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
}

// Export execute as default for backward compatibility
const db = {
  execute,
  query,
  getConnection: async () => {
    const client = await pool.connect();
    return {
      query: async (sql, params = []) => {
        const { sql: convertedSql, params: convertedParams } = convertPlaceholders(sql, params);
        const result = await client.query(convertedSql, convertedParams);
        return [result.rows];
      },
      release: () => client.release(),
    };
  },
  pool, // Export pool for direct access if needed
};

export async function updateLeaveRequestStatus(requestId, action, reason = null) {
  const status = action === 'approve' ? 'Approved' : 'Rejected';

  try {
    const result = await pool.query(
      'UPDATE leave_requests SET status = $1, reason = CASE WHEN $2 = $3 THEN $4 ELSE reason END WHERE id = $5',
      [status, status, 'Rejected', reason, requestId]
    );

    if (result.rowCount === 0) {
      return null;
    }

    const updatedRequest = await pool.query(
      'SELECT * FROM leave_requests WHERE id = $1',
      [requestId]
    );

    return updatedRequest.rows[0];
  } catch (error) {
    console.error('Database error:', error);
    throw error;
  }
}

export default db;
