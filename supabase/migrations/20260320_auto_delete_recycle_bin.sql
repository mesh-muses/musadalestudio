-- 1. Create the Cleanup Function
-- This function runs a DELETE query on projects where deleted_at is older than 30 days.
CREATE OR REPLACE FUNCTION public.cleanup_expired_recycle_bin()
RETURNS void AS $$
BEGIN
    DELETE FROM projects
    WHERE deleted_at IS NOT NULL
      AND deleted_at < (NOW() - INTERVAL '30 days');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Schedule the Function via pg_cron
-- Requirements: 
-- You MUST enable the "pg_cron" extension in your Supabase Dashboard first!
-- Go to: Database -> Extensions -> Search "pg_cron" -> Toggle ON.

-- Schedule to run daily at midnight
SELECT cron.schedule(
    'cleanup-expired-recycle-bin-daily', -- Job name
    '0 0 * * *',                         -- Cron Schedule (Midnight daily)
    'SELECT public.cleanup_expired_recycle_bin();'
);
