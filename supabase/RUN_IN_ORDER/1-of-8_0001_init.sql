-- File 1 of 8 (0001_init). Paste all of this into Supabase, SQL Editor, New query, and press Run.
-- Wait for "Success" before running file 2.

-- Love biteee schema. Run in the Supabase SQL editor (or `supabase db push`).
-- All tables have row-level security ON. The website functions use the service-role key (server only);
-- the browser never reads these tables except dietitians through the policies below.

create extension if not exists pgcrypto;

create type public.order_status as enum ('draft','paid','in_review','approved','sent','failed');

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 60),
  phone text not null check (phone ~ '^[6-9][0-9]{9}$'),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$'),
  created_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  plan_key text not null check (plan_key in ('starter','personal','plus')),
  amount_inr integer not null check (amount_inr > 0),
  status public.order_status not null default 'draft',
  tier text not null check (tier in ('auto','review')),
  reasons jsonb not null default '[]',
  profile jsonb not null,            -- health and body details, no contact info
  plan_json jsonb,                   -- the built plan (computed in code)
  tips jsonb,
  razorpay_order_id text unique,
  razorpay_payment_id text unique,   -- unique: a payment can only be applied once
  reviewer_notes text,
  reviewed_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  sent_at timestamptz
);
create index orders_status_created_idx on public.orders (status, created_at);
create index orders_customer_idx on public.orders (customer_id);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('dietitian','admin'))
);

create table public.audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor text not null,
  action text not null,
  target text,
  meta jsonb not null default '{}'
);

create table public.privacy_requests (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  kind text not null check (kind in ('access','delete','correct')),
  details text,
  status text not null default 'open' check (status in ('open','done')),
  created_at timestamptz not null default now()
);

create table public.rate_limits (
  key text not null,
  window_start timestamptz not null,
  hits integer not null default 1,
  primary key (key, window_start)
);

-- Rate limiting: true = allowed. Fixed windows, cheap and good enough for a form.
create or replace function public.hit_rate_limit(p_key text, p_max integer, p_window_seconds integer)
returns boolean language plpgsql security definer set search_path = public as $$
declare w timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
        h integer;
begin
  insert into rate_limits(key, window_start, hits) values (p_key, w, 1)
  on conflict (key, window_start) do update set hits = rate_limits.hits + 1
  returning hits into h;
  delete from rate_limits where window_start < now() - interval '1 day';
  return h <= p_max;
end $$;
revoke all on function public.hit_rate_limit(text, integer, integer) from public, anon, authenticated;

-- Row-level security
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.profiles enable row level security;
alter table public.audit_log enable row level security;
alter table public.privacy_requests enable row level security;
alter table public.rate_limits enable row level security;

create or replace function public.is_reviewer() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('dietitian','admin'));
$$;

-- Reviewers can read orders and customers that are waiting for review, and nothing else.
create policy reviewers_read_orders on public.orders for select to authenticated using (public.is_reviewer() and status in ('in_review','approved','sent'));
create policy reviewers_read_customers on public.customers for select to authenticated using (public.is_reviewer() and exists (select 1 from public.orders o where o.customer_id = customers.id and o.status in ('in_review','approved','sent')));
create policy read_own_profile on public.profiles for select to authenticated using (id = auth.uid());
-- audit_log, privacy_requests, rate_limits: no policies, so only the service role can touch them.

-- Retention: remove orders and customers older than 12 months. Schedule with pg_cron or run monthly.
create or replace function public.purge_old_data() returns void language sql security definer set search_path = public as $$
  delete from public.customers c where c.created_at < now() - interval '12 months';
$$;
revoke all on function public.purge_old_data() from public, anon, authenticated;

-- Make a reviewer (replace the id with the auth user id after they sign up):
-- insert into public.profiles (id, role) values ('00000000-0000-0000-0000-000000000000', 'dietitian');
