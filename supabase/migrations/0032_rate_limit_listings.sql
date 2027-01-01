-- İlan oluşturma hız sınırlaması: kullanıcı başına 24 saatte en fazla 10 ilan
create or replace function public.check_listing_rate_limit()
returns trigger as $$
declare
  recent_count integer;
begin
  select count(*) into recent_count
  from public.listings
  where user_id = new.user_id
    and created_at > now() - interval '24 hours';
  if recent_count >= 10 then
    raise exception '24 saat içinde en fazla 10 ilan oluşturabilirsiniz.';
  end if;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists listings_rate_limit on public.listings;
create trigger listings_rate_limit
  before insert on public.listings
  for each row execute function public.check_listing_rate_limit();

notify pgrst, 'reload schema';
