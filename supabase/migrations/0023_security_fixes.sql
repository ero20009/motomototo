-- Güvenlik düzeltmeleri (0023)
-- Supabase SQL Editor'de bir kez çalıştırın.

-- 1) Spam sınırları: yetkisiz sayım sorununu gider (security definer)
create or replace function public.limit_listing_views()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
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
$$;

drop trigger if exists limit_listing_views on public.listing_views;
create trigger limit_listing_views
  before insert on public.listing_views
  for each row execute function public.limit_listing_views();

create or replace function public.limit_listing_reports()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select count(*) from public.listing_reports
      where listing_id = new.listing_id
        and created_at > now() - interval '1 hour') > 10 then
    raise exception 'Çok fazla şikayet kaydı. Lütfen daha sonra deneyin.';
  end if;
  return new;
end;
$$;

drop trigger if exists limit_listing_reports on public.listing_reports;
create trigger limit_listing_reports
  before insert on public.listing_reports
  for each row execute function public.limit_listing_reports();

-- 2) İlan içeriği değişince yeniden onaya düşür
create or replace function public.protect_listing_privileged_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(auth.role(), '') = 'service_role' then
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
    elsif old.status in ('draft', 'rejected') then
      new.status := old.status;
    end if;
  end if;

  -- İçerik değiştiyse yayındaki ilanı yeniden onaya düşür
  if old.status in ('active', 'sold', 'passive') and (
    new.category is distinct from old.category or
    new.brand is distinct from old.brand or
    new.model is distinct from old.model or
    new.year is distinct from old.year or
    new.mileage is distinct from old.mileage or
    new.fuel_type is distinct from old.fuel_type or
    new.transmission is distinct from old.transmission or
    new.price is distinct from old.price or
    new.currency is distinct from old.currency or
    new.city is distinct from old.city or
    new.description is distinct from old.description
  ) then
    new.status := 'draft';
  end if;

  return new;
end;
$$;

drop trigger if exists protect_listing_privileged_fields on public.listings;
create trigger protect_listing_privileged_fields
  before insert or update on public.listings
  for each row execute function public.protect_listing_privileged_fields();

-- listing_media veya listing_vehicle_info değişince üst ilanı onaya düşür
create or replace function public.reset_listing_to_draft_on_child_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_listing_id uuid;
begin
  if public.is_admin() then
    return coalesce(new, old);
  end if;
  v_listing_id := coalesce(new.listing_id, old.listing_id);
  if v_listing_id is not null then
    update public.listings
       set status = 'draft'
     where id = v_listing_id
       and status in ('active', 'sold', 'passive');
  end if;
  return coalesce(new, old);
end;
$$;

drop trigger if exists reset_listing_on_media_change on public.listing_media;
create trigger reset_listing_on_media_change
  before insert or update or delete on public.listing_media
  for each row execute function public.reset_listing_to_draft_on_child_change();

drop trigger if exists reset_listing_on_vehicle_info_change on public.listing_vehicle_info;
create trigger reset_listing_on_vehicle_info_change
  before insert or update or delete on public.listing_vehicle_info
  for each row execute function public.reset_listing_to_draft_on_child_change();

-- 3) organizations / organization_members RLS
alter table if exists public.organizations enable row level security;
alter table if exists public.organization_members enable row level security;

drop policy if exists "organizations_select_anon" on public.organizations;
create policy "organizations_select_anon"
  on public.organizations for select to anon using (true);

drop policy if exists "organizations_select_members" on public.organizations;
create policy "organizations_select_members"
  on public.organizations for select to authenticated using (
    public.is_admin() or exists (
      select 1 from public.organization_members m
      where m.organization_id = organizations.id
        and m.user_id = auth.uid()
    )
  );

drop policy if exists "organizations_update_members" on public.organizations;
create policy "organizations_update_members"
  on public.organizations for update to authenticated using (
    public.is_admin() or exists (
      select 1 from public.organization_members m
      where m.organization_id = organizations.id
        and m.user_id = auth.uid()
    )
  ) with check (
    public.is_admin() or exists (
      select 1 from public.organization_members m
      where m.organization_id = organizations.id
        and m.user_id = auth.uid()
    )
  );

drop policy if exists "organization_members_select_own" on public.organization_members;
create policy "organization_members_select_own"
  on public.organization_members for select to authenticated using (
    public.is_admin() or user_id = auth.uid()
  );

drop policy if exists "organization_members_admin_all" on public.organization_members;
create policy "organization_members_admin_all"
  on public.organization_members for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 4) Admin mesaj okuma: yalnızca şikayet edilen ilanların konuşmaları
drop policy if exists "messages_select_admin" on public.messages;
create policy "messages_select_admin"
  on public.messages for select using (
    public.is_admin() and exists (
      select 1
      from public.conversations c
      join public.listing_reports r on r.listing_id = c.listing_id
      where c.id = messages.conversation_id
    )
  );

notify pgrst, 'reload schema';
