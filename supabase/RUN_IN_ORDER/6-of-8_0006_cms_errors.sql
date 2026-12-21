-- File 6 of 8 (0006_cms_errors). Paste all of this into Supabase, SQL Editor, New query, and press Run.
-- Wait for "Success" before running file 7.

-- Content editor (CMS): site settings, page text and photo replacements, blog posts, and an error log.
-- Everything is reached only through the server (service-role key). Row level security is on with no policies,
-- so the public anon key can read nothing from these tables directly.

create table if not exists public.site_settings (
  id text primary key,                       -- price, change_price, delivery_std, delivery_review, banner, faq_extra
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by text
);

-- A replacement for one piece of page text or one photo. "id" is the original text or the original image path.
create table if not exists public.site_content (
  id text primary key,
  replacement text not null,
  kind text not null default 'text' check (kind in ('text', 'image')),
  updated_at timestamptz not null default now(),
  updated_by text
);

create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  excerpt text not null default '',
  body text not null default '',
  cover_url text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  author text
);
create index if not exists blog_posts_status_pub_idx on public.blog_posts (status, published_at desc);

create table if not exists public.error_log (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  source text not null,                      -- api, browser, ...
  message text not null,
  stack text,
  url text,
  ua text
);
create index if not exists error_log_created_idx on public.error_log (created_at desc);

alter table public.site_settings enable row level security;
alter table public.site_content enable row level security;
alter table public.blog_posts enable row level security;
alter table public.error_log enable row level security;

-- Public bucket for photos uploaded in the content editor. Only the server (service role) can write to it.
insert into storage.buckets (id, name, public) values ('site-media', 'site-media', true) on conflict (id) do nothing;
