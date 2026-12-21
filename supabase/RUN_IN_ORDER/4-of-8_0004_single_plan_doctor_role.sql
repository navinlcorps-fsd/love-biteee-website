-- File 4 of 8 (0004_single_plan_doctor_role). Paste all of this into Supabase, SQL Editor, New query, and press Run.
-- Wait for "Success" before running file 5.

-- One plan (plan_key = 'plan'), every order reviewed before sending, and a doctor role.
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('dietitian','doctor','admin'));
create or replace function public.is_reviewer() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('dietitian','doctor','admin'));
$$;
alter table public.orders drop constraint if exists orders_plan_key_check;
alter table public.orders add constraint orders_plan_key_check check (plan_key in ('plan','starter','personal','plus'));
-- Target delivery: tier = 'standard' orders 6 to 12 hours, tier = 'review' (medical condition) 24 to 48 hours.
alter table public.orders add column if not exists due_at timestamptz;
alter table public.orders add column if not exists report_deadline timestamptz; -- sent_at + 7 days: free change window
