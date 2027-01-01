# Supabase Migration Order

Dosyalar `supabase/migrations` klasörüne taşındı. Sırayla çalıştırın. Aynı politika/trigger birden fazla dosyada tekrar tanımlanıyorsa son çalışan dosya geçerlidir.

1. `migrations/0001_rls.sql`
2. `migrations/0002_security_profiles.sql`
3. `migrations/0003_security_hardening.sql`
4. `migrations/0004_phone_public.sql`
5. `migrations/0005_vehicle_info.sql`
6. `migrations/0006_listing_details.sql`
7. `migrations/0007_listing_detail_fixes.sql`
8. `migrations/0008_listing_no_sequence.sql`
9. `migrations/0009_panel.sql`
10. `migrations/0010_reports.sql`
11. `migrations/0011_admin.sql`
12. `migrations/0012_admin_listings_policies.sql`
13. `migrations/0013_admin_fix.sql`
14. `migrations/0014_admin_schema_fix.sql`
15. `migrations/0015_listing_status_fix.sql`
16. `migrations/0016_restore_grants.sql`
17. `migrations/0017_storage_policies.sql` (Storage tablosu sahipliği nedeniyle SQL Editor'de çalışmayabilir; Supabase Dashboard → Storage → Policies üzerinden uygulayın)
18. `migrations/0018_admin_user_emails.sql`
19. `migrations/0019_fix_enforce_moderation.sql`
20. `migrations/0020_restore_listing_grants.sql`
21. `migrations/0021_listing_approval.sql`
22. `migrations/0022_fix_service_role_check.sql`
23. `migrations/0023_security_fixes.sql`
24. `migrations/0024_restore_anon_grants.sql`
25. `migrations/0025_privacy_fixes.sql`
26. `migrations/0026_restore_write_grants.sql` (canlıda eksik yazma izinleri ve görüntülenme sayacı kolonu)
27. `migrations/0027_report_delete_grant.sql` (yönetici şikâyet silme yetkisi)
28. `migrations/0028_fix_conversation_trigger.sql` (sohbet oluşturma trigger düzeltmesi)
29. `migrations/0029_security_tightening.sql` (sohbet yalnızca yayındaki ilanlarda, kendi kendine mesaj engeli; görüntülenme yalnızca yayındaki ilanlarda)
30. `migrations/0030_user_favorites.sql` (favorilerin hesaba bağlı saklanması)
31. `migrations/0031_listing_expiry.sql` (ilan süresi dolumu, 90 gün)
32. `migrations/0032_rate_limit_listings.sql` (ilan oluşturma hız sınırlaması)
33. `migrations/0033_seller_ratings.sql` (satıcı değerlendirme, 1-5 yıldız)
34. `migrations/0034_get_user_email.sql` (bildirim için kullanıcı e-postası RPC)
35. `migrations/0035_user_blocks_and_message_reports.sql` (kullanıcı engelleme ve mesaj şikayeti tabloları)
36. `migrations/0036_report_and_block_rpc.sql` (karşılıklı engelleme + mesaj şikayeti SECURITY DEFINER RPC)
37. `migrations/0037_fix_grants.sql` (user_blocks ve message_reports tabloları için eksik GRANT'lar)
38. `migrations/0038_report_and_block_participant_check.sql` (report_and_block: mesajın konuşmasında katılımcı kontrolü)

Notlar:
- Eski migration'ları tek başına yeniden çalıştırmayın; son durum için 0025 ve 0026'yı çalıştırın.
- 0014 artık onay bekleyen üyeleri otomatik onaylamaz.
- Supabase CLI kullanarak bu dosyaları tek bir migration geçmişine taşımanız önerilir.
