-- Step 1. Run this on its own, before 0008. A new enum value cannot be used in the same run that adds it.
alter type public.order_status add value if not exists 'expired';
