-- Gizlilik ve kurumsal veri güvenliği düzeltmeleri (0025)
-- Supabase SQL Editor'de bir kez çalıştırın.

-- 1) Pasif ilanlar yalnızca sahibi ve yönetici görebilsin (anon/public erişim kapalı)
drop policy if exists "listings_select_public" on public.listings;
create policy "listings_select_public"
  on public.listings for select using (
    status in ('active', 'sold')
    or auth.uid() = user_id
    or public.is_admin()
  );

-- 2) Kurumsal üyelik tablosu anon erişimi kapat
revoke select on public.organization_members from anon;

-- 3) organizations anon yalnızca temel alanlar
revoke select on public.organizations from anon;
grant select (id, name, verification_status) on public.organizations to anon;

notify pgrst, 'reload schema';
