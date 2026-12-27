-- Satıcı telefonu giriş yapmadan görünsün.
-- Telefon yalnızca yayındaki (active) tek bir ilan için, ilan kimliğiyle alınır.
-- profiles tablosu kapalı kalır; toplu telefon listesi çekilemez.
create or replace function public.get_seller_phone(p_listing_id uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select p.phone
  from public.listings l
  join public.profiles p on p.id = l.user_id
  where l.id = p_listing_id
    and l.status = 'active'
  limit 1;
$$;
revoke all on function public.get_seller_phone(uuid) from public;
grant execute on function public.get_seller_phone(uuid) to anon, authenticated;
notify pgrst, 'reload schema';
