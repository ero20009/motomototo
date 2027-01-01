-- Test hesaplarını ve test verilerini temizle
-- Supabase SQL Editor'de bir kez çalıştırın. DİKKAT: geri alınamaz.

-- 1) Test ilanlarını sil (cascade: sohbetler, mesajlar, medya, şikayetler)
delete from public.listings
where brand = 'TestMarca'
   or user_id in (select id from auth.users where email like 'uye.test%.moto@gmail.com');

-- 2) Test kullanıcılarının profillerini sil
delete from public.profiles
where id in (select id from auth.users where email like 'uye.test%.moto@gmail.com');

-- 3) Test kullanıcılarını auth.users'tan sil (cascade: profiles)
delete from auth.users
where email like 'uye.test%.moto@gmail.com';

-- Kontrol
select count(*) as remaining_test_users from auth.users where email like 'uye.test%.moto@gmail.com';
select count(*) as remaining_test_listings from public.listings where brand = 'TestMarca';
