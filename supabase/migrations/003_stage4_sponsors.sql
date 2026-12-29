-- =============================================================================
-- Lead Up Socially Focus (leadupnews.com) — Stage 4 Sponsors & Campaign Dates
-- Run inside Supabase SQL Editor after 002_stage3_videos_realtime.sql
-- =============================================================================

create table if not exists public.sponsors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  tagline text not null default '',
  cta_label text not null default 'Learn More',
  href text not null default '/advertise',
  position text not null check (position in (
    'header', 'between-sections', 'in-article', 'footer'
  )),
  logo_url text,
  monogram text not null default 'SP',
  active boolean not null default true,
  start_date date not null default current_date,
  end_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists sponsors_position_active_idx
  on public.sponsors (position, active, start_date, end_date);

drop trigger if exists sponsors_updated_at on public.sponsors;
create trigger sponsors_updated_at
  before update on public.sponsors
  for each row execute function public.set_updated_at();

alter table public.sponsors enable row level security;

drop policy if exists "Public reads active sponsors" on public.sponsors;
create policy "Public reads active sponsors"
  on public.sponsors for select
  using (
    (
      active = true
      and start_date <= current_date
      and (end_date is null or end_date >= current_date)
    )
    or public.current_user_role() = 'editor'
  );

drop policy if exists "Editors manage sponsors" on public.sponsors;
create policy "Editors manage sponsors"
  on public.sponsors for all
  using (public.current_user_role() = 'editor')
  with check (public.current_user_role() = 'editor');

alter publication supabase_realtime add table public.sponsors;
