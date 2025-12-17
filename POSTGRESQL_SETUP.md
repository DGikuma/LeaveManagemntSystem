# PostgreSQL Database Setup Guide

## Quick Start

### Option 1: Using psql Command Line

```bash
# 1. Connect to PostgreSQL
psql -U postgres

# 2. Create the database
CREATE DATABASE leave_management;

# 3. Exit psql
\q

# 4. Run the setup script
psql -U postgres -d leave_management -f create_database_postgresql.sql
```

### Option 2: Using pgAdmin

1. Open pgAdmin
2. Connect to your PostgreSQL server
3. Right-click on "Databases" → Create → Database
4. Name: `leave_management`
5. Right-click on `leave_management` → Query Tool
6. Open `create_database_postgresql.sql` file
7. Click Execute (F5)

### Option 3: Step-by-Step in psql

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE leave_management;

# Connect to the new database
\c leave_management

# Run the script
\i create_database_postgresql.sql
```

## Verification

After running the script, verify the setup:

```sql
-- Check if tables were created
\dt

-- Check row counts
SELECT 
    'users' as table_name, 
    COUNT(*) as row_count 
FROM users
UNION ALL
SELECT 'leave_requests', COUNT(*) FROM leave_requests
UNION ALL
SELECT 'otps', COUNT(*) FROM otps
UNION ALL
SELECT 'year_leave_count', COUNT(*) FROM year_leave_count;

-- Check indexes
SELECT tablename, indexname 
FROM pg_indexes 
WHERE schemaname = 'public' 
ORDER BY tablename, indexname;
```

## Environment Variables

Update your `.env` file:

```env
DB_HOST=localhost
DB_USER=postgres
DB_PASSWORD=your_postgres_password
DB_NAME=leave_management
DB_PORT=5432
```

## Troubleshooting

### Error: "database already exists"
```sql
DROP DATABASE IF EXISTS leave_management;
CREATE DATABASE leave_management;
```

### Error: "permission denied"
Make sure you're using a user with CREATE DATABASE privileges:
```sql
-- Connect as superuser
psql -U postgres

-- Or grant privileges
GRANT ALL PRIVILEGES ON DATABASE leave_management TO your_user;
```

### Error: "relation already exists"
The script includes `DROP TABLE IF EXISTS` statements, so it should handle existing tables. If you get this error, run:
```sql
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
GRANT ALL ON SCHEMA public TO postgres;
GRANT ALL ON SCHEMA public TO public;
```
Then run the script again.

## Default Admin Account

- **Username**: `admin`
- **Password**: Check your application's default password or reset it

## Automatic Cleanup Setup

To automatically clean up expired OTPs, you can use pg_cron (if installed):

```sql
-- Install pg_cron extension (requires superuser)
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Schedule cleanup jobs
SELECT cron.schedule(
    'delete-expired-otps', 
    '0 * * * *',  -- Every hour
    'SELECT cleanup_expired_otps();'
);

SELECT cron.schedule(
    'delete-used-otps', 
    '*/30 * * * *',  -- Every 30 minutes
    'SELECT cleanup_used_otps();'
);
```

Or use a system cron job:
```bash
# Add to crontab (crontab -e)
0 * * * * psql -U postgres -d leave_management -c "SELECT cleanup_expired_otps();"
*/30 * * * * psql -U postgres -d leave_management -c "SELECT cleanup_used_otps();"
```

## Next Steps

1. ✅ Database created
2. ✅ Schema loaded
3. ✅ Sample data inserted
4. ⏭️ Update your application's `.env` file
5. ⏭️ Test database connection: `GET /api/test-db`
6. ⏭️ Test login functionality

