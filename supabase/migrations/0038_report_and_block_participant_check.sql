-- report_and_block: katılımcı doğrulaması ekle (0038)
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
  v_conv_id uuid;
  v_buyer uuid;
  v_seller uuid;
  v_sender uuid;
begin
  if v_reporter is null then
    raise exception 'not authenticated';
  end if;
  if v_reporter = p_reported_user_id then
    raise exception 'cannot block self';
  end if;

  -- Mesajın var olduğunu ve konuşmasının katılımcılarını kontrol et
  select m.conversation_id, m.sender_id
    into v_conv_id, v_sender
  from public.messages m
  where m.id = p_message_id;

  if v_conv_id is null then
    raise exception 'message not found';
  end if;

  select c.buyer_id, c.seller_id
    into v_buyer, v_seller
  from public.conversations c
  where c.id = v_conv_id;

  if v_buyer is null then
    raise exception 'conversation not found';
  end if;

  -- Raporlanan kullanıcı mesajın göndereni olmalı
  if p_reported_user_id <> v_sender then
    raise exception 'reported user must be message sender';
  end if;

  -- Raporlayan kişi konuşmanın katılımcısı olmalı
  if v_reporter <> v_buyer and v_reporter <> v_seller then
    raise exception 'not a participant';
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
