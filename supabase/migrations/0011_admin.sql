-- Yönetici (admin) yetkisi ve güvenli /admin yönetimi
-- Supabase SQL Editor'de bir kez çalıştırın.

-- 1) profiles tablosuna yönetici alanı ekle
alter table public.profiles
  add column if not exists is_admin boolean not null default false;
alter table public.profiles
  add column if not exists is_banned boolean not null default false;
alter table public.profiles
  add column if not exists banned_until timestamptz;
alter table public.profiles
  add column if not exists ban_reason text;
alter table public.profiles
  add column if not exists is_suspicious boolean not null default false;
-- Yeni üyeler yönetici onayına kadar onaysız başlar; mevcut üyeler onaylı kalır.
alter table public.profiles
  add column if not exists is_approved boolean not null default true;
alter table public.profiles
  alter column is_approved set default false;

-- 2) Yönetici kontrolü için güvenli fonksiyon
--    (profiles politikası kendi tablosunu sorgularsa RLS sonsuz döngü hatası verir.)
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select coalesce(
    (select p.is_admin from public.profiles p where p.id = auth.uid()),
    false
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated, anon;

-- 3) Yönetici bayrağını kullanıcı değiştiremesin
create or replace function public.protect_profile_admin()
returns trigger as $$
begin
  if current_user in ('anon', 'authenticated') then
    if tg_op = 'INSERT' then
      new.is_admin := false;
      new.is_banned := false;
      new.banned_until := null;
      new.ban_reason := null;
      new.is_suspicious := false;
      new.is_approved := false;
    elsif tg_op = 'UPDATE' then
      if new.is_admin is distinct from old.is_admin then
        new.is_admin := old.is_admin;
      end if;
      -- Ban alanlarını yalnızca yönetici değiştirebilir
      if not public.is_admin() then
        if new.is_banned is distinct from old.is_banned
          or new.banned_until is distinct from old.banned_until
          or new.ban_reason is distinct from old.ban_reason
          or new.is_suspicious is distinct from old.is_suspicious
          or new.is_approved is distinct from old.is_approved then
          new.is_banned := old.is_banned;
          new.banned_until := old.banned_until;
          new.ban_reason := old.ban_reason;
          new.is_suspicious := old.is_suspicious;
          new.is_approved := old.is_approved;
        end if;
      end if;
    end if;
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists protect_profile_admin on public.profiles;
create trigger protect_profile_admin
  before insert or update on public.profiles
  for each row execute function public.protect_profile_admin();

-- 4) İlan medyası ve araç bilgileri yönetici okuyabilsin
drop policy if exists "listing_media_select_admin" on public.listing_media;
create policy "listing_media_select_admin" on public.listing_media
  for select using (public.is_admin());

drop policy if exists "listing_vehicle_info_select_admin" on public.listing_vehicle_info;
create policy "listing_vehicle_info_select_admin" on public.listing_vehicle_info
  for select using (public.is_admin());

-- 5) İlanları yönetici okuyabilsin (taslaklar dahil)
drop policy if exists "listings_select_admin" on public.listings;
create policy "listings_select_admin" on public.listings
  for select using (public.is_admin());

-- 6) Yönetici ilan durumu ve vitrin alanlarını güncelleyebilsin
drop policy if exists "listings_update_admin" on public.listings;
create policy "listings_update_admin" on public.listings
  for update using (public.is_admin()) with check (public.is_admin());

-- 7) Şikayetler: yönetici okuyabilsin ve sonuçlandırabilsin
alter table public.listing_reports
  add column if not exists status text not null default 'pending';

alter table public.listing_reports
  add column if not exists resolved_at timestamptz;

alter table public.listing_reports
  add column if not exists resolved_by uuid references public.profiles(id);

drop policy if exists "listing_reports_select_admin" on public.listing_reports;
create policy "listing_reports_select_admin" on public.listing_reports
  for select using (public.is_admin());

drop policy if exists "listing_reports_update_admin" on public.listing_reports;
create policy "listing_reports_update_admin" on public.listing_reports
  for update using (public.is_admin()) with check (public.is_admin());

-- 8) İlan ayrıcalıklı alan koruması: yönetici is_featured ve status değiştirebilsin
create or replace function public.protect_listing_privileged_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if current_user = 'service_role' then
    return new;
  end if;

  if public.is_admin() then
    -- Yönetici status değerini sınırlı kümede tutar
    if new.status is null or new.status not in ('draft', 'active', 'sold', 'passive', 'rejected') then
      new.status := old.status;
    end if;
    return new;
  end if;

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
  if new.status is distinct from old.status then
    if new.status is null or new.status not in ('draft', 'active', 'sold', 'passive') then
      new.status := old.status;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_listing_privileged_fields on public.listings;
create trigger protect_listing_privileged_fields
  before insert or update on public.listings
  for each row execute function public.protect_listing_privileged_fields();

-- 9) Mesaj denetimi: yönetici konuşma ve mesajları okuyabilsin (KVKK aydınlatması gerekir)
drop policy if exists "messages_select_admin" on public.messages;
create policy "messages_select_admin" on public.messages
  for select using (public.is_admin());

-- 10) Görüntülenme kayıtları: yönetici okuyabilsin
drop policy if exists "listing_views_select_admin" on public.listing_views;
create policy "listing_views_select_admin" on public.listing_views
  for select using (public.is_admin());

-- 10b) Görüntülenme sayıları (sayfalama sınırı olmadan)
create or replace function public.admin_listing_view_counts()
returns table(listing_id uuid, views bigint)
language sql security definer set search_path = public stable as $$
  select lv.listing_id, count(*)::bigint as views
  from public.listing_views lv
  where public.is_admin()
  group by lv.listing_id;
$$;
revoke all on function public.admin_listing_view_counts() from public;
grant execute on function public.admin_listing_view_counts() to authenticated;

-- 10c) Mağaza onayı: yönetici organizasyonları okuyabilsin ve onaylayabilsin
drop policy if exists "organizations_select_admin" on public.organizations;
create policy "organizations_select_admin" on public.organizations
  for select using (public.is_admin());

drop policy if exists "organizations_update_admin" on public.organizations;
create policy "organizations_update_admin" on public.organizations
  for update using (public.is_admin()) with check (public.is_admin());

-- 11) Yönetici işlem kayıtları
create table if not exists public.admin_logs (
  id bigint generated always as identity primary key,
  admin_id uuid not null references public.profiles(id) on delete cascade,
  action text not null,
  target_type text,
  target_id text,
  details jsonb,
  created_at timestamptz not null default now()
);

alter table public.admin_logs enable row level security;

drop policy if exists "admin_logs_select_admin" on public.admin_logs;
create policy "admin_logs_select_admin" on public.admin_logs
  for select using (public.is_admin());

drop policy if exists "admin_logs_insert_admin" on public.admin_logs;
create policy "admin_logs_insert_admin" on public.admin_logs
  for insert with check (public.is_admin() and admin_id = auth.uid());

-- 12) Yönetici yetki enforcement trigger'ları
--    Kullanıcı engellendi ise listing/güncelleme engeller; rejected status korunur
create or replace function public.enforce_moderation()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.is_admin() then return new; end if;
  if exists (select 1 from profiles where id = auth.uid() and is_banned
             and (banned_until is null or banned_until > now())) then
    raise exception 'Hesabınız engellenmiştir';
  end if;
  if exists (select 1 from profiles where id = auth.uid() and is_approved = false) then
    raise exception 'Hesabınız yönetici onayı bekliyor';
  end if;
  if tg_table_name = 'listings' and tg_op = 'UPDATE' then
    if old.status = 'rejected' then new.status := old.status; end if;
  end if;
  return new;
end $$;

drop trigger if exists enforce_moderation on public.listings;
create trigger enforce_moderation before insert or update on public.listings
  for each row execute function public.enforce_moderation();

drop trigger if exists enforce_moderation on public.messages;
create trigger enforce_moderation before insert on public.messages
  for each row execute function public.enforce_moderation();

-- 12) Grant'lar
grant usage on schema public to authenticated, anon;
-- Anonim ziyaretçi (girişsiz) ilanları okuyabilsin
grant select on public.listings to anon;
grant select on public.listing_media to anon;
grant select on public.listing_vehicle_info to anon;
grant select on public.organizations to anon;
grant insert on public.listing_views to anon;
grant usage, select on sequence public.listing_views_id_seq to anon;
grant execute on function public.get_listing_seller(uuid) to anon;
grant execute on function public.get_seller_phone(uuid) to anon;
grant select, update on public.profiles to authenticated;
grant select, update on public.listings to authenticated;
grant select on public.listing_media to authenticated;
grant select on public.listing_vehicle_info to authenticated;
grant select, update on public.listing_reports to authenticated;
grant usage, select on sequence public.listing_reports_id_seq to authenticated;
grant select on public.conversations to authenticated;
grant select on public.messages to authenticated;
grant select on public.listing_views to authenticated;
grant usage, select on sequence public.listing_views_id_seq to authenticated;
grant select, insert on public.admin_logs to authenticated;
grant usage, select on sequence public.admin_logs_id_seq to authenticated;
grant select, update on public.organizations to authenticated;
grant select on public.organization_members to authenticated;
grant execute on function public.is_admin() to authenticated, anon;
grant execute on function public.enforce_moderation() to authenticated, anon;

-- 14) Mağaza: verification_status alanını yalnızca yönetici değiştirebilsin
-- organizations tablosunda verification_status varsayılanı 'pending' olsun
alter table public.organizations
  alter column verification_status set default 'pending';

create or replace function public.protect_organization_verification()
returns trigger as $$
begin
  if tg_op = 'INSERT' then
    -- Yeni mağazalar her zaman 'pending' olarak başlar
    new.verification_status := 'pending';
  elsif tg_op = 'UPDATE' then
    if current_user in ('anon', 'authenticated') and not public.is_admin() then
      if new.verification_status is distinct from old.verification_status then
        new.verification_status := old.verification_status;
      end if;
    end if;
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists protect_organization_verification on public.organizations;
create trigger protect_organization_verification
  before insert or update on public.organizations
  for each row execute function public.protect_organization_verification();

-- 15) Profil kuralları (yönetici tüm profilleri okuyabilsin ve güncelleyebilsin)
drop policy if exists "profiles_select_admin" on public.profiles;
create policy "profiles_select_admin" on public.profiles
  for select using (public.is_admin());

drop policy if exists "profiles_update_admin" on public.profiles;
create policy "profiles_update_admin" on public.profiles
  for update using (public.is_admin()) with check (public.is_admin());

-- 16) PostgREST şema önbelleğini yenile (yeni fonksiyonlar hemen görünsün)
notify pgrst, 'reload schema';
