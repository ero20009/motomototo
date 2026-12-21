import { createClient } from "@supabase/supabase-js";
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

async function fallbackBanner(): Promise<Buffer | null> {
  try {
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    return await fs.readFile(path.join(process.cwd(), "public", "og-banner.jpg"));
  } catch {
    return null;
  }
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
  );

  let source: Buffer | null = null;
  try {
    const { data } = await supabase
      .from("listings")
      .select("listing_media ( storage_key, sort_order, is_cover )")
      .eq("id", id)
      .eq("status", "active")
      .maybeSingle();

    const media = ((data?.listing_media as any[]) || [])
      .slice()
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    const cover = media.find((m) => m.is_cover) || media[0];
    if (cover?.storage_key) {
      const url = supabase.storage
        .from("listing-images")
        .getPublicUrl(cover.storage_key).data.publicUrl;
      source = await fetchBytes(url);
    }
  } catch {
    source = null;
  }

  if (!source) source = await fallbackBanner();
  if (!source) return new Response("Not found", { status: 404 });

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
