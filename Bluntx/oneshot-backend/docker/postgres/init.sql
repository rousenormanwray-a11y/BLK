-- Initialize ONESHOT Database
-- This file is executed when the PostgreSQL container starts for the first time

-- Create the main database (already created by POSTGRES_DB)
-- The database 'oneshot' is created automatically

-- Create any additional users or permissions if needed
-- For now, we'll use the default user created by POSTGRES_USER

-- Set timezone
SET timezone = 'UTC';

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Log successful initialization
DO $$
BEGIN
    RAISE NOTICE 'ONESHOT Database initialized successfully';
END $$;
