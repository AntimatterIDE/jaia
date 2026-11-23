-- JAIA Health admin schema.
-- Run this once in the Supabase SQL editor (or via the Supabase CLI).
-- Then create an Auth user (Authentication → Users → Add user) whose email
-- matches ADMIN_EMAILS in the app environment.
--
-- The Next.js server writes leads and drafts with the service role key.
-- The anon key can only read published journal entries and public site copy.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  last_name text not null,
  work_email text not null,
  organization text not null,
  role text not null,
  service text,
  message text not null,
  source text not null default 'contact' check (source in ('contact', 'chat')),
  status text not null default 'new' check (status in ('new', 'in_review', 'contacted', 'closed')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.journal_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  status text not null default 'draft' check (status in ('draft', 'published')),
  category text not null,
  title text not null,
  excerpt text not null,
  dek text not null default '',
  sections jsonb not null default '[]'::jsonb,
  cover_image text not null default '',
  cover_alt text not null default '',
  caption text not null default '',
  author_name text not null default 'JAIA Health',
  author_role text not null default 'JAIA Health',
  published_at timestamptz,
  source_prompt text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_copy (
  key text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

drop trigger if exists leads_set_updated_at on public.leads;
create trigger leads_set_updated_at
before update on public.leads
for each row execute function public.set_updated_at();

drop trigger if exists journal_posts_set_updated_at on public.journal_posts;
create trigger journal_posts_set_updated_at
before update on public.journal_posts
for each row execute function public.set_updated_at();

drop trigger if exists site_copy_set_updated_at on public.site_copy;
create trigger site_copy_set_updated_at
before update on public.site_copy
for each row execute function public.set_updated_at();

create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_status_idx on public.leads (status);
create index if not exists journal_posts_published_idx
  on public.journal_posts (published_at desc)
  where status = 'published';

alter table public.leads enable row level security;
alter table public.journal_posts enable row level security;
alter table public.site_copy enable row level security;

drop policy if exists "public read published journal" on public.journal_posts;
create policy "public read published journal"
  on public.journal_posts
  for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists "public read site copy" on public.site_copy;
create policy "public read site copy"
  on public.site_copy
  for select
  to anon, authenticated
  using (true);

grant select on public.journal_posts to anon, authenticated;
grant select on public.site_copy to anon, authenticated;

-- The Data API does not grant new tables to service_role. The admin writes
-- with that role, and it bypasses row level security.
grant select, insert, update, delete on public.leads to service_role;
grant select, insert, update, delete on public.journal_posts to service_role;
grant select, insert, update, delete on public.site_copy to service_role;
