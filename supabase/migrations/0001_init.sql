-- Stoa — initial schema. Idempotent: safe to re-run.
-- Every table has Row Level Security enabled with a policy scoped to
-- auth.uid(), so a user can only ever read/insert/update/delete their own rows.

-- ========== users ==========
-- Mirrors auth.users for convenient joins/foreign keys from app tables.
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  created_at timestamptz not null default now()
);

alter table public.users enable row level security;

drop policy if exists "users_select_own" on public.users;
create policy "users_select_own" on public.users
  for select using (auth.uid() = id);

drop policy if exists "users_update_own" on public.users;
create policy "users_update_own" on public.users
  for update using (auth.uid() = id);

-- ========== user_preferences ==========
create table if not exists public.user_preferences (
  user_id uuid primary key references public.users(id) on delete cascade,
  preferred_language text not null default 'en',
  theme text not null default 'system' check (theme in ('light', 'dark', 'system')),
  goals text[] not null default '{}',
  peace_triggers text[] not null default '{}',
  onboarding_completed boolean not null default false,
  morning_reminder_enabled boolean not null default true,
  evening_reminder_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_preferences enable row level security;

drop policy if exists "user_preferences_all_own" on public.user_preferences;
create policy "user_preferences_all_own" on public.user_preferences
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ========== journal_entries ==========
create table if not exists public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  entry_date date not null,
  content text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists journal_entries_user_date_idx on public.journal_entries (user_id, entry_date desc);

alter table public.journal_entries enable row level security;

drop policy if exists "journal_entries_all_own" on public.journal_entries;
create policy "journal_entries_all_own" on public.journal_entries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ========== daily_reflections ==========
create table if not exists public.daily_reflections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  journal_entry_id uuid references public.journal_entries(id) on delete set null,
  reflection_date date not null,
  user_text text not null,
  control_reflection text not null default '',
  peace_reflection text not null default '',
  today_action text not null default '',
  evening_joy text,
  evening_disturbance text,
  evening_choice text check (evening_choice in ('growth', 'fear')),
  evening_lesson text,
  peace_rating numeric,
  peace_score numeric,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, reflection_date)
);

create index if not exists daily_reflections_user_date_idx on public.daily_reflections (user_id, reflection_date desc);

alter table public.daily_reflections enable row level security;

drop policy if exists "daily_reflections_all_own" on public.daily_reflections;
create policy "daily_reflections_all_own" on public.daily_reflections
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ========== themes ==========
create table if not exists public.themes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  reflection_id uuid not null references public.daily_reflections(id) on delete cascade,
  theme text not null,
  category text not null check (category in ('joy', 'disturbance', 'neutral')),
  created_at timestamptz not null default now()
);

create index if not exists themes_user_category_idx on public.themes (user_id, category);
create index if not exists themes_reflection_idx on public.themes (reflection_id);

alter table public.themes enable row level security;

drop policy if exists "themes_all_own" on public.themes;
create policy "themes_all_own" on public.themes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ========== weekly_reviews ==========
create table if not exists public.weekly_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  week_start date not null,
  summary text not null,
  experiment text not null,
  created_at timestamptz not null default now(),
  unique (user_id, week_start)
);

alter table public.weekly_reviews enable row level security;

drop policy if exists "weekly_reviews_all_own" on public.weekly_reviews;
create policy "weekly_reviews_all_own" on public.weekly_reviews
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ========== monthly_reviews ==========
create table if not exists public.monthly_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  month_start date not null,
  summary text not null,
  answers jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (user_id, month_start)
);

alter table public.monthly_reviews enable row level security;

drop policy if exists "monthly_reviews_all_own" on public.monthly_reviews;
create policy "monthly_reviews_all_own" on public.monthly_reviews
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ========== triggers ==========

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_updated_at on public.user_preferences;
create trigger set_updated_at before update on public.user_preferences
  for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.journal_entries;
create trigger set_updated_at before update on public.journal_entries
  for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.daily_reflections;
create trigger set_updated_at before update on public.daily_reflections
  for each row execute function public.set_updated_at();

-- Bootstraps public.users + public.user_preferences whenever a new
-- auth.users row is created (i.e. right after sign-up).
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email) values (new.id, new.email)
    on conflict (id) do nothing;
  insert into public.user_preferences (user_id) values (new.id)
    on conflict (user_id) do nothing;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
