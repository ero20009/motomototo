-- Karşılıklı engelleme + mesaj şikayeti (SECURITY DEFINER)
-- Supabase SQL Editor'de çalıştırın.

create or replace function public.report_and_block(
  p_message_id uuid,
  p_reported_user_id uuid,
  p_reason text default 'profanity',
  p_details text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_reporter uuid := auth.uid();
begin
  if v_reporter is null then
    raise exception 'not authenticated';
  end if;
  if v_reporter = p_reported_user_id then
    raise exception 'cannot block self';
  end if;

  insert into public.message_reports (message_id, reporter_id, reported_user_id, reason, details)
  values (p_message_id, v_reporter, p_reported_user_id, p_reason, p_details);

  insert into public.user_blocks (blocker_id, blocked_id)
  values (v_reporter, p_reported_user_id)
  on conflict (blocker_id, blocked_id) do nothing;

  insert into public.user_blocks (blocker_id, blocked_id)
  values (p_reported_user_id, v_reporter)
  on conflict (blocker_id, blocked_id) do nothing;
end;
$$;

grant execute on function public.report_and_block(uuid, uuid, text, text) to authenticated;

notify pgrst, 'reload schema';
