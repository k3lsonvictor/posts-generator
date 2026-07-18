-- SQL Migration to add 'plan_active' column to the 'profiles' table
-- Run this in your Supabase SQL Editor

ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS plan_active BOOLEAN DEFAULT TRUE;

-- Optional: Comment on the column to explain its purpose
COMMENT ON COLUMN profiles.plan_active IS 'Indicates if the user subscription plan is active or inactive';
