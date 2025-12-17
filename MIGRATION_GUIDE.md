# MySQL to PostgreSQL Migration Guide

This document outlines the changes made to convert the Leave Management System from MySQL to PostgreSQL.

## Changes Made

### 1. Dependencies
- **Removed**: `mysql` and `mysql2` packages
- **Added**: `pg` (node-postgres) package

### 2. Database Connection (`lib/db.js`)
- Changed from `mysql2/promise` to `pg` (PostgreSQL)
- Updated connection configuration:
  - Default port changed from 3306 (MySQL) to 5432 (PostgreSQL)
  - Default user changed from `root` to `postgres`
- Added placeholder conversion helper (`?` → `$1, $2, etc.`)
- Updated result handling (MySQL returns arrays, PostgreSQL returns objects with `.rows`)

### 3. SQL Syntax Changes

#### Placeholders
- **MySQL**: `?` (positional)
- **PostgreSQL**: `$1, $2, $3...` (numbered)

#### Boolean Values
- **MySQL**: `0` or `1` (tinyint)
- **PostgreSQL**: `false` or `true` (BOOLEAN)

#### Date Functions
- **MySQL**: `YEAR(date)` → **PostgreSQL**: `EXTRACT(YEAR FROM date)`
- **MySQL**: `DATEDIFF(end_date, start_date)` → **PostgreSQL**: `(end_date - start_date)`

#### String Quoting
- **MySQL**: Double quotes `"pending"` or single quotes `'pending'`
- **PostgreSQL**: Single quotes `'Pending'` (double quotes are for identifiers)

#### Result Handling
- **MySQL**: `result.affectedRows` → **PostgreSQL**: `result.rowCount`
- **MySQL**: `result.insertId` → **PostgreSQL**: `result.rows[0].id` (using RETURNING clause)

### 4. Schema Changes

#### Data Types
- `AUTO_INCREMENT` → `SERIAL` or `GENERATED ALWAYS AS IDENTITY`
- `tinyint(1)` → `BOOLEAN`
- `enum()` → `CHECK` constraint or PostgreSQL `ENUM` type
- `ENGINE=MyISAM` → Removed (not applicable in PostgreSQL)

#### Identifiers
- Backticks `` ` `` → Double quotes `"` (only when necessary, usually not needed)

### 5. Files Updated

#### Core Files
- `package.json` - Updated dependencies
- `lib/db.js` - Complete rewrite for PostgreSQL
- `leave_management_postgresql.sql` - New PostgreSQL schema file

#### API Files (Partially Updated)
- `pages/api/login.js`
- `pages/api/register.js`
- `pages/api/generate_otp.js`
- `pages/api/getLeaveRequests.js`
- `pages/api/SupervisorGetLeaveRequests.js`
- `pages/api/leave-stats.js`
- `pages/api/leave-api.js`
- `pages/api/leave-request.js`
- `pages/api/test-db.js`
- `pages/api/apply-leave.js`
- `pages/api/getLeaveCount.js`
- `pages/api/send-email.js`
- `pages/api/change-password.js`
- `pages/api/updateLeaveStatus.js`
- `pages/api/withdraw-leave.js`
- `pages/api/user.js`

### 6. Remaining Files to Update

The following files still need to be updated to use PostgreSQL syntax:

- `pages/api/employeesBySupervisor.js`
- `pages/api/department_leave_requests.js`
- `pages/api/supervisor-leave-requests.js`
- `pages/api/leaves.js`
- `pages/api/otps.js`
- `pages/api/leave-requests.js`
- `pages/api/users/update.js`
- `pages/api/users/delete.js`
- `pages/api/admin_leave_trends.js`
- `pages/api/previous-leave-balance.js`
- `pages/api/reports/*.js` (all report files)
- `pages/api/leave-trends.js`
- `pages/api/leave-data.js`
- `pages/api/admin_update_leave_status.js`
- `pages/api/otp-login.js`
- `pages/api/UserSupervisor.js`
- `pages/api/users-without-supervisors.js`
- `pages/api/getAllUsers.js`
- `pages/api/supervisors.js`
- `pages/api/assign-supervisor.js`
- `pages/api/auto-approve-reject.js`

## Conversion Pattern

For each remaining file, follow this pattern:

1. **Placeholders**: Convert `?` to `$1, $2, $3...`
2. **Booleans**: Convert `0`/`1` to `false`/`true`
3. **Date Functions**: Convert `YEAR(date)` to `EXTRACT(YEAR FROM date)`
4. **DATEDIFF**: Convert `DATEDIFF(end_date, start_date)` to `(end_date - start_date)`
5. **String Quotes**: Ensure single quotes for string literals
6. **Result Access**: Change `result[0]` to `result.rows[0]` or use the helper functions

## Environment Variables

Update your `.env` file:

```env
DB_HOST=localhost
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=leave_management
DB_PORT=5432
```

## Database Setup

1. Install PostgreSQL (if not already installed)
2. Create the database:
   ```sql
   CREATE DATABASE leave_management;
   ```
3. Run the schema file:
   ```bash
   psql -U postgres -d leave_management -f leave_management_postgresql.sql
   ```

## Testing

After migration:
1. Test database connection: `GET /api/test-db`
2. Test login functionality
3. Test leave request creation
4. Test all CRUD operations

## Notes

- PostgreSQL is case-sensitive for identifiers. Use double quotes if you need to preserve case.
- PostgreSQL uses `SERIAL` for auto-incrementing IDs, which automatically creates sequences.
- The `lib/db.js` helper functions handle most of the conversion automatically, but you may need to update some queries manually.
- Some MySQL-specific features (like events) need to be replaced with PostgreSQL equivalents (like pg_cron extension or external cron jobs).

