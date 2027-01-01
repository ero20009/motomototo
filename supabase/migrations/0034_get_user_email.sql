-- Kullanıcı e-posta adresini istemciye güvenli şekilde döndür (bildirim için)
create or replace function public.get_user_email(p_user_id uuid)
returns text
language sql
security definer
set search_path = public
as $$
  select email from auth.users where id = p_user_id;
$$;

grant execute on function public.get_user_email(uuid) to authenticated;

notify pgrst, 'reload schema';
