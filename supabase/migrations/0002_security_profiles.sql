-- KVKK / kişisel veri koruması: profiles tablosunu herkese kapat.
-- Supabase SQL Editor'de bir kez çalıştırın.

-- 1) profiles: kullanıcı yalnızca kendi profilini okuyabilir
drop policy if exists "profiles_select_all" on public.profiles;
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

-- Anonim (giriş yapmamış) kullanıcının tabloyu doğrudan okuma iznini kaldır
revoke select on public.profiles from anon;

-- 2) İlan detayı için güvenli satıcı bilgisi:
-- Yalnızca tek bir ilanın satıcı adını, türünü ve onay durumunu döndürür (telefon içermez).
-- Böylece tüm profiller toplu çekilemez; telefon get_seller_phone ile ayrı alınır.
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
