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

-- Eligible wallets for /checker (managed manually via SQL Editor or Table Editor)
create table if not exists public.eligible_wallets (
  address text primary key
    check (address ~ '^0x[0-9a-f]{40}$'),
  spot text not null
    check (spot in ('GTD Whitelist', 'FCFS')),
  created_at timestamptz not null default now()
);

create or replace function public.normalize_eligible_wallet()
returns trigger
language plpgsql
as $$
begin
  new.address := lower(trim(new.address));
  new.spot := trim(new.spot);
  return new;
end;
$$;

drop trigger if exists trg_normalize_eligible_wallet on public.eligible_wallets;
create trigger trg_normalize_eligible_wallet
  before insert or update on public.eligible_wallets
  for each row execute function public.normalize_eligible_wallet();

alter table public.eligible_wallets enable row level security;
-- No anon/public policies: server API route (/api/check-wallet) reads a single wallet via SUPABASE_SERVICE_ROLE_KEY only.
