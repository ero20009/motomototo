-- Şikayet silme yetkisi (0027)
-- Supabase SQL Editor'de bir kez çalıştırın.
-- Admin paneli, ilan silinirken ilana ait şikayetleri de siler.
-- authenticated rolünde DELETE yetkisi ve yönetici silme politikası eksikti.

grant delete on public.listing_reports to authenticated;

drop policy if exists "listing_reports_delete_admin" on public.listing_reports;
create policy "listing_reports_delete_admin"
  on public.listing_reports for delete using (public.is_admin());

notify pgrst, 'reload schema';
