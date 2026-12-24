-- Krishna Sports Academy — Supabase Database Schema
-- ---------------------------------------------------------------------------
-- Run this entire script ONCE inside:
--   Supabase Dashboard -> SQL Editor -> New Query -> Run
--
-- Tables:
--   1. site_settings     -> Live published CMS content & Theme settings (visible to ALL visitors)
--   2. admissions        -> Student course applications (Admin read/manage only)
--   3. admin_activities  -> Admin activity audit log (Admin read/manage only)
-- ---------------------------------------------------------------------------

-- 1. Site Settings (CMS + Theme)
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by text default null
);

-- 2. Admissions
create table if not exists public.admissions (
  id text primary key,
  application_id text unique not null,
  student_name text not null,
  date_of_birth text,
  gender text,
  parent_name text,
  phone text not null,
  alt_phone text default '',
  email text not null,
  address text,
  course text not null,
  preferred_batch text default '',
  experience text default 'Beginner',
  medical_info text default 'None',
  message text default '',
  documents jsonb not null default '[]'::jsonb,
  sheet_tab text default '',
  drive_folder_url text default '',
  status text not null default 'New'
    check (status in ('New', 'Under Review', 'Approved', 'Rejected')),
  internal_notes text default '',
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_admissions_submitted_at on public.admissions (submitted_at desc);
create index if not exists idx_admissions_status on public.admissions (status);
create index if not exists idx_admissions_course on public.admissions (course);

-- 3. Admin Activity Log
create table if not exists public.admin_activities (
  id text primary key,
  type text not null default 'system',
  title text not null,
  detail text default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_admin_activities_created_at on public.admin_activities (created_at desc);

-- ---------------------------------------------------------------------------
-- Row Level Security (RLS)
-- ---------------------------------------------------------------------------
alter table public.site_settings enable row level security;
alter table public.admissions enable row level security;
alter table public.admin_activities enable row level security;

-- Public visitors can READ published CMS & Theme settings
drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings for select
  using (key in ('cms', 'theme'));

-- Only authenticated admin users can modify site settings directly
drop policy if exists "Authenticated admins can manage site settings" on public.site_settings;
create policy "Authenticated admins can manage site settings"
  on public.site_settings for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Only authenticated admin users can view/update/delete admissions
drop policy if exists "Authenticated admins can manage admissions" on public.admissions;
create policy "Authenticated admins can manage admissions"
  on public.admissions for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Only authenticated admin users can view/manage activity log
drop policy if exists "Authenticated admins can manage activities" on public.admin_activities;
create policy "Authenticated admins can manage activities"
  on public.admin_activities for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');
