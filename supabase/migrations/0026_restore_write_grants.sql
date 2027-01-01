-- Canlı sistem düzeltmeleri (0026)
-- Supabase SQL Editor'de bir kez çalıştırın.
-- Canlıda tespit edilen eksikler:
--   1) authenticated rolünde listings/listing_media/listing_vehicle_info
--      INSERT ve DELETE yetkisi yok (ilan verme, fotoğraf ekleme, ilan silme bozuk).
--   2) listing_views.client_key kolonu yok; görüntülenme sayacı trigger'ı hata veriyor.
--   3) listing_views / listing_reports yazma izinleri ve dizi (sequence) izinleri eksik.

-- 1) Eksik kolonlar
alter table public.listing_views add column if not exists viewer_id uuid;
alter table public.listing_views add column if not exists client_key text;
alter table public.profiles add column if not exists address text;

create index if not exists listing_views_listing_idx on public.listing_views (listing_id);
create unique index if not exists uniq_listing_view_client
  on public.listing_views (listing_id, client_key)
  where client_key is not null;

-- 2) Görüntülenme sayacı trigger'ı (client_key artık mevcut)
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

-- 3) Tablo izinleri (RLS kuralları aynen geçerli kalır)
grant usage on schema public to anon, authenticated;

grant select on public.listings to anon;
grant select, insert, update, delete on public.listings to authenticated;

grant select on public.listing_media to anon;
grant select, insert, update, delete on public.listing_media to authenticated;

grant select on public.listing_vehicle_info to anon;
grant select, insert, update, delete on public.listing_vehicle_info to authenticated;

revoke select on public.organizations from anon;
grant select (id, name, verification_status) on public.organizations to anon;
grant select on public.organizations to authenticated;

revoke select on public.organization_members from anon;
grant select on public.organization_members to authenticated;

grant select, update on public.profiles to authenticated;

grant select, insert on public.listing_views to anon, authenticated;
grant select, insert on public.listing_reports to authenticated;
grant select, insert, update on public.conversations to authenticated;
grant select, insert, update on public.messages to authenticated;

grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.get_listing_seller(uuid) to anon, authenticated;
grant execute on function public.get_seller_phone(uuid) to anon, authenticated;

-- 4) Dizi (sequence) izinleri: var olan dizilere izin ver
do $$
begin
  if to_regclass('public.listings_listing_no_seq') is not null then
    grant usage, select on sequence public.listings_listing_no_seq to authenticated;
  end if;
  if to_regclass('public.listing_views_id_seq') is not null then
    grant usage, select on sequence public.listing_views_id_seq to anon, authenticated;
  end if;
  if to_regclass('public.listing_reports_id_seq') is not null then
    grant usage, select on sequence public.listing_reports_id_seq to authenticated;
  end if;
end $$;

notify pgrst, 'reload schema';
