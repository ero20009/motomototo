import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { fetchListing, SITE_URL } from "../../../lib/listings";

type Props = { params: Promise<{ id: string }> };

export const revalidate = 60;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const car = await fetchListing(id);
  if (!car) return { title: "İlan bulunamadı", robots: { index: false } };
  const title = `${car.year} ${car.brand} ${car.model} - ${car.city}`;
  const description = `${car.year} model ${car.brand} ${car.model}, ${car.km} ${car.unit}, ${car.fuel}, ${car.gear}. ${car.city}'da ${Number(car.price).toLocaleString("tr-TR")} ₺.`;
  return {
    title,
    description,
    alternates: { canonical: `/ilan/${car.id}` },
    openGraph: {
      type: "website",
      locale: "tr_TR",
      siteName: "Motomototo",
      title,
      description,
      url: `/ilan/${car.id}`,
      images: [{ url: car.image }],
    },
    twitter: { card: "summary_large_image", title, description, images: [car.image] },
  };
}

export default async function ListingPage({ params }: Props) {
  const { id } = await params;
  const car = await fetchListing(id);
  if (!car) notFound();

  const url = `${SITE_URL}/ilan/${car.id}`;
  const imageAbs = car.image.startsWith("http") ? car.image : `${SITE_URL}${car.image}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Vehicle",
    "@id": `${url}#vehicle`,
    url,
    name: `${car.year} ${car.brand} ${car.model}`,
    image: imageAbs,
    brand: { "@type": "Brand", name: car.brand },
    model: car.model,
    vehicleModelDate: String(car.year),
    fuelType: car.fuel,
    vehicleTransmission: car.gear,
    ...(car.unit === "km" && car.mileageNum > 0
      ? { mileageFromOdometer: { "@type": "QuantitativeValue", value: car.mileageNum, unitCode: "KMT" } }
      : {}),
    ...(car.priceNum > 0
      ? { offers: { "@type": "Offer", url, price: car.priceNum, priceCurrency: "TRY", availability: "https://schema.org/InStock" } }
      : {}),
  };

  const row = { display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #1e293b" } as const;

  return (
    <main className="wrap" style={{ maxWidth: 820, padding: "24px 16px", color: "#fff" }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <nav aria-label="Konum" style={{ fontSize: 13, marginBottom: 16 }}>
        <a href="/" style={{ color: "#60a5fa" }}>Ana sayfa</a> › {car.category} › {car.brand}
      </nav>
      <img
        src={car.image}
        alt={`${car.year} ${car.brand} ${car.model}`}
        width={800}
        height={500}
        style={{ width: "100%", height: "auto", borderRadius: 12 }}
      />
      <h1 style={{ fontSize: 26, fontWeight: 800, margin: "16px 0 4px" }}>
        {car.year} {car.brand} {car.model}
      </h1>
      <p style={{ fontSize: 24, fontWeight: 800, color: "#60a5fa", margin: "0 0 16px" }}>
        {Number(car.price).toLocaleString("tr-TR")} ₺
      </p>
      <dl style={{ margin: 0 }}>
        <div style={row}><dt>Şehir</dt><dd style={{ margin: 0 }}>{car.city}</dd></div>
        <div style={row}><dt>Model yılı</dt><dd style={{ margin: 0 }}>{car.year}</dd></div>
        <div style={row}><dt>{car.unit === "saat" ? "Çalışma saati" : "Kilometre"}</dt><dd style={{ margin: 0 }}>{car.km} {car.unit}</dd></div>
        <div style={row}><dt>Yakıt</dt><dd style={{ margin: 0 }}>{car.fuel}</dd></div>
        <div style={row}><dt>Vites</dt><dd style={{ margin: 0 }}>{car.gear}</dd></div>
        {car.orgName && <div style={row}><dt>Satıcı</dt><dd style={{ margin: 0 }}>{car.orgName}</dd></div>}
      </dl>
      {car.description && <p style={{ marginTop: 16, lineHeight: 1.6 }}>{car.description}</p>}
    </main>
  );
}
