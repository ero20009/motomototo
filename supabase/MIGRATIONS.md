# Supabase Migration Order

Bu dosyalar tek bir migration geçmişine (Supabase CLI) taşınana kadar aşağıdaki sırayla çalıştırın. Aynı politika/trigger birden fazla dosyada tekrar tanımlanıyorsa son çalışan dosya geçerlidir.

1. `rls.sql`
2. `security-profiles.sql`
3. `security-hardening.sql`
4. `phone-public.sql`
5. `vehicle-info.sql`
6. `listing-details.sql`
7. `listing-detail-fixes.sql`
8. `listing-no-sequence.sql`
9. `panel.sql`
10. `reports.sql`
11. `admin.sql`
12. `admin-listings-policies.sql`
13. `admin-fix.sql`
14. `admin-schema-fix.sql`
15. `listing-status-fix.sql`
16. `restore-grants.sql`
17. `storage-policies.sql` (Storage tablosu sahipliği nedeniyle SQL Editor'de çalışmayabilir; Supabase Dashboard → Storage → Policies üzerinden uygulayın)

İleride tüm bu dosyaları Supabase CLI `supabase/migrations` klasörüne taşıyıp tek bir geçmiş haline getirmeniz önerilir.
