-- İlanlar yönetici onayı olmadan yayına girmesin.
-- Üye yalnızca taslak ilan oluşturur; "active" durumunu yalnızca yönetici verir.
-- Supabase SQL Editor'de TAMAMINI çalıştırın.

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
    -- Yayına alma yalnızca yöneticinin yetkisidir.
    -- Üye sadece yayındaki ilanını satıldı veya pasif yapabilir/geri alabilir.
    if new.status is null or new.status not in ('draft', 'active', 'sold', 'passive') then
      new.status := old.status;
    elsif old.status in ('draft', 'rejected') then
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

notify pgrst, 'reload schema';
