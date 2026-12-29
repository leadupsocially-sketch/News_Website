-- =============================================================================
-- Lead Up Socially Focus — Stage 3 Videos, Live Stream & Realtime Publication
-- Run inside Supabase SQL Editor after 001_stage2_schema.sql
-- =============================================================================

-- 1. Videos table (latest YouTube uploads)
create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null check (category in (
    'local', 'national', 'world', 'politics', 'social-issues', 'sports', 'entertainment'
  )),
  duration text not null default '04:00',
  description text not null default '',
  youtube_url text not null,
  thumbnail_url text,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists videos_published_idx
  on public.videos (published_at desc);

-- 2. Singleton broadcast settings (live-stream player toggle & URL)
create table if not exists public.broadcast_settings (
  id int primary key check (id = 1),
  is_live boolean not null default false,
  live_title text not null default 'Evening Newsroom Desk: Daily Policy & Civic Briefing',
  live_description text not null default 'Tune in for our daily desk briefing covering municipal infrastructure, parliamentary highlights, and correspondent dispatches.',
  live_youtube_url text not null default 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
  updated_at timestamptz not null default now()
);

insert into public.broadcast_settings (id, is_live)
values (1, false)
on conflict (id) do nothing;

drop trigger if exists broadcast_settings_updated_at on public.broadcast_settings;
create trigger broadcast_settings_updated_at
  before update on public.broadcast_settings
  for each row execute function public.set_updated_at();

-- 3. Row Level Security
alter table public.videos enable row level security;
alter table public.broadcast_settings enable row level security;

drop policy if exists "Public reads videos" on public.videos;
create policy "Public reads videos"
  on public.videos for select
  using (true);

drop policy if exists "Editors manage videos" on public.videos;
create policy "Editors manage videos"
  on public.videos for all
  using (public.current_user_role() = 'editor')
  with check (public.current_user_role() = 'editor');

drop policy if exists "Public reads broadcast settings" on public.broadcast_settings;
create policy "Public reads broadcast settings"
  on public.broadcast_settings for select
  using (true);

drop policy if exists "Editors update broadcast settings" on public.broadcast_settings;
create policy "Editors update broadcast settings"
  on public.broadcast_settings for update
  using (public.current_user_role() = 'editor')
  with check (public.current_user_role() = 'editor');

-- 4. Enable Supabase Realtime for live articles, breaking ticker, videos & live status
alter publication supabase_realtime add table public.articles;
alter publication supabase_realtime add table public.videos;
alter publication supabase_realtime add table public.broadcast_settings;
