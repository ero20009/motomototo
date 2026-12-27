-- Yönetici (admin) yetkisi ve güvenli /admin yönetimi
-- Supabase SQL Editor'de bir kez çalıştırın.

-- 1) profiles tablosuna yönetici alanı ekle
alter table public.profiles
  add column if not exists is_admin boolean not null default false;

-- 2) Yöneticiler profilleri okuyabilsin
drop policy if exists "profiles_select_admin" on public.profiles;
create policy "profiles_select_admin" on public.profiles
  for select using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.is_admin = true
    )
  );

-- 3) Yönetici bayrağını kullanıcı değiştiremesin
create or replace function public.protect_profile_admin()
returns trigger as $$
begin
  if current_user <> 'service_role' then
    if tg_op = 'INSERT' then
      new.is_admin := false;
    elsif tg_op = 'UPDATE' then
      if new.is_admin is distinct from old.is_admin then
        new.is_admin := old.is_admin;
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

-- 4) İlanları yönetici okuyabilsin (taslaklar dahil)
drop policy if exists "listings_select_admin" on public.listings;
create policy "listings_select_admin" on public.listings
  for select using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.is_admin = true
    )
  );

-- 5) Yönetici ilan durumu ve vitrin alanlarını güncelleyebilsin
drop policy if exists "listings_update_admin" on public.listings;
create policy "listings_update_admin" on public.listings
  for update using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.is_admin = true
    )
  ) with check (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.is_admin = true
    )
  );

-- 6) İlan medyası ve araç bilgileri yönetici okuyabilsin
drop policy if exists "listing_media_select_admin" on public.listing_media;
create policy "listing_media_select_admin" on public.listing_media
  for select using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.is_admin = true
    )
  );

drop policy if exists "listing_vehicle_info_select_admin" on public.listing_vehicle_info;
create policy "listing_vehicle_info_select_admin" on public.listing_vehicle_info
  for select using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.is_admin = true
    )
  );

-- 7) Şikayetler: yönetici okuyabilsin ve sonuçlandırabilsin
alter table public.listing_reports
  add column if not exists status text not null default 'pending';

alter table public.listing_reports
  add column if not exists resolved_at timestamptz;

alter table public.listing_reports
  add column if not exists resolved_by uuid references public.profiles(id);

drop policy if exists "listing_reports_select_admin" on public.listing_reports;
create policy "listing_reports_select_admin" on public.listing_reports
  for select using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.is_admin = true
    )
  );

drop policy if exists "listing_reports_update_admin" on public.listing_reports;
create policy "listing_reports_update_admin" on public.listing_reports
  for update using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.is_admin = true
    )
  ) with check (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.is_admin = true
    )
  );

-- 8) İlan ayrıcalıklı alan koruması: yönetici is_featured ve status değiştirebilsin
create or replace function public.protect_listing_privileged_fields()
returns trigger as $$
declare
  v_is_admin boolean;
begin
  if current_user = 'service_role' then
    return new;
  end if;

  select coalesce(is_admin, false) into v_is_admin
  from public.profiles where id = auth.uid();

  if v_is_admin then
    -- Yönetici status değerini sınırlı kümede tutar
    if new.status is null or new.status not in ('draft', 'active', 'sold', 'passive') then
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

-- 9) Grant'lar
grant select, update on public.profiles to authenticated;
grant select, update on public.listings to authenticated;
grant select on public.listing_media to authenticated;
grant select on public.listing_vehicle_info to authenticated;
grant select, update on public.listing_reports to authenticated;
grant usage, select on sequence public.listing_reports_id_seq to authenticated;
