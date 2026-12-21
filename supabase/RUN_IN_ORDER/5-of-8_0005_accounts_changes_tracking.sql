-- File 5 of 8 (0005_accounts_changes_tracking). Paste all of this into Supabase, SQL Editor, New query, and press Run.
-- Wait for "Success" before running file 6.

-- Change requests (free report within 7 days, or paid 99 change / new plan) and progress tracking.
alter table public.orders add column if not exists sent_at timestamptz;
create table if not exists public.change_requests (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('report','paid_change','new_plan')),
  message text not null default '',
  amount_inr int not null default 0,
  razorpay_order_id text,
  status text not null default 'open' check (status in ('awaiting_payment','open','done','rejected')),
  reviewer_notes text,
  created_at timestamptz not null default now(),
  done_at timestamptz
);
create index if not exists change_requests_user_idx on public.change_requests (user_id, created_at desc);
create index if not exists change_requests_status_idx on public.change_requests (status, created_at);
create table if not exists public.progress_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  order_id uuid references public.orders(id) on delete set null,
  day date not null default current_date,
  weight_kg numeric(5,1),
  followed_pct int check (followed_pct between 0 and 100),
  note text,
  unique (user_id, day)
);
-- Only the server (service role) touches these. No policies on purpose.
alter table public.change_requests enable row level security;
alter table public.progress_logs enable row level security;
