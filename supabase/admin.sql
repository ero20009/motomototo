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

-- 3) Yöneticiler profilleri okuyabilsin ve ban alanlarını güncelleyebilsin
drop policy if exists "profiles_select_admin" on public.profiles;
create policy "profiles_select_admin" on public.profiles
  for select using (public.is_admin());

drop policy if exists "profiles_update_admin" on public.profiles;
create policy "profiles_update_admin" on public.profiles
  for update using (public.is_admin()) with check (public.is_admin());

-- 4) Yönetici bayrağını kullanıcı değiştiremesin
create or replace function public.protect_profile_admin()
returns trigger as $$
begin
  if current_user <> 'service_role' then
    if tg_op = 'INSERT' then
      new.is_admin := false;
      new.is_banned := false;
      new.banned_until := null;
      new.ban_reason := null;
      new.is_suspicious := false;
    elsif tg_op = 'UPDATE' then
      if new.is_admin is distinct from old.is_admin then
        new.is_admin := old.is_admin;
      end if;
      -- Ban alanlarını yalnızca yönetici değiştirebilir
      if not public.is_admin() then
        if new.is_banned is distinct from old.is_banned
          or new.banned_until is distinct from old.banned_until
          or new.ban_reason is distinct from old.ban_reason
          or new.is_suspicious is distinct from old.is_suspicious then
          new.is_banned := old.is_banned;
          new.banned_until := old.banned_until;
          new.ban_reason := old.ban_reason;
          new.is_suspicious := old.is_suspicious;
        end if;
      end if;
    end if;
  end if;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists protect_profile_admin on public.profiles;
create trigger protect_profile_admin
  before insert or update on public.profiles
  for each row execute function public.protect_profile_admin();

-- 5) İlanları yönetici okuyabilsin (taslaklar dahil)
drop policy if exists "listings_select_admin" on public.listings;
create policy "listings_select_admin" on public.listings
  for select using (public.is_admin());

-- 6) Yönetici ilan durumu ve vitrin alanlarını güncelleyebilsin
drop policy if exists "listings_update_admin" on public.listings;
create policy "listings_update_admin" on public.listings
  for update using (public.is_admin()) with check (public.is_admin());

-- 7) İlan medyası ve araç bilgileri yönetici okuyabilsin
drop policy if exists "listing_media_select_admin" on public.listing_media;
create policy "listing_media_select_admin" on public.listing_media
  for select using (public.is_admin());

drop policy if exists "listing_vehicle_info_select_admin" on public.listing_vehicle_info;
create policy "listing_vehicle_info_select_admin" on public.listing_vehicle_info
  for select using (public.is_admin());

-- 8) Şikayetler: yönetici okuyabilsin ve sonuçlandırabilsin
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

-- 8b) Görüntülenme kayıtları: yönetici okuyabilsin
drop policy if exists "listing_views_select_admin" on public.listing_views;
create policy "listing_views_select_admin" on public.listing_views
  for select using (public.is_admin());

-- 9) Mesaj denetimi: yönetici konuşma ve mesajları okuyabilsin
drop policy if exists "conversations_select_admin" on public.conversations;
create policy "conversations_select_admin" on public.conversations
  for select using (public.is_admin());

drop policy if exists "messages_select_admin" on public.messages;
create policy "messages_select_admin" on public.messages
  for select using (public.is_admin());

-- 10) İlan ayrıcalıklı alan koruması: yönetici status/vitrin değiştirebilsin
create or replace function public.protect_listing_privileged_fields()
returns trigger as $$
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
$$ language plpgsql;

drop trigger if exists protect_listing_privileged_fields on public.listings;
create trigger protect_listing_privileged_fields
  before insert or update on public.listings
  for each row execute function public.protect_listing_privileged_fields();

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

-- 12) Site ayarları
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles(id)
);

alter table public.site_settings enable row level security;

drop policy if exists "site_settings_select_admin" on public.site_settings;
create policy "site_settings_select_admin" on public.site_settings
  for select using (public.is_admin());

drop policy if exists "site_settings_upsert_admin" on public.site_settings;
create policy "site_settings_upsert_admin" on public.site_settings
  for insert with check (public.is_admin());

drop policy if exists "site_settings_update_admin" on public.site_settings;
create policy "site_settings_update_admin" on public.site_settings
  for update using (public.is_admin()) with check (public.is_admin());

-- 13) Grant'lar
grant usage on schema public to authenticated;
grant select, update on public.profiles to authenticated;
grant select, update on public.listings to authenticated;
grant select on public.listing_media to authenticated;
grant select on public.listing_vehicle_info to authenticated;
grant select, update on public.listing_reports to authenticated;
grant usage, select on sequence public.listing_reports_id_seq to authenticated;
grant select on public.conversations to authenticated;
grant select on public.messages to authenticated;
grant select on public.listing_views to authenticated;
grant select, insert on public.admin_logs to authenticated;
grant usage, select on sequence public.admin_logs_id_seq to authenticated;
grant select, insert, update on public.site_settings to authenticated;
grant execute on function public.is_admin() to authenticated, anon;

-- 14) PostgREST şema önbelleğini yenile (yeni fonksiyonlar hemen görünsün)
notify pgrst, 'reload schema';
