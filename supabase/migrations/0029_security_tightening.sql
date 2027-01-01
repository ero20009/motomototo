-- Güvenlik sıkılaştırma (0029)
-- Supabase SQL Editor'de bir kez çalıştırın.

-- 1) Sohbet yalnızca yayındaki (aktif/satılmış) ilanlar için ve kendi kendine açılamaz
drop policy if exists "conversations_insert_verified" on public.conversations;
create policy "conversations_insert_verified" on public.conversations
  for insert with check (
    buyer_id = auth.uid()
    and buyer_id <> seller_id
    and exists (
      select 1 from public.listings l
      where l.id = listing_id
        and l.user_id = seller_id
        and l.status in ('active', 'sold')
    )
  );

-- 2) İlan görüntüleme kaydı yalnızca yayındaki ilanlar için
drop policy if exists "listing_views_insert_all" on public.listing_views;
create policy "listing_views_insert_all" on public.listing_views
  for insert with check (
    exists (select 1 from public.listings l where l.id = listing_id and l.status in ('active', 'sold'))
  );

notify pgrst, 'reload schema';
