-- Araç durumu: boyalı/değişen parçalar ve ekspertiz bilgisi
-- Supabase SQL Editor'de bir kez çalıştırın.

create table if not exists public.listing_vehicle_info (
  listing_id uuid primary key references public.listings(id) on delete cascade,
  parts jsonb not null default '{}'::jsonb,
  expertise jsonb,
  details jsonb,
  created_at timestamptz not null default now()
);

alter table public.listing_vehicle_info
  add column if not exists details jsonb;

alter table public.listing_vehicle_info enable row level security;

drop policy if exists "listing_vehicle_info_select" on public.listing_vehicle_info;
create policy "listing_vehicle_info_select"
  on public.listing_vehicle_info
  for select
  using (true);

drop policy if exists "listing_vehicle_info_insert" on public.listing_vehicle_info;
create policy "listing_vehicle_info_insert"
  on public.listing_vehicle_info
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.listings l
      where l.id = listing_id and l.user_id = auth.uid()
    )
  );

drop policy if exists "listing_vehicle_info_update" on public.listing_vehicle_info;
create policy "listing_vehicle_info_update"
  on public.listing_vehicle_info
  for update
  to authenticated
  using (
    exists (
      select 1 from public.listings l
      where l.id = listing_id and l.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.listings l
      where l.id = listing_id and l.user_id = auth.uid()
    )
  );

grant select on public.listing_vehicle_info to anon, authenticated;
grant insert, update on public.listing_vehicle_info to authenticated;
