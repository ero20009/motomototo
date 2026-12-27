-- Satıcı telefonu giriş yapmadan görünsün.
-- Telefon yalnızca yayındaki (active) tek bir ilan için, ilan kimliğiyle alınır.
-- profiles tablosu kapalı kalır; toplu telefon listesi çekilemez.
grant execute on function public.get_seller_phone(uuid) to anon;
notify pgrst, 'reload schema';
