-- Tablo izinlerini geri ver: ilanlar ve site yeniden çalışsın.
-- Not: Bu izinler satır güvenliğini (RLS) açmaz; RLS kuralları aynen geçerli kalır.
grant usage on schema public to anon, authenticated;

-- Herkes (giriş yapmamış ziyaretçi dahil) okuyabilir
grant select on public.listings to anon, authenticated;
grant select on public.listing_media to anon, authenticated;
grant select on public.listing_vehicle_info to anon, authenticated;
grant select on public.organizations to anon, authenticated;

-- Giriş yapmış kullanıcı: ilan ve ilan bilgileri
grant select, insert, update, delete on public.listings to authenticated;
grant select, insert, update, delete on public.listing_media to authenticated;
grant select, insert, update, delete on public.listing_vehicle_info to authenticated;

-- Mesajlar
grant select, insert, update on public.conversations to authenticated;
grant select, insert on public.messages to authenticated;

-- Profil, kuruluş ve üyelik
grant select, update on public.profiles to authenticated;
grant select on public.organization_members to authenticated;
grant update on public.organizations to authenticated;

-- Görüntülenme ve şikayet
grant select on public.listing_views to authenticated;
grant insert on public.listing_views to anon, authenticated;

-- Fonksiyon izinleri
grant execute on function public.get_listing_seller(uuid) to anon, authenticated;
grant execute on function public.get_seller_phone(uuid) to anon, authenticated;
grant insert on public.listing_reports to authenticated;

-- Sıra (otomatik artan numara) izinleri
grant usage, select on sequence public.listings_listing_no_seq to authenticated;
grant usage, select on sequence public.listing_views_id_seq to anon, authenticated;
grant usage, select on sequence public.listing_reports_id_seq to authenticated;
