-- İlan araç bilgileri: seri, kasa tipi, motor, renk, garanti, hasar, plaka, kimden, takas vb.
-- Supabase SQL Editor'de bir kez çalıştırın.

alter table public.listing_vehicle_info
  add column if not exists details jsonb;
