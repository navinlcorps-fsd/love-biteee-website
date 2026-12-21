-- File 8 of 8 (0008_one_open_order_per_member). Paste all of this into Supabase, SQL Editor, New query, and press Run.
-- This is the last file. When it says "Success", tell Claude so the database can be checked.

-- Step 2. Run after step 1 (RUN_IN_SQL_EDITOR_0007_step1.sql) has succeeded.
-- One unpaid (draft) order per member. A second payable order for the same person is what let someone pay twice.
-- Older unpaid drafts are marked expired first (only ones with no payment on them), keeping the newest.
update public.orders o set status = 'expired'
 where o.status = 'draft' and o.razorpay_payment_id is null and o.user_id is not null
   and o.id <> (select o2.id from public.orders o2 where o2.user_id = o.user_id and o2.status = 'draft' order by o2.created_at desc limit 1);
create unique index if not exists orders_one_draft_per_member on public.orders (user_id) where status = 'draft' and user_id is not null;

-- Idempotency key: the same key from the same member always means the same order.
alter table public.orders add column if not exists idem_key text;
create unique index if not exists orders_member_idem_key on public.orders (user_id, idem_key) where idem_key is not null;
