-- Eksik GRANT'lar (0035 migration'da atlanmıştı)
-- Supabase SQL Editor'de çalıştırın.

grant select, insert, delete on public.user_blocks to authenticated;
grant select, insert, update on public.message_reports to authenticated;

notify pgrst, 'reload schema';
