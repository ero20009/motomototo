-- İlan eklerken "permission denied for sequence listings_listing_no_seq"
-- hatasını düzeltir: giriş yapmış kullanıcı ilan numarası dizisini kullanabilsin.
grant usage, select on sequence public.listings_listing_no_seq to authenticated;
