import { supabase, type Ilan } from "../lib/supabase";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ marka?: string; sehir?: string; q?: string }> };

export default async function Home({ searchParams }: Props) {
  const { marka = "", sehir = "", q = "" } = await searchParams;
  let sorgu = supabase.from("ilanlar").select("*").eq("aktif", true).order("olusturma_tarihi", { ascending: false });
  if (marka) sorgu = sorgu.eq("marka", marka);
  if (sehir) sorgu = sorgu.eq("sehir", sehir);
  if (q.trim()) sorgu = sorgu.ilike("model", `%${q.trim()}%`);

  const { data, error } = await sorgu;
  const ilanlar = (data ?? []) as Ilan[];

  return (
    <div style={{ maxWidth: 1140, margin: "0 auto", padding: "24px 16px" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16, background: "#fff", padding: 20, borderRadius: 12, border: "1px solid #e3e1dc", marginBottom: 24 }}>
        <div>
          <strong style={{ fontSize: 24, color: "#c8321e", display: "block" }}>Motomototo</strong>
          <small style={{ color: "#5d6470", letterSpacing: 1 }}>TÜRKİYE&apos;NİN ARAÇ PAZARYERİ</small>
        </div>
        <form method="get" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input name="marka" defaultValue={marka} placeholder="Marka (Örn. Toyota)" style={{ padding: "10px 12px", border: "1px solid #d1d5db", borderRadius: 8 }} />
          <input name="q" defaultValue={q} placeholder="Model" style={{ padding: "10px 12px", border: "1px solid #d1d5db", borderRadius: 8 }} />
          <input name="sehir" defaultValue={sehir} placeholder="Şehir" style={{ padding: "10px 12px", border: "1px solid #d1d5db", borderRadius: 8 }} />
          <button type="submit" style={{ padding: "10px 20px", background: "#c8321e", color: "#fff", border: "none", borderRadius: 8, fontWeight: 600, cursor: "pointer" }}>Araçları Bul</button>
        </form>
      </header>

      {error && <p style={{ padding: 20, background: "#fee2e2", color: "#991b1b", borderRadius: 8 }}>İlanlar şu an yüklenemedi. Lütfen tekrar deneyin.</p>}
      {!error && ilanlar.length === 0 && <p style={{ padding: 32, textAlign: "center", background: "#fff", borderRadius: 12, border: "1px solid #e3e1dc" }}>Aramanıza uygun aktif ilan bulunamadı.</p>}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 20 }}>
        {ilanlar.map((i) => (
          <article key={i.id} style={{ background: "#fff", borderRadius: 12, overflow: "hidden", border: "1px solid #e3e1dc" }}>
            {i.gorsel_url && <img src={i.gorsel_url} alt={`${i.marka} ${i.model}`} style={{ width: "100%", height: 170, objectFit: "cover", display: "block" }} />}
            <div style={{ padding: 16 }}>
              <small style={{ color: "#5d6470", textTransform: "uppercase", fontWeight: 600 }}>{i.marka}</small>
              <h3 style={{ margin: "4px 0 8px", fontSize: 18 }}>{i.model}</h3>
              <p style={{ margin: "0 0 4px", fontSize: 13, color: "#5d6470" }}>{i.yil} · {Number(i.km).toLocaleString("tr-TR")} km</p>
              <p style={{ margin: "0 0 12px", fontSize: 13, color: "#5d6470" }}>{i.yakit} · {i.vites} · {i.sehir}</p>
              <strong style={{ fontSize: 19, color: "#c8321e" }}>{Number(i.fiyat).toLocaleString("tr-TR")} ₺</strong>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

