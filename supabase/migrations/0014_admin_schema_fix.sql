-- Admin panel semasi ve yetki duzeltmeleri.
-- SQL Editor'de parcalar halinde calistirin (buyuk tek blok hata verebiliyor).
-- Bu dosyadaki tum ifadeler canlida basariyla uygulandi.

-- 1) Eksik sutunlar
alter table public.profiles add column if not exists is_approved boolean not null default false;
alter table public.profiles add column if not exists is_banned boolean not null default false;
alter table public.profiles add column if not exists banned_until timestamptz;
alter table public.profiles add column if not exists ban_reason text;
alter table public.profiles add column if not exists is_suspicious boolean not null default false;
alter table public.listing_reports add column if not exists status text not null default 'pending';
alter table public.listing_reports add column if not exists resolved_at timestamptz;
alter table public.listing_reports add column if not exists resolved_by uuid;
alter table public.organizations add column if not exists tax_doc_path text;
alter table public.organizations add column if not exists license_doc_path text;

-- 2) admin_logs tablosu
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
grant select, insert on public.admin_logs to authenticated;
grant usage, select on sequence public.admin_logs_id_seq to authenticated;

-- 3) admin_logs politikalari
drop policy if exists "admin_logs_select_admin" on public.admin_logs;
create policy "admin_logs_select_admin" on public.admin_logs for select to authenticated using (public.is_admin());
drop policy if exists "admin_logs_insert_admin" on public.admin_logs;
create policy "admin_logs_insert_admin" on public.admin_logs for insert to authenticated with check (public.is_admin() and admin_id = auth.uid());

-- 4) Yonetici politikalari: profiller ve sikayetler
drop policy if exists "Admin tum profilleri guncelleyebilir" on public.profiles;
create policy "Admin tum profilleri guncelleyebilir" on public.profiles for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "Admin tum sikayetleri gorebilir" on public.listing_reports;
create policy "Admin tum sikayetleri gorebilir" on public.listing_reports for select to authenticated using (public.is_admin());
drop policy if exists "Admin sikayetleri sonlandirabilir" on public.listing_reports;
create policy "Admin sikayetleri sonlandirabilir" on public.listing_reports for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- 5) Yonetici politikalari: kurumsal magazalar + yetkiler
drop policy if exists "Admin tum kurumsal magazalari gorebilir" on public.organizations;
create policy "Admin tum kurumsal magazalari gorebilir" on public.organizations for select to authenticated using (public.is_admin());
drop policy if exists "Admin kurumsal magazalari onaylayabilir" on public.organizations;
create policy "Admin kurumsal magazalari onaylayabilir" on public.organizations for update to authenticated using (public.is_admin()) with check (public.is_admin());
grant select, update on public.profiles to authenticated;
grant select, update on public.listing_reports to authenticated;
grant select, update on public.organizations to authenticated;

-- 6) Profil koruma tetikleyicisi: kullanici kendini onaylayamaz/engelini kaldiramaz/yonetici yapamaz
create or replace function public.protect_profile_admin()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if coalesce(auth.role(), '') in ('', 'service_role') then return new; end if;
  if public.is_admin() then return new; end if;
  if tg_op = 'INSERT' then
    new.is_admin := false;
    new.is_approved := false;
    new.is_banned := false;
    new.is_suspicious := false;
    new.banned_until := null;
    new.ban_reason := null;
    return new;
  end if;
  new.is_admin := old.is_admin;
  new.is_approved := old.is_approved;
  new.is_banned := old.is_banned;
  new.is_suspicious := old.is_suspicious;
  new.banned_until := old.banned_until;
  new.ban_reason := old.ban_reason;
  return new;
end; $$;
drop trigger if exists protect_profile_admin on public.profiles;
create trigger protect_profile_admin before insert or update on public.profiles for each row execute function public.protect_profile_admin();

-- 7) Eksik profilleri tamamla, mevcut profilleri onayli yap (full_name zorunlu)
insert into public.profiles (id, full_name, phone, is_approved)
select u.id,
       coalesce(nullif(u.raw_user_meta_data->>'full_name', ''), split_part(u.email, '@', 1), 'Kullanici'),
       nullif(u.raw_user_meta_data->>'phone', ''),
       true
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id);
-- Onay bekleyen üyeler otomatik onaylanmaz; yönetici panelinden onaylanmalıdır.

-- 8) Yeni uyeler icin public.profiles satiri olustur (onaysiz baslar)
create or replace function public.handle_new_user_profile()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (new.id,
          coalesce(nullif(new.raw_user_meta_data->>'full_name', ''), split_part(new.email, '@', 1), 'Kullanici'),
          nullif(new.raw_user_meta_data->>'phone', ''))
  on conflict (id) do nothing;
  return new;
end; $$;
drop trigger if exists on_auth_user_created_public on auth.users;
create trigger on_auth_user_created_public after insert on auth.users for each row execute function public.handle_new_user_profile();

-- 9) Moderasyon: onaysiz/engelli uye ilan ve mesaj yazamaz; reddedilen ilan durumu degismez
create or replace function public.enforce_moderation()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if coalesce(auth.role(), '') in ('', 'service_role') then return new; end if;
  if public.is_admin() then return new; end if;
  if exists (select 1 from public.profiles where id = auth.uid() and is_banned and (banned_until is null or banned_until > now())) then
    raise exception 'Hesabınız engellenmiştir.';
  end if;
  if not exists (select 1 from public.profiles where id = auth.uid() and is_approved = true) then
    raise exception 'Hesabınız yönetici onayı bekliyor. Onaylandıktan sonra işlem yapabilirsiniz.';
  end if;
  if tg_table_name = 'listings' and tg_op = 'UPDATE' then
    if old.status = 'rejected' then new.status := old.status; end if;
  end if;
  return new;
end; $$;
drop trigger if exists enforce_moderation on public.listings;
create trigger enforce_moderation before insert or update on public.listings for each row execute function public.enforce_moderation();
drop trigger if exists enforce_moderation on public.messages;
create trigger enforce_moderation before insert on public.messages for each row execute function public.enforce_moderation();

-- 9b) Engelli/onaysiz kullanici diger tablolarda da islem yapamaz
drop trigger if exists enforce_moderation on public.organizations;
create trigger enforce_moderation before insert or update on public.organizations for each row execute function public.enforce_moderation();
drop trigger if exists enforce_moderation on public.listing_reports;
create trigger enforce_moderation before insert on public.listing_reports for each row execute function public.enforce_moderation();
drop trigger if exists enforce_moderation on public.conversations;
create trigger enforce_moderation before insert on public.conversations for each row execute function public.enforce_moderation();

-- 10) Uygulamanin ihtiyac duydugu tablo yetkileri (authenticated rolu)
grant select, insert, update, delete on public.listings to authenticated;
grant select, insert, update on public.messages to authenticated;
grant select, insert, update on public.conversations to authenticated;
grant select, insert on public.listing_reports to authenticated;
grant select, insert on public.listing_media to authenticated;

-- 11) Ilan silinirken ilgili kayitlar otomatik silinsin
do $$
declare r record;
begin
  for r in
    select tc.table_name, tc.constraint_name
    from information_schema.table_constraints tc
    join information_schema.key_column_usage kcu using (constraint_name, table_schema)
    join information_schema.referential_constraints rc using (constraint_name, table_schema)
    join information_schema.constraint_column_usage ccu on ccu.constraint_name = rc.unique_constraint_name
    where tc.constraint_type = 'FOREIGN KEY' and tc.table_schema = 'public'
      and kcu.column_name = 'listing_id' and ccu.table_name = 'listings'
  loop
    execute format('alter table public.%I drop constraint %I', r.table_name, r.constraint_name);
  end loop;
end $$;

do $$
begin
  if to_regclass('public.listing_media') is not null then
    begin alter table public.listing_media add constraint listing_media_listing_id_fkey foreign key (listing_id) references public.listings(id) on delete cascade; exception when duplicate_object then null; end;
  end if;
  if to_regclass('public.listing_vehicle_info') is not null then
    begin alter table public.listing_vehicle_info add constraint listing_vehicle_info_listing_id_fkey foreign key (listing_id) references public.listings(id) on delete cascade; exception when duplicate_object then null; end;
  end if;
  if to_regclass('public.listing_reports') is not null then
    begin alter table public.listing_reports add constraint listing_reports_listing_id_fkey foreign key (listing_id) references public.listings(id) on delete cascade; exception when duplicate_object then null; end;
  end if;
  if to_regclass('public.listing_views') is not null then
    begin alter table public.listing_views add constraint listing_views_listing_id_fkey foreign key (listing_id) references public.listings(id) on delete cascade; exception when duplicate_object then null; end;
  end if;
  if to_regclass('public.conversations') is not null then
    begin alter table public.conversations add constraint conversations_listing_id_fkey foreign key (listing_id) references public.listings(id) on delete cascade; exception when duplicate_object then null; end;
  end if;
end $$;
notify pgrst, 'reload schema';
