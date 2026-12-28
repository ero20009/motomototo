-- Supabase Storage RLS politikaları.
-- SQL Editor'de bir kez çalıştırın. Bucket'lar Supabase panelinde oluşturulmuş olmalıdır:
--   listing-images (public)
--   corporate-documents (private)

-- listing-images: herkes okuyabilir; yalnızca kendi klasörüne yükleme/silme
drop policy if exists "listing_images_select_public" on storage.objects;
create policy "listing_images_select_public"
  on storage.objects for select
  using (bucket_id = 'listing-images');

drop policy if exists "listing_images_insert_own" on storage.objects;
create policy "listing_images_insert_own"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'listing-images' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "listing_images_update_own" on storage.objects;
create policy "listing_images_update_own"
  on storage.objects for update to authenticated
  using (bucket_id = 'listing-images' and owner = auth.uid())
  with check (bucket_id = 'listing-images' and owner = auth.uid());

drop policy if exists "listing_images_delete_own" on storage.objects;
create policy "listing_images_delete_own"
  on storage.objects for delete to authenticated
  using (bucket_id = 'listing-images' and owner = auth.uid());

-- corporate-documents: yalnızca yükleyen kullanıcı ve yönetici okuyabilir
drop policy if exists "corporate_docs_select_own_or_admin" on storage.objects;
create policy "corporate_docs_select_own_or_admin"
  on storage.objects for select to authenticated
  using (bucket_id = 'corporate-documents' and (owner = auth.uid() or public.is_admin()));

drop policy if exists "corporate_docs_insert_own" on storage.objects;
create policy "corporate_docs_insert_own"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'corporate-documents' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "corporate_docs_update_own" on storage.objects;
create policy "corporate_docs_update_own"
  on storage.objects for update to authenticated
  using (bucket_id = 'corporate-documents' and owner = auth.uid())
  with check (bucket_id = 'corporate-documents' and owner = auth.uid());

drop policy if exists "corporate_docs_delete_own" on storage.objects;
create policy "corporate_docs_delete_own"
  on storage.objects for delete to authenticated
  using (bucket_id = 'corporate-documents' and (owner = auth.uid() or public.is_admin()));
