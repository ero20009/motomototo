-- Satıcı değerlendirme (1-5 yıldız)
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
