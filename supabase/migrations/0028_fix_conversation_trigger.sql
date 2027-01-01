-- Sohbet oluşturma düzeltmesi (0028)
-- Supabase SQL Editor'de bir kez çalıştırın.
-- Canlıda sohbet insert'i "record old has no field status" hatası veriyordu.
-- conversations tablosundaki tüm trigger'lar temizlenip doğru olanlar yeniden kurulur.

-- 1) Moderasyon fonksiyonu: her tabloda güvenli çalışsın
create or replace function public.enforce_moderation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(auth.role(), '') in ('', 'service_role') then return new; end if;
  if public.is_admin() then return new; end if;
  if exists (
    select 1 from public.profiles
    where id = auth.uid() and is_banned
      and (banned_until is null or banned_until > now())
  ) then
    raise exception 'Hesabınız engellenmiştir.';
  end if;
  if not exists (
    select 1 from public.profiles
    where id = auth.uid() and is_approved = true
  ) then
    raise exception 'Hesabınız yönetici onayı bekliyor. Onaylandıktan sonra işlem yapabilirsiniz.';
  end if;

  -- Reddedilen ilanın durumu kullanıcı tarafından değiştirilemez.
  -- old/new yalnızca listings tablosunda okunur.
  if tg_table_name = 'listings' then
    if tg_op = 'UPDATE' then
      if old.status = 'rejected' then
        new.status := old.status;
      end if;
    end if;
  end if;

  return new;
end;
$$;

-- 2) Sohbet tarafları kilidi: INSERT'te çalışmaz, yalnızca UPDATE'te kontrol eder
create or replace function public.lock_conversation_parties()
returns trigger
language plpgsql
as $$
begin
  if new.buyer_id is distinct from old.buyer_id
     or new.seller_id is distinct from old.seller_id
     or new.listing_id is distinct from old.listing_id then
    raise exception 'Sohbet tarafları değiştirilemez';
  end if;
  return new;
end;
$$;

-- 3) conversations üzerindeki tüm trigger'ları temizle (eski hatalı trigger dahil)
do $$
declare
  t record;
begin
  for t in
    select tgname
    from pg_trigger
    where tgrelid = 'public.conversations'::regclass
      and not tgisinternal
  loop
    execute format('drop trigger if exists %I on public.conversations', t.tgname);
  end loop;
end $$;

-- 4) Doğru trigger'ları yeniden kur
create trigger enforce_moderation
  before insert on public.conversations
  for each row execute function public.enforce_moderation();

create trigger lock_conversation_parties
  before update on public.conversations
  for each row execute function public.lock_conversation_parties();

-- 5) İzinler (RLS kuralları geçerli)
grant select, insert, update on public.conversations to authenticated;
grant select, insert, update on public.messages to authenticated;

notify pgrst, 'reload schema';
