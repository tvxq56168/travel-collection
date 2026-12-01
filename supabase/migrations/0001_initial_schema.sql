-- Travel Collection: initial schema
-- Apply this migration only after creating the Supabase project.
-- Public visitors can read published trips; only the authenticated owner can edit.

create extension if not exists pgcrypto;

create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  slug text not null unique,
  title text not null,
  destination text not null,
  country text not null,
  start_date date not null,
  end_date date not null,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint trips_valid_dates check (end_date >= start_date)
);

create table if not exists public.trip_days (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  day_date date not null,
  day_number integer not null,
  title text,
  notes text,
  sort_order integer not null default 0,
  unique (trip_id, day_date),
  unique (trip_id, day_number)
);

create table if not exists public.places (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  category text not null default 'other',
  name_zh text not null,
  name_ko text,
  address_ko text,
  description text,
  must_order text,
  naver_map_url text,
  google_map_url text,
  website_url text,
  phone text,
  opening_hours text,
  closed_days text,
  break_time text,
  last_order_time text,
  reservation_required boolean,
  latitude double precision,
  longitude double precision,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.place_menu_items (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null references public.places(id) on delete cascade,
  item_name text not null,
  price_krw integer check (price_krw is null or price_krw >= 0),
  source_url text,
  verified_at date,
  is_verified boolean not null default false,
  note text,
  sort_order integer not null default 0
);

create table if not exists public.trip_photos (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  image_url text not null,
  caption text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.place_photos (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null references public.places(id) on delete cascade,
  image_url text not null,
  alt_text text,
  sort_order integer not null default 0
);

create table if not exists public.itinerary_items (
  id uuid primary key default gen_random_uuid(),
  trip_day_id uuid not null references public.trip_days(id) on delete cascade,
  place_id uuid references public.places(id) on delete set null,
  title text not null,
  start_time time,
  end_time time,
  notes text,
  sort_order integer not null default 0
);

create table if not exists public.flights (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  direction text not null check (direction in ('outbound', 'return')),
  airline text,
  flight_number text,
  departure_airport text not null,
  departure_time timestamptz not null,
  arrival_airport text not null,
  arrival_time timestamptz not null,
  duration_minutes integer,
  notes text
);

create table if not exists public.checklist_items (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  category text not null default 'custom',
  label text not null,
  is_checked boolean not null default false,
  is_custom boolean not null default false,
  sort_order integer not null default 0
);

-- Enable Row Level Security on every public data table.
alter table public.trips enable row level security;
alter table public.trip_days enable row level security;
alter table public.places enable row level security;
alter table public.place_menu_items enable row level security;
alter table public.trip_photos enable row level security;
alter table public.place_photos enable row level security;
alter table public.itinerary_items enable row level security;
alter table public.flights enable row level security;
alter table public.checklist_items enable row level security;

-- Trips: anonymous visitors can only read published trips.
create policy "published trips are readable"
on public.trips for select
using (is_published = true or owner_id = auth.uid());

create policy "owner can insert trips"
on public.trips for insert to authenticated
with check (owner_id = auth.uid());

create policy "owner can update trips"
on public.trips for update to authenticated
using (owner_id = auth.uid())
with check (owner_id = auth.uid());

create policy "owner can delete trips"
on public.trips for delete to authenticated
using (owner_id = auth.uid());

-- Child tables: published trip data is readable; mutations require trip ownership.
create policy "published trip days are readable"
on public.trip_days for select
using (exists (
  select 1 from public.trips t
  where t.id = trip_id and (t.is_published = true or t.owner_id = auth.uid())
));
create policy "owner manages trip days"
on public.trip_days for all to authenticated
using (exists (select 1 from public.trips t where t.id = trip_id and t.owner_id = auth.uid()))
with check (exists (select 1 from public.trips t where t.id = trip_id and t.owner_id = auth.uid()));

create policy "published places are readable"
on public.places for select
using (exists (
  select 1 from public.trips t
  where t.id = trip_id and (t.is_published = true or t.owner_id = auth.uid())
));
create policy "owner manages places"
on public.places for all to authenticated
using (exists (select 1 from public.trips t where t.id = trip_id and t.owner_id = auth.uid()))
with check (exists (select 1 from public.trips t where t.id = trip_id and t.owner_id = auth.uid()));

create policy "verified menu prices are readable on published trips"
on public.place_menu_items for select
using (
  is_verified = true and exists (
    select 1 from public.places p join public.trips t on t.id = p.trip_id
    where p.id = place_id and (t.is_published = true or t.owner_id = auth.uid())
  )
  or exists (
    select 1 from public.places p join public.trips t on t.id = p.trip_id
    where p.id = place_id and t.owner_id = auth.uid()
  )
);
create policy "owner manages menu items"
on public.place_menu_items for all to authenticated
using (exists (
  select 1 from public.places p join public.trips t on t.id = p.trip_id
  where p.id = place_id and t.owner_id = auth.uid()
))
with check (exists (
  select 1 from public.places p join public.trips t on t.id = p.trip_id
  where p.id = place_id and t.owner_id = auth.uid()
));

create policy "published trip photos are readable"
on public.trip_photos for select
using (exists (select 1 from public.trips t where t.id = trip_id and (t.is_published = true or t.owner_id = auth.uid())));
create policy "owner manages trip photos"
on public.trip_photos for all to authenticated
using (exists (select 1 from public.trips t where t.id = trip_id and t.owner_id = auth.uid()))
with check (exists (select 1 from public.trips t where t.id = trip_id and t.owner_id = auth.uid()));

create policy "published place photos are readable"
on public.place_photos for select
using (exists (
  select 1 from public.places p join public.trips t on t.id = p.trip_id
  where p.id = place_id and (t.is_published = true or t.owner_id = auth.uid())
));
create policy "owner manages place photos"
on public.place_photos for all to authenticated
using (exists (
  select 1 from public.places p join public.trips t on t.id = p.trip_id
  where p.id = place_id and t.owner_id = auth.uid()
))
with check (exists (
  select 1 from public.places p join public.trips t on t.id = p.trip_id
  where p.id = place_id and t.owner_id = auth.uid()
));

create policy "published itinerary items are readable"
on public.itinerary_items for select
using (exists (
  select 1 from public.trip_days d join public.trips t on t.id = d.trip_id
  where d.id = trip_day_id and (t.is_published = true or t.owner_id = auth.uid())
));
create policy "owner manages itinerary items"
on public.itinerary_items for all to authenticated
using (exists (
  select 1 from public.trip_days d join public.trips t on t.id = d.trip_id
  where d.id = trip_day_id and t.owner_id = auth.uid()
))
with check (exists (
  select 1 from public.trip_days d join public.trips t on t.id = d.trip_id
  where d.id = trip_day_id and t.owner_id = auth.uid()
));

create policy "published flights are readable"
on public.flights for select
using (exists (select 1 from public.trips t where t.id = trip_id and (t.is_published = true or t.owner_id = auth.uid())));
create policy "owner manages flights"
on public.flights for all to authenticated
using (exists (select 1 from public.trips t where t.id = trip_id and t.owner_id = auth.uid()))
with check (exists (select 1 from public.trips t where t.id = trip_id and t.owner_id = auth.uid()));

create policy "published checklists are readable"
on public.checklist_items for select
using (exists (select 1 from public.trips t where t.id = trip_id and (t.is_published = true or t.owner_id = auth.uid())));
create policy "owner manages checklists"
on public.checklist_items for all to authenticated
using (exists (select 1 from public.trips t where t.id = trip_id and t.owner_id = auth.uid()))
with check (exists (select 1 from public.trips t where t.id = trip_id and t.owner_id = auth.uid()));

-- Do not store Supabase service_role keys in this repository or browser code.
-- Menu prices are displayed to companions only after an administrator marks them verified.
