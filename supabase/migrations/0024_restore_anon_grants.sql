-- Anon ve authenticated rollerine tablo okuma izinlerini geri yükle
grant usage on schema public to anon, authenticated;

grant select on public.listings to anon, authenticated;
grant select on public.listing_media to anon, authenticated;
grant select on public.listing_vehicle_info to anon, authenticated;
revoke select on public.organizations from anon;
grant select (id, name, verification_status) on public.organizations to anon;
grant select on public.organizations to authenticated;
grant select on public.organization_members to anon, authenticated;

grant insert on public.listing_views to anon, authenticated;
grant usage, select on sequence public.listing_views_id_seq to anon, authenticated;

grant execute on function public.get_listing_seller(uuid) to anon, authenticated;
grant execute on function public.get_seller_phone(uuid) to anon, authenticated;

notify pgrst, 'reload schema';
