import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto py-20 px-4 text-center">
      <h1 className="text-2xl font-bold mb-2">İlan Bulunamadı</h1>
      <p className="text-slate-400 text-sm mb-6">
        Bu ilan yayından kaldırılmış veya satılmış olabilir.
      </p>
      <Link
        href="/"
        className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium"
      >
        Ana Sayfaya Dön
      </Link>
    </div>
  );
}
