-- Güvenlik sertleştirmesi: Supabase SQL Editor'de bir kez çalıştırın.
-- (Önce supabase/security-profiles.sql dosyasını çalıştırdıysanız o adım zaten tamam.)

-- 1) Ayrıcalıklı ilan alanları: INSERT sırasında da koru.
-- Kullanıcı yeni ilan eklerken is_featured, boost_score, status veya organization_id değerlerini
-- kendisi belirleyemez. organization_id yalnızca üyesi olduğu kuruluş için kabul edilir.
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
    -- status: sahip draft/active/sold/passive geçişlerini yapabilir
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

-- 2) Şikayetler: yalnızca giriş yapmış kullanıcı şikayet edebilir.
-- Anonim şikayetlerle bir ilanın saatlik şikayet sınırı doldurulamaz.
drop policy if exists "listing_reports_insert_all" on public.listing_reports;
drop policy if exists "herkes sikayet ekleyebilir" on public.listing_reports;
drop policy if exists "listing_reports_insert_own" on public.listing_reports;
create policy "listing_reports_insert_own" on public.listing_reports
  for insert with check (auth.uid() is not null and reporter_id = auth.uid());

revoke insert on public.listing_reports from anon;
revoke usage, select on sequence public.listing_reports_id_seq from anon;

-- 3) Görüntülenmeler: aynı ziyaretçi aynı ilanı saniyeler içinde tekrar saydırmasın.
-- Ziyaretçinin IP adresi saklanmaz; yalnızca tek yönlü özet (hash) tutulur.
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

create unique index if not exists uniq_listing_view_client
  on public.listing_views (listing_id, client_key)
  where client_key is not null;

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
