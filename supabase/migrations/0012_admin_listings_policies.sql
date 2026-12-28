-- Yönetim paneli ilan durumu düzeltmesi:
-- "Durum güncellenemedi: new row violates row-level security policy for table \"listings\""
-- Supabase SQL Editor'de çalıştırın.

-- 1) Yönetici kontrol fonksiyonu: public.profiles.is_admin alanına bakar.
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select coalesce(
    (select p.is_admin from public.profiles p where p.id = auth.uid()),
    false
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated, anon;

-- 2) Yönetici tüm ilanları okuyabilsin.
-- Okuma kuralı olmadan "rejected" gibi görünmeyen satırlara güncelleme RLS hatası verir.
drop policy if exists "Admin tum ilanlari gorebilir" on public.listings;
create policy "Admin tum ilanlari gorebilir" on public.listings
  for select to authenticated using (public.is_admin());

-- 3) Yönetici tüm ilanları güncelleyebilsin.
drop policy if exists "Admin tum ilanlari yonetebilir" on public.listings;
create policy "Admin tum ilanlari yonetebilir" on public.listings
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- 4) Yönetici tüm ilanları silebilsin.
drop policy if exists "Admin tum ilanlari silebilir" on public.listings;
create policy "Admin tum ilanlari silebilir" on public.listings
  for delete to authenticated using (public.is_admin());
grant delete on public.listings to authenticated;

-- 5) Şema önbelleğini yenile
notify pgrst, 'reload schema';
