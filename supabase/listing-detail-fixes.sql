-- İlan detay düzeltmeleri: açıklama alanı, satıldı/pasif durumu, telefon güvenliği.
-- Supabase SQL Editor'de bir kez çalıştırın.

-- 1) İlan açıklaması sütunu
alter table public.listings add column if not exists description text;

-- 2) Satıldı ve pasif ilanlar da görüntülenebilsin; taslak yalnızca sahibine görünür
drop policy if exists "listings_select_active" on public.listings;
drop policy if exists "listings_select_public" on public.listings;
create policy "listings_select_public" on public.listings
  for select using (status in ('active', 'sold', 'passive') or auth.uid() = user_id);

-- 3) Ayrıcalıklı alan koruması + sahip ilan durumunu değiştirebilsin
-- İzinli durumlar: draft (taslak), active (yayında), sold (satıldı), passive (pasif)
create or replace function public.protect_listing_privileged_fields()
returns trigger as $$
begin
  if current_user <> 'service_role' then
    if tg_op = 'INSERT' then
      new.is_featured := false;
      new.boost_score := 0;
      new.status := 'draft';
      if new.organization_id is not null and not exists (
        select 1 from public.organization_members m
        where m.organization_id = new.organization_id
          and m.user_id = auth.uid()
      ) then
        new.organization_id := null;
      end if;
      return new;
    end if;

    if new.is_featured is distinct from old.is_featured then
      new.is_featured := old.is_featured;
    end if;
    if new.boost_score is distinct from old.boost_score then
      new.boost_score := old.boost_score;
    end if;
    if new.organization_id is distinct from old.organization_id then
      new.organization_id := old.organization_id;
    end if;
    -- Sahip ilanını yayına alabilir, satıldı veya pasif yapabilir.
    if new.status is distinct from old.status then
      if new.status is null or new.status not in ('draft', 'active', 'sold', 'passive') then
        new.status := old.status;
      end if;
    end if;
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists protect_listing_privileged_fields on public.listings;
create trigger protect_listing_privileged_fields
  before insert or update on public.listings
  for each row execute function public.protect_listing_privileged_fields();

-- 4) Satıcı adı/türü: telefon içermez, herkese açık
drop function if exists public.get_listing_seller(uuid);
create function public.get_listing_seller(p_listing_id uuid)
returns table (
  seller_type text,
  seller_name text,
  verified boolean
)
language sql
stable
security definer
set search_path = public
as $$
  select
    case when l.organization_id is not null then 'Galeri' else 'Bireysel' end as seller_type,
    coalesce(org.name, p.full_name, 'Bireysel satıcı') as seller_name,
    coalesce(org.verification_status = 'approved', false) as verified
  from public.listings l
  left join public.organizations org on org.id = l.organization_id
  left join public.profiles p on p.id = l.user_id
  where l.id = p_listing_id
    and l.status in ('active', 'sold', 'passive')
  limit 1;
$$;
revoke all on function public.get_listing_seller(uuid) from public;
grant execute on function public.get_listing_seller(uuid) to anon, authenticated;

-- 5) Telefon: yalnızca yayındaki ilan için, ilan kimliğiyle tek sorgu (giriş gerekmez)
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
