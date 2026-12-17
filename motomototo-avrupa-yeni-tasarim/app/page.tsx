import Link from "next/link";
import LiveListingsGrid from "@/components/LiveListingsGrid";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* ÜST MENÜ (NAVBAR) */}
      <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-black text-white text-lg">
              M
            </span>
            <span className="font-extrabold text-xl tracking-tight text-white">
              MOTOMOTOTO
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-300">
            <Link href="/" className="hover:text-white transition">Tüm İlanlar</Link>
            <Link href="/kurumsal-basvuru" className="hover:text-white transition">Kurumsal Mağaza Aç</Link>
            <Link href="/kurumsal-panel" className="hover:text-white transition">Kurumsal Panel</Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/ilan-ver"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl transition"
            >
              + Ücretsiz İlan Ver
            </Link>
          </div>
        </div>
      </header>

      {/* HERO (KARŞILAMA) ALANI */}
      <section className="max-w-7xl mx-auto px-4 pt-12 pb-10">
        <div className="max-w-3xl">
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-blue-400 bg-blue-950/60 border border-blue-800/50 px-3 py-1 rounded-full mb-4">
            Türkiye ve Avrupa Araç Pazaryeri
          </span>
          <h1 className="text-3xl md:text-5xl font-black text-white leading-tight mb-4">
            Türkiye ve Avrupa İkinci El &amp; Sıfır <span className="text-blue-500">Araç İlanları.</span>
          </h1>
          <p className="text-slate-400 text-base md:text-lg mb-6">
            Bireysel satıcılardan ve onaylı kurumsal galerilerden otomobil, motosiklet, ticari araç ve karavan ilanlarını güvenle inceleyin.
          </p>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/ilan-ver"
              className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-sm transition"
            >
              Bireysel İlan Ver (3 Ücretsiz Hak)
            </Link>
            <Link
              href="/kurumsal-basvuru"
              className="px-6 py-3 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold rounded-xl text-sm transition"
            >
              Kurumsal Galeri Başvurusu
            </Link>
          </div>
        </div>
      </section>

      {/* CANLI İLAN VİTRİNİ (SUPABASE + CDN WEBP) */}
      <main className="max-w-7xl mx-auto px-4 pb-20">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Güncel Onaylı İlanlar</h2>
          <span className="text-xs text-slate-400">Canlı Veritabanı &amp; CDN Aktif</span>
        </div>

        <LiveListingsGrid />
      </main>

      {/* ALT BİLGİ (FOOTER) */}
      <footer className="border-t border-slate-800/80 py-8 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>© 2026 Motomototo Türkiye &amp; Avrupa · Güvenli Araç Alım Satım Platformu</span>
          <div className="flex gap-4">
            <Link href="/kurumsal-basvuru" className="hover:text-slate-300">Kurumsal</Link>
            <Link href="/kurumsal-panel" className="hover:text-slate-300">Galeri Girişi</Link>
            <span>TL (₺) / EUR (€)</span>
          </div>
        </div>
      </footer>
    </div>
  );
}




