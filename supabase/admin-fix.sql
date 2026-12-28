-- Yönetim paneli yazma düzeltmesi:
-- "Durum güncellenemedi: kayıt bulunamadı veya yetki yok."
-- Supabase SQL Editor'de bu dosyanın TAMAMINI çalıştırın.

-- 1) Yönetici kontrol fonksiyonu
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

-- 2) Yönetici ilanları okuyabilsin ve güncelleyebilsin
drop policy if exists "listings_select_admin" on public.listings;
create policy "listings_select_admin" on public.listings
  for select using (public.is_admin());

drop policy if exists "listings_update_admin" on public.listings;
create policy "listings_update_admin" on public.listings
  for update using (public.is_admin()) with check (public.is_admin());

-- 3) İlan alanları koruması: yönetici her durumu yazabilsin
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

-- 4) Moderasyon: engelli veya onaysız üye ilan/mesaj yazmasın
create or replace function public.enforce_moderation()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.is_admin() then return new; end if;
  if exists (select 1 from public.profiles where id = auth.uid() and is_banned
             and (banned_until is null or banned_until > now())) then
    raise exception 'Hesabınız engellenmiştir';
  end if;
  if exists (select 1 from public.profiles where id = auth.uid() and is_approved = false) then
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

-- 5) Yönetici işlem kayıtları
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

-- 6) İzinler
grant usage on schema public to authenticated, anon;
grant select, update on public.listings to authenticated;
grant select on public.organization_members to authenticated;
grant select, update on public.profiles to authenticated;
grant select, update on public.organizations to authenticated;
grant select, update on public.listing_reports to authenticated;
grant select, insert on public.admin_logs to authenticated;
grant usage, select on sequence public.admin_logs_id_seq to authenticated;
grant execute on function public.is_admin() to authenticated, anon;
grant execute on function public.enforce_moderation() to authenticated, anon;

-- 7) Şema önbelleğini yenile
notify pgrst, 'reload schema';
