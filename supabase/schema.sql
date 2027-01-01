-- Lotls Event Tracking Schema for Supabase (Postgres + Strict RLS)
-- Logs lightweight site events (page_view, fcfs_click, explore_click, x_click, lotl_inspect, faq_open).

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

create index if not exists audit_events_event_type_idx
  on public.audit_events (event_type);

alter table public.audit_events enable row level security;
-- No anon/public policies: server API route (/api/track) writes via SUPABASE_SERVICE_ROLE_KEY only.

-- Optional cleanup if you previously created the unused FCFS form tables:
-- drop trigger if exists trg_sync_fcfs_count on public.fcfs_applications;
-- drop function if exists public.sync_fcfs_count();
-- drop table if exists public.fcfs_applications;
-- drop table if exists public.site_metrics;
