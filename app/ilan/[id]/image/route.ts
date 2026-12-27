import { supabase } from "@/lib/supabase";
import sharp from "sharp";

const WIDTH = 1200;
const HEIGHT = 630;

async function fetchBytes(url: string): Promise<Buffer | null> {
  try {
    const res = await fetch(url, { next: { revalidate: 86400 } });
    if (!res.ok) return null;
    return Buffer.from(await res.arrayBuffer());
  } catch {
    return null;
  }
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const origin = new URL(req.url).origin;
  const { id } = await params;
  let source: Buffer | null = null;
  try {
    const { data } = await supabase
      .from("listings")
      .select("listing_media ( storage_key, sort_order, is_cover )")
      .eq("id", id)
      .in("status", ["active", "sold", "passive"])
      .maybeSingle();

    const media = ((data?.listing_media as { storage_key: string; sort_order: number | null; is_cover: boolean | null }[]) || [])
      .slice()
      .sort(
        (a, b) =>
          Number(Boolean(b.is_cover)) - Number(Boolean(a.is_cover)) ||
          (a.sort_order ?? 0) - (b.sort_order ?? 0)
      );
    const cover = media[0];
    if (cover?.storage_key) {
      const url = supabase.storage
        .from("listing-images")
        .getPublicUrl(cover.storage_key).data.publicUrl;
      source = await fetchBytes(url);
    }
  } catch {
    source = null;
  }

  // Fotoğrafı olmayan veya bulunamayan ilanlarda site geneli paylaşım görseline yönlendir.
  if (!source) return Response.redirect(`${origin}/og-banner.jpg`, 307);

  try {
    const jpeg = await sharp(source)
      .resize(WIDTH, HEIGHT, { fit: "cover", position: "centre" })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer();

    return new Response(new Uint8Array(jpeg), {
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control":
          "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
      },
    });
  } catch {
    return new Response("Image error", { status: 500 });
  }
}
