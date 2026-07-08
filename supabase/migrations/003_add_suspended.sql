-- Add is_suspended column to users table if missing
ALTER TABLE users ADD COLUMN is_suspended BOOLEAN DEFAULT false;
