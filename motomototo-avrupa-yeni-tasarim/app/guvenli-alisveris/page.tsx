import Link from "next/link";

export default function SafeShoppingPage() {
  return (
    <div className="max-w-4xl mx-auto py-12 px-4 text-slate-200 leading-relaxed">
      <div className="mb-8 border-b border-slate-800 pb-5 flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Alıcı ve Satıcı Rehberi
          </span>
          <h1 className="text-3xl font-extrabold text-white mt-1">Güvenli Alışveriş Kuralları</h1>
        </div>
        <Link href="/" className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-semibold">
          ← Ana Sayfa
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-emerald-400 mb-2">1. Kapora Göndermeyin</h2>
          <p className="text-sm text-slate-300">
            Aracı fiziken görmeden, ruhsat ve şasi numarasını doğrulamadan hiçbir satıcıya &ldquo;kapora&rdquo;, &ldquo;yol parası&rdquo; veya &ldquo;ilan ayırtma bedeli&rdquo; adı altında ön ödeme yapmayın.
          </p>
        </div>

        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-blue-400 mb-2">2. Onaylı Kurumsal Rozetine Dikkat Edin</h2>
          <p className="text-sm text-slate-300">
            Kurumsal mağazalarda <strong>&ldquo;✓ Onaylı Galeri&rdquo;</strong> rozeti ve Ticaret Bakanlığı Yetki Belgesi numarası bulunan satıcıları tercih edin.
          </p>
        </div>

        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-amber-400 mb-2">3. TSE Belgeli Ekspertiz Yaptırın</h2>
          <p className="text-sm text-slate-300">
            Satın alma öncesinde aracı bağımsız ve TSE hizmet yeterlilik belgesine sahip bir oto ekspertiz merkezinde kontrol ettirin; TRAMER ve kilometre kayıtlarını sorgulayın.
          </p>
        </div>

        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-purple-400 mb-2">4. Noter ve Güvenli Ödeme Sistemi</h2>
          <p className="text-sm text-slate-300">
            Araç bedelini elden nakit veya şahıs dışı hesaplara değil; noter satışı ile eş zamanlı çalışan banka <strong>Güvenli Ödeme Sistemi</strong> üzerinden gerçekleştirin.
          </p>
        </div>
      </div>

      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 text-center text-sm text-slate-400">
        Şüpheli bir ilan veya satıcı fark ettiğinizde <strong>destek@motomototo.com.tr</strong> adresinden bize anında bildirebilirsiniz.
      </div>
    </div>
  );
}
