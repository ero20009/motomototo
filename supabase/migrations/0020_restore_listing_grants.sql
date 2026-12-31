-- Tablo yetkilerini tamamla: özellikle listing_vehicle_info ve listing_media.
-- RLS kuralları aynen geçerli kalır. Supabase SQL Editor'de TAMAMINI çalıştırın.

grant usage on schema public to anon, authenticated;

grant select on public.listings to anon;
grant select, insert, update, delete on public.listings to authenticated;

grant select on public.listing_media to anon, authenticated;
grant select, insert, update, delete on public.listing_media to authenticated;

grant select on public.listing_vehicle_info to anon, authenticated;
grant select, insert, update, delete on public.listing_vehicle_info to authenticated;

grant select on public.organizations to anon, authenticated;
grant select on public.organization_members to authenticated;

grant select, update on public.profiles to authenticated;

grant select, insert on public.listing_views to anon, authenticated;
grant select, insert on public.listing_reports to authenticated;
grant select, insert, update on public.conversations to authenticated;
grant select, insert, update on public.messages to authenticated;

grant execute on function public.enforce_moderation() to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.get_listing_seller(uuid) to anon, authenticated;
grant execute on function public.get_seller_phone(uuid) to anon, authenticated;

notify pgrst, 'reload schema';
