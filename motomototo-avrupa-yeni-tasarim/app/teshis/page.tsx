import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function Teshis() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
  );
  const satirlar: string[] = [];

  const a = await supabase
    .from("listings")
    .select("*")
    .eq("status", "active")
    .order("created_at", { ascending: false });
  satirlar.push(
    a.error
      ? `1) listings (select *): HATA: ${a.error.message}`
      : `1) listings (select *): ${a.data?.length ?? 0} satır; sütunlar: ${Object.keys(a.data?.[0] ?? {}).join(", ")}`
  );

  const ids = (a.data ?? []).map((r: any) => r.id);

  const b = await supabase
    .from("listing_media")
    .select("listing_id, storage_key, is_cover, sort_order")
    .in("listing_id", ids)
    .order("sort_order", { ascending: true });
  satirlar.push(
    b.error
      ? `2) listing_media: HATA: ${b.error.message}`
      : `2) listing_media: ${b.data?.length ?? 0} satır`
  );

  const orgIds = Array.from(
    new Set((a.data ?? []).map((r: any) => r.organization_id).filter(Boolean))
  );
  satirlar.push(`3) kurumsal ilan sayısı: ${orgIds.length}`);

  return (
    <main className="wrap" style={{ padding: "40px 16px" }}>
      <h1 style={{ fontSize: 24 }}>Teşhis 2</h1>
      {satirlar.map((s) => (
        <p key={s}>{s}</p>
      ))}
    </main>
  );
}
