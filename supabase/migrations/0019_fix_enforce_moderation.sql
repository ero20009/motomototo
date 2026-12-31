-- Canlıda kalan eski enforce_moderation() fonksiyonu profiles.status diye
-- olmayan bir sütunu okuyordu ("column p.status does not exist").
-- Bu dosya doğru sürümü geri koyar. Supabase SQL Editor'de TAMAMINI çalıştırın.

create or replace function public.enforce_moderation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(auth.role(), '') in ('', 'service_role') then return new; end if;
  if public.is_admin() then return new; end if;
  if exists (select 1 from public.profiles where id = auth.uid() and is_banned
             and (banned_until is null or banned_until > now())) then
    raise exception 'Hesabınız engellenmiştir.';
  end if;
  if not exists (select 1 from public.profiles where id = auth.uid() and is_approved = true) then
    raise exception 'Hesabınız yönetici onayı bekliyor. Onaylandıktan sonra işlem yapabilirsiniz.';
  end if;
  if tg_table_name = 'listings' and tg_op = 'UPDATE' then
    if old.status = 'rejected' then new.status := old.status; end if;
  end if;
  return new;
end;
$$;

drop trigger if exists enforce_moderation on public.listings;
create trigger enforce_moderation before insert or update on public.listings
  for each row execute function public.enforce_moderation();

drop trigger if exists enforce_moderation on public.messages;
create trigger enforce_moderation before insert on public.messages
  for each row execute function public.enforce_moderation();

drop trigger if exists enforce_moderation on public.organizations;
create trigger enforce_moderation before insert or update on public.organizations
  for each row execute function public.enforce_moderation();

drop trigger if exists enforce_moderation on public.listing_reports;
create trigger enforce_moderation before insert on public.listing_reports
  for each row execute function public.enforce_moderation();

drop trigger if exists enforce_moderation on public.conversations;
create trigger enforce_moderation before insert on public.conversations
  for each row execute function public.enforce_moderation();

notify pgrst, 'reload schema';
