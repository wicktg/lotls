-- Lotls FCFS & Ecosystem Schema for Supabase (Postgres + Realtime + Strict RLS)
-- Paste into Supabase SQL Editor and run once.

-- 1. Core FCFS applications (strictly private; server service_role access only)
create table if not exists public.fcfs_applications (
  id uuid primary key default gen_random_uuid(),
  x_handle text not null,
  wallet text not null,
  reply_url text not null,
  reply_status_id text not null,
  status text not null default 'verified'
    check (status in ('verified', 'approved', 'rejected')),
  source text not null default 'web',
  verified_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Case-insensitive uniqueness constraints (prevents duplicate handles, wallets, or replies)
create unique index if not exists fcfs_applications_x_handle_lower_uidx
  on public.fcfs_applications (lower(x_handle));

create unique index if not exists fcfs_applications_wallet_lower_uidx
  on public.fcfs_applications (lower(wallet));

create unique index if not exists fcfs_applications_reply_status_id_uidx
  on public.fcfs_applications (reply_status_id);

-- Fast lookups for admin dashboards & snapshot exports
create index if not exists fcfs_applications_created_at_idx
  on public.fcfs_applications (created_at desc);

create index if not exists fcfs_applications_status_idx
  on public.fcfs_applications (status);

alter table public.fcfs_applications enable row level security;
-- Intentionally NO anon/public policies: wallets & X handles stay private.
-- Server API routes use SUPABASE_SERVICE_ROLE_KEY (bypasses RLS safely).

-- 2. Public aggregate counters (safe for Realtime client subscriptions)
create table if not exists public.site_metrics (
  key text primary key,
  count bigint not null default 0,
  updated_at timestamptz not null default now()
);

insert into public.site_metrics (key, count)
values ('fcfs_applications', 0)
on conflict (key) do nothing;

alter table public.site_metrics enable row level security;

drop policy if exists "Public can read site metrics" on public.site_metrics;
create policy "Public can read site metrics"
  on public.site_metrics
  for select
  using (true);

-- Atomic trigger keeping fcfs_applications counter synced in real time
create or replace function public.sync_fcfs_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (tg_op = 'INSERT') then
    insert into public.site_metrics (key, count, updated_at)
    values ('fcfs_applications', 1, now())
    on conflict (key) do update
      set count = public.site_metrics.count + 1,
          updated_at = now();
  elsif (tg_op = 'DELETE') then
    update public.site_metrics
      set count = greatest(0, count - 1),
          updated_at = now()
      where key = 'fcfs_applications';
  end if;
  return null;
end;
$$;

drop trigger if exists trg_sync_fcfs_count on public.fcfs_applications;
create trigger trg_sync_fcfs_count
  after insert or delete on public.fcfs_applications
  for each row execute function public.sync_fcfs_count();

-- 3. Audit log for duplicate attempts, invalid checks, and future $LOTLS snapshot events
create table if not exists public.audit_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  x_handle text,
  wallet text,
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists audit_events_created_at_idx
  on public.audit_events (created_at desc);

alter table public.audit_events enable row level security;
-- No anon/public policies: server service_role only.

-- 4. Enable zero-delay Supabase Realtime on public aggregate counters
alter publication supabase_realtime add table public.site_metrics;
