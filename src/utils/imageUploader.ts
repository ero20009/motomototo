import { createClient } from '@/utils/supabase/client'; // Next.js Supabase client yolunuz

interface UploadParams {
  file: File;
  userId: string;
  listingId: string;
  sortOrder?: number;
  isCover?: boolean;
}

/**
 * 1. Görseli tarayıcıda yeniden boyutlandırır ve WebP formatına sıkıştırır
 */
async function optimizeImageToWebP(file: File, maxWidth = 1600, quality = 0.82): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;

      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas context oluşturulamadı.'));
        
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (blob) resolve(blob);
            else reject(new Error('Görsel WebP formatına dönüştürülemedi.'));
          },
          'image/webp',
          quality
        );
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
}

/**
 * 2. Optimize edilmiş görseli Supabase CDN'e yükler ve 'listing_media' tablosuna kaydeder
 */
export async function uploadListingImage({
  file,
  userId,
  listingId,
  sortOrder = 0,
  isCover = false
}: UploadParams) {
  const supabase = createClient();

  try {
    // Tarayıcıda WebP sıkıştırması
    const webpBlob = await optimizeImageToWebP(file, 1600, 0.82);

    // RLS uyumlu klasör yolu: {user_id}/{listing_id}/{timestamp}-{random}.webp
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.webp`;
    const storagePath = `${userId}/${listingId}/${fileName}`;

    // Supabase Storage yüklemesi
    const { error: uploadError } = await supabase.storage
      .from('listing-images')
      .upload(storagePath, webpBlob, {
        contentType: 'image/webp',
        cacheControl: '31536000',
        upsert: false
      });

    if (uploadError) throw uploadError;

    // Veritabanı kaydı
    const { data: dbData, error: dbError } = await supabase
      .from('listing_media')
      .insert([
        {
          listing_id: listingId,
          storage_key: storagePath,
          sort_order: sortOrder,
          is_cover: isCover
        }
      ])
      .select()
      .single();

    if (dbError) throw dbError;

    // Public CDN URL alma
    const { data: publicUrlData } = supabase.storage
      .from('listing-images')
      .getPublicUrl(storagePath);

    return {
      success: true,
      mediaRecord: dbData,
      cdnUrl: publicUrlData.publicUrl
    };
  } catch (error: any) {
    console.error('Görsel yükleme hatası:', error.message);
    return { success: false, error: error.message };
  }
}
