-- File 7 of 8 (0007_order_status_expired). Paste all of this into Supabase, SQL Editor, New query, and press Run.
-- Wait for "Success" before running file 8.
-- Run this one ON ITS OWN. File 8 fails if it runs in the same query as this file.

-- Step 1. Run this on its own, before 0008. A new enum value cannot be used in the same run that adds it.
alter type public.order_status add value if not exists 'expired';
