-- ============================================================================
-- PostgreSQL Database Setup Script for Leave Management System
-- ============================================================================
-- This script creates the complete database schema and initial data
-- Run this script in PostgreSQL (psql, pgAdmin, or any PostgreSQL client)
--
-- Usage:
--   1. Connect to PostgreSQL: psql -U postgres
--   2. Create database: CREATE DATABASE leave_management;
--   3. Connect to database: \c leave_management
--   4. Run this script: \i create_database_postgresql.sql
--   OR run directly: psql -U postgres -d leave_management -f create_database_postgresql.sql
-- ============================================================================

-- Start transaction for safety
BEGIN;

-- ============================================================================
-- STEP 1: Drop existing objects (if they exist)
-- ============================================================================
-- Drop views first
DROP VIEW IF EXISTS valid_otps CASCADE;

-- Drop tables in reverse order of dependencies
DROP TABLE IF EXISTS year_leave_count CASCADE;
DROP TABLE IF EXISTS leave_monthly_summary CASCADE;
DROP TABLE IF EXISTS leave_requests CASCADE;
DROP TABLE IF EXISTS otps CASCADE;
DROP TABLE IF EXISTS self_assessments CASCADE;
DROP TABLE IF EXISTS supervisor_reviews CASCADE;
DROP TABLE IF EXISTS appraisal_periods CASCADE;
DROP TABLE IF EXISTS employees CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ============================================================================
-- STEP 2: Create Tables
-- ============================================================================

-- Users table - stores all system users (employees, admins, supervisors)
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    fullname VARCHAR(255),
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    status VARCHAR(20) DEFAULT 'user' CHECK (status IN ('user', 'admin', 'supervisor')),
    eimail VARCHAR(255),
    join_date DATE,
    department VARCHAR(100) CHECK (department IN (
        'none', 'management', 'claims', 'underwriting', 'ict', 
        'finance & administration', 'operations', 'hr', 'marketing', 
        'business development', 'legal', 'sales', 'customer service', 
        'procurement', 'product management', 'project management', 'data analysis'
    )),
    supervisor VARCHAR(255) NOT NULL DEFAULT '',
    must_change_password BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Appraisal periods table
CREATE TABLE appraisal_periods (
    id SERIAL PRIMARY KEY,
    period_name VARCHAR(100),
    start_date DATE,
    end_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Employees table (legacy/backup table)
CREATE TABLE employees (
    id SERIAL PRIMARY KEY,
    employee_id VARCHAR(100),
    name VARCHAR(255),
    department VARCHAR(100),
    supervisor_id INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Leave monthly summary table
CREATE TABLE leave_monthly_summary (
    id SERIAL PRIMARY KEY,
    employee_id VARCHAR(255),
    leave_type VARCHAR(50),
    month_year VARCHAR(7),
    total_days FLOAT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Leave requests table - main table for leave applications
CREATE TABLE leave_requests (
    id SERIAL PRIMARY KEY,
    employee_id VARCHAR(100) NOT NULL,
    fullname VARCHAR(255) NOT NULL,
    department VARCHAR(255) NOT NULL,
    leave_state VARCHAR(255) NOT NULL CHECK (leave_state IN ('apply', 'pre-plan')),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    leave_type VARCHAR(50),
    reason TEXT,
    status VARCHAR(20) DEFAULT 'Pending' CHECK (status IN ('Pending', 'Pre-Planned', 'Approved', 'Rejected')),
    preplan_note VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT check_dates CHECK (end_date >= start_date)
);

-- OTPs table - stores one-time passwords for leave approvals
CREATE TABLE otps (
    id SERIAL PRIMARY KEY,
    employee_id VARCHAR(100),
    otp VARCHAR(20) UNIQUE NOT NULL,
    supervisor VARCHAR(255) NOT NULL,
    is_used BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    used_at TIMESTAMP,
    is_universal BOOLEAN DEFAULT false
);

-- Self assessments table
CREATE TABLE self_assessments (
    id SERIAL PRIMARY KEY,
    employee_id VARCHAR(100),
    period_id INTEGER,
    assessment_text TEXT,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Supervisor reviews table
CREATE TABLE supervisor_reviews (
    id SERIAL PRIMARY KEY,
    employee_id VARCHAR(100),
    period_id INTEGER,
    review_text TEXT,
    score INTEGER,
    reviewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Year leave count table - tracks leave balances per user per year
CREATE TABLE year_leave_count (
    id SERIAL PRIMARY KEY,
    date DATE NOT NULL,
    username VARCHAR(100) NOT NULL,
    leave_count DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    last_updated DATE NOT NULL,
    year INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_user_year UNIQUE(username, year),
    CONSTRAINT check_year CHECK (year >= 2000 AND year <= 2100),
    CONSTRAINT check_leave_count CHECK (leave_count >= 0)
);

-- ============================================================================
-- STEP 3: Create Indexes for Performance
-- ============================================================================

-- Users table indexes
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(eimail);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_department ON users(department);

-- Leave requests indexes
CREATE INDEX idx_leave_requests_employee_id ON leave_requests(employee_id);
CREATE INDEX idx_leave_requests_status ON leave_requests(status);
CREATE INDEX idx_leave_requests_dates ON leave_requests(start_date, end_date);
CREATE INDEX idx_leave_requests_department ON leave_requests(department);
CREATE INDEX idx_leave_requests_created_at ON leave_requests(created_at);

-- OTPs indexes
CREATE INDEX idx_otps_otp ON otps(otp);
CREATE INDEX idx_otps_created_at ON otps(created_at);
CREATE INDEX idx_otps_is_used ON otps(is_used);
CREATE INDEX idx_otps_employee_id ON otps(employee_id);

-- Year leave count indexes
CREATE INDEX idx_year_leave_count_username_year ON year_leave_count(username, year);
CREATE INDEX idx_year_leave_count_year ON year_leave_count(year);

-- ============================================================================
-- STEP 4: Create Views
-- ============================================================================

-- View for valid OTPs (created within last hour and not used)
CREATE OR REPLACE VIEW valid_otps AS
SELECT 
    id, 
    employee_id,
    otp, 
    supervisor, 
    is_used, 
    created_at, 
    used_at, 
    is_universal
FROM otps
WHERE created_at >= NOW() - INTERVAL '1 hour'
AND is_used = false;

-- ============================================================================
-- STEP 5: Insert Initial Data
-- ============================================================================

-- Insert users
INSERT INTO users (fullname, username, password, status, eimail, join_date, department, supervisor) VALUES
('Admin', 'admin', '$2a$12$OSVRgbCM/m6b72BCs2KKBebSvU6LcWrqJrgJqln7gTZKHXfgnXQX6', 'admin', 'admin@birdviewinsurance.com', '2025-01-06', 'operations', ''),
('DennisGikuma Irungu', 'bml015', '$2b$10$QZwHENOcNqtoFaqnzc6Wx.ZFOCXcQy69GNFzHGwuto00jlz9PwKza', 'user', 'dgikuma@birdviewinsurance.com', '2025-02-17', 'ict', 'DennisGikuma Irungu'),
('Mary Mundia', 'bml005', '$2b$10$TqGbUfjfmNJ3zGzD3ukcz.mK2FBYcRNgOoRP.bHWK5UHzVvle8d/i', 'user', 'Mmundia@birdviewinsurance.com', '2025-01-06', 'finance & administration', 'James Irungu Kimani'),
('Anida Kimtai', 'bml007', '$2b$10$MDTjRYs5ZdtkgLMLuv0sBeAeVxsMXU9teliZj5NM344sxtXOst45i', 'user', 'akimtai@birdviewinsurance.com', '2025-01-06', 'business development', 'James Irungu Kimani'),
('Patrick Kihuria', 'bml006', '$2b$10$IIl3XSGUBLn5widmuW3T9uREtsXHReQt/P4mBnGy6kUFbF8cjXeyy', 'user', 'pkihuria@birdviewinsurance.com', '2025-01-06', 'underwriting', 'James Irungu Kimani'),
('James Obare', 'bml008', '$2b$10$GkJDwz.ecV/io2RKcjegwebOT9ixeAp7osmFAqQUHXS4HCXiCck1C', 'user', 'jnyakundi@birdviewinsurance.com', '2025-01-06', 'hr', 'James Irungu Kimani'),
('Cyril Mugadhi', 'bml014', '$2b$10$K8vvQcHm90/UEA8M8Igd/uGOcMHP0fXFscchKjN3nmLIE4ZfmqG3C', 'user', 'cyril@birdviewinsurance.com', '2025-02-03', 'customer service', 'Patrick Kihuria'),
('James Irungu Kimani', 'bml002', '$2a$12$1CPTn2qFK6IudQ8PTkrrveDKgAxD.AUklK8Yb5z.raGlnlVFuYu4G', 'user', 'jkimani@birdviewinsurance.com', '2025-01-06', 'management', 'James Irungu Kimani'),
('Priscillah Kinuthia', 'bml013', '$2a$12$OSVRgbCM/m6b72BCs2KKBebSvU6LcWrqJrgJqln7gTZKHXfgnXQX6', 'user', 'pkinuthia@birdviewinsurance.com', '2025-02-03', 'business development', ''),
('Rivola Maroko', 'bml011', '$2b$10$IOGSkQQ30HASbkBXeq/O8emasqxpBMb2sELJlInXEB4PA9RSj995.', 'user', 'rmaroko@birdviewinsurance.com', '2025-02-03', 'customer service', ''),
('Obed Menjeri', 'bml009', '$2b$10$0T9YeRz4.eO/q7gFXH7x2OU5nTug4GnG4ZOWMs.omMaASgR0VInwq', 'user', 'omenjeri@birdviewinsurance.com', '2025-01-06', 'business development', 'James Irungu Kimani'),
('Diana Moraa Kangwana', 'bml012', '$2b$10$esOryfxSH5fJ8LVdLdK4YOB7yQXEd3FxfAC5fTCUopneqoG/W2orC', 'user', 'kdiana@birdviewinsurance.com', '2025-02-03', 'finance & administration', 'Mary Mundia'),
('Faith Mwende', 'bml004', '$2b$10$F9M8fExlPWNPSTp2ikoXk.OVSpwUBONn/SyLymlieTSxT5p0nJ9ba', 'user', 'Fmwende@birdviewinsurance.com', '2025-01-06', 'finance & administration', 'Mary Mundia'),
('Mercy Andaro', 'bml010', '$2b$10$xnt2qoVJYYOXNy6qyZbVOe8HUhmNdoGTLBnR6mTyc3JZ94xJECotK', 'user', 'Mandaro@birdviewinsurance.com', '2025-01-06', 'claims', 'James Irungu Kimani'),
('Josephine Gatwiri', 'bml017', '$2b$10$gLFGTgdkHOTrUvuwwhyEieQBz5/2wFpJHs0c4C/iqeFVdxwHfV.Wa', 'user', 'Jgatwiri@birdviewinsurance.com', '2025-02-03', 'business development', 'Obed Menjeri'),
('Gideon Wandabi', 'bml016', '$2b$10$R4IujjL3DgWTv8OTjJUTkeXJnN0R70LiadKaHjBfjnEQrGm7NUScW', 'user', 'gwandabi@birdviewinsurance.com', '2025-05-01', 'ict', 'Anida Kimtai'),
('Fabian Boera', 'bml018', '$2b$10$80Ryxbauj5K0Yb1jL7ScWeETy3Ep3mY6ZcYm5ZO6z9r9YA5/GAOW.', 'user', 'Fboera@birdviewinsurance.com', '2025-05-01', 'marketing', 'Mary Kiraguri'),
('Ann Kinaynjui', 'bml019', '$2b$10$ydmcSC641uVE1rhbNzc0cOHEJEvgy4MUxe4tzowiVatIO9uYOgNzq', 'user', 'Akinyanjui@birdviewinsurance.com', '2025-05-01', 'business development', 'James Irungu Kimani'),
('Mary Kiraguri', 'bml020', '$2b$10$XQDpn9bEIu.M82o2PERtkeVyxERlwJr8qvroAKe/P.cO.E3gboCyy', 'user', 'Mkiraguri@birdviewinsurance.com', '2025-03-03', 'marketing', 'James Irungu Kimani');

-- Insert sample leave requests
INSERT INTO leave_requests (employee_id, fullname, department, leave_state, start_date, end_date, leave_type, status, preplan_note) VALUES
('bml015', 'DennisGikuma Irungu', 'ict', 'pre-plan', '2025-11-11', '2025-11-12', 'Annual Leave', 'Pre-Planned', 'Resting Days'),
('bml015', 'DennisGikuma Irungu', 'ict', 'pre-plan', '2025-10-16', '2025-10-16', 'Annual Leave', 'Pre-Planned', 'Resting Days'),
('bml015', 'DennisGikuma Irungu', 'ict', 'pre-plan', '2025-09-17', '2025-09-17', 'Annual Leave', 'Pre-Planned', 'Resting Days'),
('bml015', 'DennisGikuma Irungu', 'ict', 'pre-plan', '2025-07-15', '2025-07-16', 'Annual Leave', 'Pre-Planned', 'Resting Days'),
('bml015', 'DennisGikuma Irungu', 'ict', 'apply', '2025-07-23', '2025-07-25', 'Annual Leave', 'Pending', NULL),
('bml012', 'Diana Moraa Kangwana', 'finance & administration', 'pre-plan', '2025-06-10', '2025-06-10', 'Annual Leave', 'Pre-Planned', 'Personal Days'),
('bml012', 'Diana Moraa Kangwana', 'finance & administration', 'pre-plan', '2025-08-12', '2025-08-13', 'Annual Leave', 'Pre-Planned', 'Personal Days'),
('bml012', 'Diana Moraa Kangwana', 'finance & administration', 'pre-plan', '2025-10-16', '2025-10-16', 'Annual Leave', 'Pre-Planned', 'Personal Days'),
('bml015', 'DennisGikuma Irungu', 'ict', 'apply', '2025-06-11', '2025-06-11', 'Study Leave', 'Pending', NULL);

-- Insert sample OTPs
INSERT INTO otps (employee_id, otp, supervisor, is_used, created_at, used_at, is_universal) VALUES
('bml005', '439022', 'Mary Mundia', false, '2025-05-28 15:18:12', NULL, false),
('bml016', '505816', 'Gideon Wandabi', false, '2025-05-28 12:55:04', NULL, false),
('bml016', '351880', 'Gideon Wandabi', false, '2025-05-28 14:07:48', NULL, false),
('bml016', '891685', 'Gideon Wandabi', false, '2025-05-28 14:29:15', NULL, false);

-- Insert sample year_leave_count
INSERT INTO year_leave_count (date, username, leave_count, last_updated, year) VALUES
('2025-02-02', 'bml012', 3.00, '2025-05-28', 2025),
('2025-01-05', 'admin', 8.75, '2025-05-28', 2025),
('2025-02-16', 'bml015', 5.06, '2025-05-29', 2025);

-- ============================================================================
-- STEP 6: Create Functions (Optional - for automatic cleanup)
-- ============================================================================

-- Function to clean up expired OTPs (older than 1 day)
CREATE OR REPLACE FUNCTION cleanup_expired_otps()
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    DELETE FROM otps 
    WHERE created_at < NOW() - INTERVAL '1 day';
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- Function to clean up used OTPs
CREATE OR REPLACE FUNCTION cleanup_used_otps()
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    DELETE FROM otps 
    WHERE is_used = true;
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- STEP 7: Grant Permissions (if needed)
-- ============================================================================
-- Uncomment and modify as needed for your user
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO your_user;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO your_user;

-- ============================================================================
-- STEP 8: Commit Transaction
-- ============================================================================
COMMIT;

-- ============================================================================
-- Verification Queries (Run these to verify the setup)
-- ============================================================================

-- Check table counts
SELECT 
    'users' as table_name, 
    COUNT(*) as row_count 
FROM users
UNION ALL
SELECT 
    'leave_requests', 
    COUNT(*) 
FROM leave_requests
UNION ALL
SELECT 
    'otps', 
    COUNT(*) 
FROM otps
UNION ALL
SELECT 
    'year_leave_count', 
    COUNT(*) 
FROM year_leave_count;

-- Check indexes
SELECT 
    tablename, 
    indexname 
FROM pg_indexes 
WHERE schemaname = 'public' 
ORDER BY tablename, indexname;

-- ============================================================================
-- NOTES:
-- ============================================================================
-- 1. To set up automatic cleanup of OTPs, you can:
--    a) Use pg_cron extension (if installed):
--       SELECT cron.schedule('delete-expired-otps', '0 * * * *', 
--                            'SELECT cleanup_expired_otps();');
--       SELECT cron.schedule('delete-used-otps', '*/30 * * * *', 
--                            'SELECT cleanup_used_otps();');
--
--    b) Or set up a cron job on your server:
--       0 * * * * psql -U postgres -d leave_management -c "SELECT cleanup_expired_otps();"
--       */30 * * * * psql -U postgres -d leave_management -c "SELECT cleanup_used_otps();"
--
-- 2. Default admin credentials:
--    Username: admin
--    Password: (check your application's default password)
--
-- 3. All timestamps are in UTC by default. Adjust timezone if needed:
--    SET timezone = 'Africa/Nairobi'; -- or your preferred timezone
-- ============================================================================

