-- İlan süresi dolumu: 90 gün sonra yayından kalkar
alter table public.listings
  add column if not exists expires_at timestamptz;

update public.listings
set expires_at = created_at + interval '90 days'
where expires_at is null;

alter table public.listings
  alter column expires_at set default (now() + interval '90 days');

create index if not exists listings_expires_idx on public.listings (expires_at);

notify pgrst, 'reload schema';
