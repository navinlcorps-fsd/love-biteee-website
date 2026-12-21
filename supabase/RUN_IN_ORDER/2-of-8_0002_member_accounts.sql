-- File 2 of 8 (0002_member_accounts). Paste all of this into Supabase, SQL Editor, New query, and press Run.
-- Wait for "Success" before running file 3.

-- Members: each order belongs to a signed-in user. Run after 0001.
alter table public.orders add column if not exists user_id uuid references auth.users(id) on delete set null;
create index if not exists orders_user_idx on public.orders (user_id, created_at desc);
-- A member can read only their own orders, and only once the plan is released (not drafts or plans still in review).
create policy own_orders on public.orders for select to authenticated using (user_id = auth.uid() and status in ('paid','approved','sent'));
