-- Rento — initial schema
-- See plan: C:\Users\User\.claude\plans\i-want-to-build-cuddly-gem.md
--
-- properties.status state machine (load-bearing):
--   draft           — owner/broker is editing, never visible
--   processing      — AI verification pipeline running
--   pending_admin   — pipeline complete, awaiting admin review
--   live            — visible on /listings
--   rented          — taken; visible but marked, not bookable
--   rejected        — failed admin review or AI flagged unfixable issues

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- profiles
-- ------------------------------------------------------------
create type rento_role as enum ('client', 'owner', 'broker', 'admin');
create type rento_lang as enum ('en', 'fr');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role rento_role not null default 'client',
  full_name text,
  phone text,
  whatsapp text,
  preferred_lang rento_lang not null default 'en',
  broker_area text,
  broker_verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index profiles_role_idx on public.profiles(role);

-- ------------------------------------------------------------
-- properties
-- ------------------------------------------------------------
create type rento_service as enum ('homes', 'stays');
create type rento_property_status as enum (
  'draft', 'processing', 'pending_admin', 'live', 'rented', 'rejected'
);

create table public.properties (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  service rento_service not null default 'homes',
  title_en text not null,
  title_fr text not null,
  description_en text,
  description_fr text,
  area text not null,
  address text,
  lat double precision,
  lng double precision,
  bedrooms int not null default 0,
  bathrooms int not null default 0,
  furnished boolean not null default false,
  price_monthly int not null,
  available_from date,
  status rento_property_status not null default 'draft',
  rento_score numeric(3,1),
  score_breakdown jsonb,
  owner_id uuid references public.profiles(id) on delete set null,
  submitted_by uuid references public.profiles(id) on delete set null,
  seo_meta jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index properties_status_idx on public.properties(status);
create index properties_area_idx on public.properties(area);
create index properties_service_idx on public.properties(service);
create index properties_owner_idx on public.properties(owner_id);
create index properties_submitted_by_idx on public.properties(submitted_by);

-- ------------------------------------------------------------
-- property_media
-- ------------------------------------------------------------
create type rento_media_kind as enum ('photo', 'video');

create table public.property_media (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  kind rento_media_kind not null default 'photo',
  storage_path text not null,
  room_category text,
  quality_flags jsonb,
  "order" int not null default 0,
  is_cover boolean not null default false,
  created_at timestamptz not null default now()
);

create index property_media_property_idx on public.property_media(property_id);

-- ------------------------------------------------------------
-- visit_bookings
-- ------------------------------------------------------------
create type rento_visit_status as enum ('requested', 'confirmed', 'cancelled', 'completed');

create table public.visit_bookings (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  client_id uuid not null references public.profiles(id) on delete cascade,
  slot_at timestamptz not null,
  status rento_visit_status not null default 'requested',
  whatsapp_thread_id text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index visit_bookings_property_idx on public.visit_bookings(property_id);
create index visit_bookings_client_idx on public.visit_bookings(client_id);

-- ------------------------------------------------------------
-- offers (Rento Homes negotiation thread)
-- ------------------------------------------------------------
create type rento_offer_status as enum ('pending', 'countered', 'accepted', 'declined', 'withdrawn');

create table public.offers (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  client_id uuid not null references public.profiles(id) on delete cascade,
  proposed_rent int not null,
  move_in_date date,
  message text,
  status rento_offer_status not null default 'pending',
  parent_offer_id uuid references public.offers(id) on delete set null,
  created_at timestamptz not null default now()
);

create index offers_property_idx on public.offers(property_id);
create index offers_client_idx on public.offers(client_id);
create index offers_parent_idx on public.offers(parent_offer_id);

-- ------------------------------------------------------------
-- deals (single source of truth for commission)
-- ------------------------------------------------------------
create type rento_payout_status as enum ('pending', 'paid');

create table public.deals (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete restrict,
  client_id uuid not null references public.profiles(id) on delete restrict,
  final_rent int not null,
  contract_signed_at date not null,
  commission_pct numeric(4,2) not null,
  commission_amount int not null,
  broker_id uuid references public.profiles(id) on delete set null,
  broker_share_pct numeric(4,2),
  payout_status rento_payout_status not null default 'pending',
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create index deals_property_idx on public.deals(property_id);
create index deals_broker_idx on public.deals(broker_id);
create index deals_payout_idx on public.deals(payout_status);

-- ------------------------------------------------------------
-- ai_jobs (verification + enhancement pipeline log)
-- ------------------------------------------------------------
create type rento_ai_step as enum (
  'photo_qa', 'room_detect', 'gps_check', 'enhance', 'face_blur', 'description', 'score'
);
create type rento_ai_status as enum ('queued', 'running', 'succeeded', 'failed');

create table public.ai_jobs (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  step rento_ai_step not null,
  status rento_ai_status not null default 'queued',
  input jsonb,
  output jsonb,
  cost_tokens int,
  error text,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create index ai_jobs_property_idx on public.ai_jobs(property_id);
create index ai_jobs_status_idx on public.ai_jobs(status);

-- ------------------------------------------------------------
-- whatsapp_messages (outgoing template log)
-- ------------------------------------------------------------
create type rento_wa_status as enum ('queued', 'sent', 'delivered', 'read', 'failed');

create table public.whatsapp_messages (
  id uuid primary key default gen_random_uuid(),
  recipient text not null,
  template text not null,
  payload jsonb,
  status rento_wa_status not null default 'queued',
  bsp_message_id text,
  sent_at timestamptz,
  created_at timestamptz not null default now()
);

create index whatsapp_messages_status_idx on public.whatsapp_messages(status);

-- ------------------------------------------------------------
-- guarantee_claims (Rento Guarantee enforcement)
-- ------------------------------------------------------------
create type rento_guarantee_status as enum ('open', 'resolved', 'rejected');

create table public.guarantee_claims (
  id uuid primary key default gen_random_uuid(),
  visit_booking_id uuid not null references public.visit_bookings(id) on delete cascade,
  client_id uuid not null references public.profiles(id) on delete cascade,
  reason text,
  status rento_guarantee_status not null default 'open',
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- market_reports (monthly published averages)
-- ------------------------------------------------------------
create table public.market_reports (
  id uuid primary key default gen_random_uuid(),
  month date not null,
  area text not null,
  avg_price int not null,
  sample_size int not null,
  published_at timestamptz not null default now(),
  unique(month, area)
);

-- ------------------------------------------------------------
-- Row Level Security
-- ------------------------------------------------------------
alter table public.profiles            enable row level security;
alter table public.properties          enable row level security;
alter table public.property_media      enable row level security;
alter table public.visit_bookings      enable row level security;
alter table public.offers              enable row level security;
alter table public.deals               enable row level security;
alter table public.ai_jobs             enable row level security;
alter table public.whatsapp_messages   enable row level security;
alter table public.guarantee_claims    enable row level security;
alter table public.market_reports      enable row level security;

create or replace function public.is_admin() returns boolean
language sql stable security definer as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- profiles: each user sees and edits their own row; admins see all.
create policy profiles_self_read on public.profiles
  for select using (auth.uid() = id or public.is_admin());
create policy profiles_self_write on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);
create policy profiles_admin_write on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- properties: public read for live/rented; owner+broker see their own drafts; admins all.
create policy properties_public_read on public.properties
  for select using (status in ('live', 'rented'));
create policy properties_owner_read on public.properties
  for select using (owner_id = auth.uid() or submitted_by = auth.uid());
create policy properties_owner_write on public.properties
  for all using (owner_id = auth.uid() or submitted_by = auth.uid())
  with check (owner_id = auth.uid() or submitted_by = auth.uid());
create policy properties_admin_all on public.properties
  for all using (public.is_admin()) with check (public.is_admin());

-- property_media: follows parent
create policy media_public_read on public.property_media
  for select using (
    exists (select 1 from public.properties p
            where p.id = property_id and p.status in ('live', 'rented'))
  );
create policy media_owner_all on public.property_media
  for all using (
    exists (select 1 from public.properties p
            where p.id = property_id
              and (p.owner_id = auth.uid() or p.submitted_by = auth.uid()))
  )
  with check (
    exists (select 1 from public.properties p
            where p.id = property_id
              and (p.owner_id = auth.uid() or p.submitted_by = auth.uid()))
  );
create policy media_admin_all on public.property_media
  for all using (public.is_admin()) with check (public.is_admin());

-- visit_bookings: client sees own; owner of property sees own; admin all.
create policy visits_client on public.visit_bookings
  for all using (client_id = auth.uid()) with check (client_id = auth.uid());
create policy visits_owner_read on public.visit_bookings
  for select using (
    exists (select 1 from public.properties p
            where p.id = property_id
              and (p.owner_id = auth.uid() or p.submitted_by = auth.uid()))
  );
create policy visits_admin_all on public.visit_bookings
  for all using (public.is_admin()) with check (public.is_admin());

-- offers: client sees own; property owner sees offers on their listings; admin all.
create policy offers_client on public.offers
  for all using (client_id = auth.uid()) with check (client_id = auth.uid());
create policy offers_owner_read on public.offers
  for select using (
    exists (select 1 from public.properties p
            where p.id = property_id
              and (p.owner_id = auth.uid() or p.submitted_by = auth.uid()))
  );
create policy offers_admin_all on public.offers
  for all using (public.is_admin()) with check (public.is_admin());

-- deals: client sees own, broker sees own, owner sees own, admin all.
create policy deals_client on public.deals
  for select using (client_id = auth.uid());
create policy deals_broker on public.deals
  for select using (broker_id = auth.uid());
create policy deals_owner on public.deals
  for select using (
    exists (select 1 from public.properties p
            where p.id = property_id and p.owner_id = auth.uid())
  );
create policy deals_admin_all on public.deals
  for all using (public.is_admin()) with check (public.is_admin());

-- ai_jobs / whatsapp_messages / guarantee_claims: admin only by default.
create policy ai_jobs_admin on public.ai_jobs
  for all using (public.is_admin()) with check (public.is_admin());
create policy wa_msgs_admin on public.whatsapp_messages
  for all using (public.is_admin()) with check (public.is_admin());
create policy guarantee_admin on public.guarantee_claims
  for all using (public.is_admin()) with check (public.is_admin());
create policy guarantee_client on public.guarantee_claims
  for select using (client_id = auth.uid());

-- market_reports: public read, admin write.
create policy market_public_read on public.market_reports
  for select using (true);
create policy market_admin_write on public.market_reports
  for all using (public.is_admin()) with check (public.is_admin());
