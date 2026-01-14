-- Cleanup Script: Remove old English schema tables
-- WARNING: Only run this after confirming the migration was successful
-- and you have backed up your data

-- This script will drop the old tables
-- Uncomment the lines below only when you're ready to remove the old schema

/*
BEGIN;

-- Drop old tables in reverse dependency order
DROP TABLE IF EXISTS blood_assignments CASCADE;
DROP TABLE IF EXISTS emergency_alerts CASCADE;
DROP TABLE IF EXISTS blood_requests CASCADE;
DROP TABLE IF EXISTS blood_units CASCADE;
DROP TABLE IF EXISTS donations CASCADE;
DROP TABLE IF EXISTS donors CASCADE;
DROP TABLE IF EXISTS patients CASCADE;
DROP TABLE IF EXISTS hospital_staff CASCADE;
DROP TABLE IF EXISTS hospitals CASCADE;
DROP TABLE IF EXISTS blood_banks CASCADE;
DROP TABLE IF EXISTS blood_types CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Drop old functions if they exist
DROP FUNCTION IF EXISTS check_donor_eligibility(uuid);
DROP FUNCTION IF EXISTS calculate_next_eligible_date(uuid);

COMMIT;

SELECT 'Old schema cleanup completed' as status;
*/

-- For now, just show what would be dropped
SELECT 
    'Tables that would be dropped:' as info,
    table_name
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN (
    'blood_assignments', 'emergency_alerts', 'blood_requests', 
    'blood_units', 'donations', 'donors', 'patients', 
    'hospital_staff', 'hospitals', 'blood_banks', 
    'blood_types', 'users'
)
ORDER BY table_name;
