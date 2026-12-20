import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function Teshis() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

  let sonuc = "";
  if (!url || !key) {
    sonuc = "ORTAM DEĞİŞKENİ EKSİK";
  } else {
    const supabase = createClient(url, key);
    const { data, error } = await supabase
      .from("listings")
      .select("id, brand, model, status")
      .eq("status", "active");
    sonuc = error
      ? `HATA: ${error.message}`
      : `Dönen ilan sayısı: ${data?.length ?? 0}`;
  }

  return (
    <main className="wrap" style={{ padding: "40px 16px" }}>
      <h1 style={{ fontSize: 24 }}>Teşhis</h1>
      <p>NEXT_PUBLIC_SUPABASE_URL tanımlı mı: {url ? "evet" : "HAYIR"}</p>
      <p>NEXT_PUBLIC_SUPABASE_ANON_KEY tanımlı mı: {key ? "evet" : "HAYIR"}</p>
      <p>{sonuc}</p>
    </main>
  );
}
