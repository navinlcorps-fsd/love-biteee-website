-- File 3 of 8 (0003_customer_reviews). Paste all of this into Supabase, SQL Editor, New query, and press Run.
-- Wait for "Success" before running file 4.

-- Customer reviews. Only a member with a released plan can post one (one per order), and nothing shows publicly until a reviewer approves it.
create table if not exists public.customer_reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  display_name text not null check (char_length(display_name) between 1 and 40),
  city text check (city is null or char_length(city) <= 40),
  rating smallint not null check (rating between 1 and 5),
  body text not null check (char_length(body) between 10 and 400),
  consent_public boolean not null check (consent_public),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  moderated_by uuid
);
create index if not exists customer_reviews_status_idx on public.customer_reviews (status, created_at desc);
alter table public.customer_reviews enable row level security;
-- No direct table access from the browser: reads and writes go through /api/reviews with the server key.
