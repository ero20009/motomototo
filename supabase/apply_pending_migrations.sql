-- Birleştirilmiş bekleyen migration'lar (0031, 0032, 0033)
-- Supabase SQL Editor'de çalıştırın. İdempotent: tekrar çalıştırmak güvenlidir.

-- 0031: İlan süresi dolumu (90 gün)
alter table public.listings
  add column if not exists expires_at timestamptz;

update public.listings
set expires_at = created_at + interval '90 days'
where expires_at is null;

alter table public.listings
  alter column expires_at set default (now() + interval '90 days');

create index if not exists listings_expires_idx on public.listings (expires_at);

-- 0032: İlan oluşturma hız sınırlaması (24 saatte en fazla 10 ilan)
create or replace function public.check_listing_rate_limit()
returns trigger as $$
declare
  recent_count integer;
begin
  select count(*) into recent_count
  from public.listings
  where user_id = new.user_id
    and created_at > now() - interval '24 hours';
  if recent_count >= 10 then
    raise exception '24 saat içinde en fazla 10 ilan oluşturabilirsiniz.';
  end if;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists listings_rate_limit on public.listings;
create trigger listings_rate_limit
  before insert on public.listings
  for each row execute function public.check_listing_rate_limit();

-- 0033: Satıcı değerlendirme (1-5 yıldız)
create table if not exists public.seller_ratings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references auth.users(id) on delete cascade,
  rater_id uuid not null references auth.users(id) on delete cascade,
  listing_id uuid references public.listings(id) on delete set null,
  score integer not null check (score between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  unique (seller_id, rater_id, listing_id)
);

alter table public.seller_ratings enable row level security;

drop policy if exists "seller_ratings_select_all" on public.seller_ratings;
create policy "seller_ratings_select_all"
  on public.seller_ratings for select using (true);

drop policy if exists "seller_ratings_insert_own" on public.seller_ratings;
create policy "seller_ratings_insert_own"
  on public.seller_ratings for insert
  with check (auth.uid() = rater_id and rater_id <> seller_id);

drop policy if exists "seller_ratings_delete_own" on public.seller_ratings;
create policy "seller_ratings_delete_own"
  on public.seller_ratings for delete
  using (auth.uid() = rater_id);

create index if not exists seller_ratings_seller_idx on public.seller_ratings (seller_id);

notify pgrst, 'reload schema';
