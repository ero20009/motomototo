-- RLS etkinleştir
alter table if exists public.listings enable row level security;
alter table if exists public.listing_media enable row level security;
alter table if exists public.listing_vehicle_info enable row level security;
alter table if exists public.messages enable row level security;
alter table if exists public.conversations enable row level security;
alter table if exists public.profiles enable row level security;
alter table if exists public.listing_views enable row level security;
alter table if exists public.listing_reports enable row level security;

-- listings: aktif, satıldı ve pasif ilanlar okunur; taslak yalnız sahibine görünür
drop policy if exists "listings_select_active" on public.listings;
drop policy if exists "listings_select_public" on public.listings;
create policy "listings_select_public" on public.listings
  for select using (status in ('active', 'sold', 'passive') or auth.uid() = user_id);

-- listings: giriş yapmış kullanıcı kendi adına ilan ekler
drop policy if exists "listings_insert_own" on public.listings;
create policy "listings_insert_own" on public.listings
  for insert with check (auth.uid() = user_id);

-- listings: yalnızca sahip günceller/siler
drop policy if exists "listings_update_own" on public.listings;
create policy "listings_update_own" on public.listings
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "listings_delete_own" on public.listings;
create policy "listings_delete_own" on public.listings
  for delete using (auth.uid() = user_id);

-- listing_media: ilan sahibi yönetir, herkes okur
drop policy if exists "listing_media_select_all" on public.listing_media;
drop policy if exists "listing_media_select_public" on public.listing_media;
create policy "listing_media_select_public" on public.listing_media
  for select using (
    exists (
      select 1 from public.listings l
      where l.id = listing_id
        and (l.status in ('active', 'sold', 'passive') or l.user_id = auth.uid())
    )
  );

drop policy if exists "listing_media_manage_owner" on public.listing_media;
create policy "listing_media_manage_owner" on public.listing_media
  for all using (
    exists (select 1 from public.listings l where l.id = listing_id and l.user_id = auth.uid())
  ) with check (
    exists (select 1 from public.listings l where l.id = listing_id and l.user_id = auth.uid())
  );

-- listing_vehicle_info: ilan sahibi yönetir, herkes okur
drop policy if exists "listing_vehicle_info_select_all" on public.listing_vehicle_info;
drop policy if exists "listing_vehicle_info_select_public" on public.listing_vehicle_info;
create policy "listing_vehicle_info_select_public" on public.listing_vehicle_info
  for select using (
    exists (
      select 1 from public.listings l
      where l.id = listing_id
        and (l.status in ('active', 'sold', 'passive') or l.user_id = auth.uid())
    )
  );

drop policy if exists "listing_vehicle_info_manage_owner" on public.listing_vehicle_info;
create policy "listing_vehicle_info_manage_owner" on public.listing_vehicle_info
  for all using (
    exists (select 1 from public.listings l where l.id = listing_id and l.user_id = auth.uid())
  ) with check (
    exists (select 1 from public.listings l where l.id = listing_id and l.user_id = auth.uid())
  );

-- messages: yalnızca konuşma katılımcıları okur/yazar
drop policy if exists "messages_select_participants" on public.messages;
create policy "messages_select_participants" on public.messages
  for select using (
    exists (select 1 from public.conversations c where c.id = conversation_id and (c.buyer_id = auth.uid() or c.seller_id = auth.uid()))
  );

drop policy if exists "messages_insert_participants" on public.messages;
create policy "messages_insert_participants" on public.messages
  for insert with check (
    auth.uid() = sender_id and
    exists (select 1 from public.conversations c where c.id = conversation_id and (c.buyer_id = auth.uid() or c.seller_id = auth.uid()))
  );

-- conversations: katılımcılar okur
drop policy if exists "conversations_select_participants" on public.conversations;
create policy "conversations_select_participants" on public.conversations
  for select using (buyer_id = auth.uid() or seller_id = auth.uid());

drop policy if exists "conversations_update_participants" on public.conversations;
create policy "conversations_update_participants" on public.conversations
  for update using (buyer_id = auth.uid() or seller_id = auth.uid())
  with check (buyer_id = auth.uid() or seller_id = auth.uid());

drop policy if exists "conversations_insert_buyer" on public.conversations;
drop policy if exists "conversations_insert_verified" on public.conversations;
create policy "conversations_insert_verified" on public.conversations
  for insert with check (
    buyer_id = auth.uid()
    and exists (
      select 1 from public.listings l
      where l.id = listing_id
        and l.user_id = seller_id
    )
  );

-- profiles: kullanıcı yalnızca kendi profilini okur (kişisel veriler herkese açık olmaz)
drop policy if exists "profiles_select_all" on public.profiles;
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

revoke select on public.profiles from anon;

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- listing_views: herkes ekleyebilir (spam koruması uygulama/trigger ile yapılmalı)
drop policy if exists "listing_views_insert_all" on public.listing_views;
create policy "listing_views_insert_all" on public.listing_views
  for insert with check (true);

-- listing_reports: yalnızca giriş yapmış kullanıcı kendi adına şikayet ekleyebilir
drop policy if exists "listing_reports_insert_all" on public.listing_reports;
drop policy if exists "listing_reports_insert_own" on public.listing_reports;
create policy "listing_reports_insert_own" on public.listing_reports
  for insert with check (auth.uid() is not null and reporter_id = auth.uid());
revoke insert on public.listing_reports from anon;

-- Ayrıcalıklı alan koruması: is_featured, boost_score, status, organization_id
-- yalnızca servis rolü veya sahip tarafından değiştirilemez (status hariç, sahip taslak->aktif yapabilir)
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
    -- Sahip ilanını yayına alabilir, satıldı veya pasif yapabilir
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

-- Tekrar eden görüntüleme/şikayet kayıtlarını sınırla (spam koruması)
alter table public.listing_views add column if not exists client_key text;

create or replace function public.limit_listing_views()
returns trigger as $$
declare
  v_headers jsonb;
  v_ip text;
begin
  begin
    v_headers := coalesce(current_setting('request.headers', true)::jsonb, '{}'::jsonb);
    v_ip := coalesce(v_headers ->> 'x-forwarded-for', v_headers ->> 'cf-connecting-ip', '');
  exception when others then
    v_ip := '';
  end;

  v_ip := trim(split_part(coalesce(v_ip, ''), ',', 1));
  if length(v_ip) > 0 then
    new.client_key := md5(v_ip || '|' || new.listing_id::text);
  end if;

  if (select count(*) from public.listing_views
      where listing_id = new.listing_id
        and created_at > now() - interval '1 hour') > 1000 then
    raise exception 'Çok fazla görüntüleme kaydı. Lütfen daha sonra deneyin.';
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists limit_listing_views on public.listing_views;
create trigger limit_listing_views
  before insert on public.listing_views
  for each row execute function public.limit_listing_views();

create or replace function public.limit_listing_reports()
returns trigger as $$
begin
  if (select count(*) from public.listing_reports
      where listing_id = new.listing_id
        and created_at > now() - interval '1 hour') > 10 then
    raise exception 'Çok fazla şikayet kaydı. Lütfen daha sonra deneyin.';
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists limit_listing_reports on public.listing_reports;
create trigger limit_listing_reports
  before insert on public.listing_reports
  for each row execute function public.limit_listing_reports();

-- Aynı kullanıcıdan tekrar kaydı engelle
do $$ begin
  if not exists (select 1 from pg_indexes where indexname = 'uniq_listing_view_user') then
    create unique index uniq_listing_view_user on public.listing_views (listing_id, viewer_id) where viewer_id is not null;
  end if;
  if not exists (select 1 from pg_indexes where indexname = 'uniq_listing_report_user') then
    create unique index uniq_listing_report_user on public.listing_reports (listing_id, reporter_id) where reporter_id is not null;
  end if;
  if not exists (select 1 from pg_indexes where indexname = 'uniq_listing_view_client') then
    create unique index uniq_listing_view_client on public.listing_views (listing_id, client_key) where client_key is not null;
  end if;
end $$;

-- Sohbet tarafları değiştirilemez: buyer_id, seller_id, listing_id korunur
create or replace function public.lock_conversation_parties()
returns trigger language plpgsql as $$
begin
  if new.buyer_id is distinct from old.buyer_id
     or new.seller_id is distinct from old.seller_id
     or new.listing_id is distinct from old.listing_id then
    raise exception 'Sohbet tarafları değiştirilemez';
  end if;
  return new;
end $$;

drop trigger if exists lock_conversation_parties on public.conversations;
create trigger lock_conversation_parties before update on public.conversations
for each row execute function public.lock_conversation_parties();