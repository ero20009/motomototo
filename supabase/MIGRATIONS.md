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

Supabase CLI kullanarak bu dosyaları tek bir migration geçmişine taşımanız önerilir.
