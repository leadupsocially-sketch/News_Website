-- =============================================================================
-- Lead Up Socially Focus — Stage 2 Database Schema & Security Policies
-- Run inside Supabase SQL Editor (Dashboard -> SQL Editor -> New query)
-- =============================================================================

-- 1. Roles enum & Profiles table
do $$ begin
  create type public.user_role as enum ('editor', 'reporter');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.article_status as enum ('draft', 'scheduled', 'published');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default 'Newsroom Reporter',
  role public.user_role not null default 'reporter',
  beat text not null default 'General Assignment',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Articles table
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  headline text not null,
  deck text not null,
  category text not null check (category in (
    'local', 'national', 'world', 'politics', 'social-issues', 'sports', 'entertainment'
  )),
  tags text[] not null default '{}',
  author_id uuid references public.profiles (id) on delete set null,
  author_name text not null,
  author_role text not null default 'Reporter',
  author_beat text not null default 'Newsroom',
  location text not null default 'New Delhi',
  body text[] not null default '{}',
  pull_quote text,
  image_url text,
  image_caption text,
  image_credit text,
  youtube_url text,
  status public.article_status not null default 'draft',
  scheduled_at timestamptz,
  published_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  read_time_minutes int not null default 3 check (read_time_minutes >= 1),
  is_breaking boolean not null default false,
  is_lead boolean not null default false,
  is_secondary boolean not null default false,
  is_brief boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists articles_status_published_idx
  on public.articles (status, published_at desc);
create index if not exists articles_category_idx
  on public.articles (category, published_at desc);
create index if not exists articles_breaking_idx
  on public.articles (is_breaking) where is_breaking = true;

-- 3. Enquiries table (Contact, Advertise, Corrections & Grievances)
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('contact', 'advertise', 'correction')),
  name text not null,
  email text not null,
  organization text,
  subject text not null,
  message text not null,
  status text not null default 'new' check (status in ('new', 'reviewed', 'resolved')),
  created_at timestamptz not null default now()
);

-- 4. Helper function to inspect current user's role safely
create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- 5. Triggers for updated_at and profile creation
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists articles_updated_at on public.articles;
create trigger articles_updated_at
  before update on public.articles
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, 'reporter'), '@', 1)),
    'reporter'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 6. Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.articles enable row level security;
alter table public.enquiries enable row level security;

-- Profiles policies
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id or public.current_user_role() = 'editor');

drop policy if exists "Editors can update roles" on public.profiles;
create policy "Editors can update roles"
  on public.profiles for update
  using (public.current_user_role() = 'editor')
  with check (public.current_user_role() = 'editor');

-- Articles policies
drop policy if exists "Public reads published articles" on public.articles;
create policy "Public reads published articles"
  on public.articles for select
  using (
    (status = 'published' and (scheduled_at is null or scheduled_at <= now()))
    or auth.uid() = author_id
    or public.current_user_role() = 'editor'
  );

drop policy if exists "Authenticated reporters insert drafts" on public.articles;
create policy "Authenticated reporters insert drafts"
  on public.articles for insert
  with check (
    public.current_user_role() = 'editor'
    or (
      public.current_user_role() = 'reporter'
      and author_id = auth.uid()
      and status = 'draft'
      and is_breaking = false
      and is_lead = false
    )
  );

drop policy if exists "Editors update all; reporters update own drafts" on public.articles;
create policy "Editors update all; reporters update own drafts"
  on public.articles for update
  using (
    public.current_user_role() = 'editor'
    or (
      public.current_user_role() = 'reporter'
      and author_id = auth.uid()
      and status = 'draft'
    )
  )
  with check (
    public.current_user_role() = 'editor'
    or (
      public.current_user_role() = 'reporter'
      and author_id = auth.uid()
      and status = 'draft'
      and is_breaking = false
      and is_lead = false
    )
  );

drop policy if exists "Only editors delete articles" on public.articles;
create policy "Only editors delete articles"
  on public.articles for delete
  using (public.current_user_role() = 'editor');

-- Enquiries policies
drop policy if exists "Anyone can submit enquiries" on public.enquiries;
create policy "Anyone can submit enquiries"
  on public.enquiries for insert
  with check (true);

drop policy if exists "Editors manage enquiries" on public.enquiries;
create policy "Editors manage enquiries"
  on public.enquiries for select
  using (public.current_user_role() = 'editor');

drop policy if exists "Editors update enquiries" on public.enquiries;
create policy "Editors update enquiries"
  on public.enquiries for update
  using (public.current_user_role() = 'editor');

-- 7. Storage bucket for uploaded article photos
insert into storage.buckets (id, name, public)
values ('article-images', 'article-images', true)
on conflict (id) do nothing;

drop policy if exists "Public read article images" on storage.objects;
create policy "Public read article images"
  on storage.objects for select
  using (bucket_id = 'article-images');

drop policy if exists "Authenticated staff upload article images" on storage.objects;
create policy "Authenticated staff upload article images"
  on storage.objects for insert
  with check (
    bucket_id = 'article-images'
    and auth.role() = 'authenticated'
  );

drop policy if exists "Editors delete article images" on storage.objects;
create policy "Editors delete article images"
  on storage.objects for delete
  using (
    bucket_id = 'article-images'
    and public.current_user_role() = 'editor'
  );

-- Promote your first user to Editor after signup by running:
-- update public.profiles set role = 'editor' where email = 'you@yourdomain.com';
