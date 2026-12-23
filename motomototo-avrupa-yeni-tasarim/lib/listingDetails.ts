/** İlan araç bilgileri: form ve ilan detay sayfası ortak veri modeli. */

export const VEHICLE_CONDITION_OPTIONS = ["İkinci El", "Sıfır"];
export const BODY_TYPE_OPTIONS = [
  "Sedan",
  "Hatchback",
  "SUV",
  "Coupe",
  "Cabrio",
  "Station Wagon",
  "Minivan",
  "Panelvan",
  "Pickup",
  "Diğer",
];
export const DRIVE_OPTIONS = ["Önden Çekiş", "Arkadan İtiş", "4x4 (AWD)"];
export const COLOR_OPTIONS = [
  "Beyaz",
  "Siyah",
  "Gri",
  "Gümüş",
  "Mavi",
  "Kırmızı",
  "Bordo",
  "Yeşil",
  "Kahverengi",
  "Bej",
  "Sarı",
  "Turuncu",
  "Mor",
  "Diğer",
];
export const WARRANTY_OPTIONS = ["Yok", "Var"];
export const HEAVY_DAMAGE_OPTIONS = ["Yok", "Var"];
export const PLATE_OPTIONS = ["Türkiye (TR) Plakalı", "Yabancı Plakalı", "Plakasız"];
export const SELLER_OPTIONS = ["Sahibinden", "Galeriden"];
export const BARTER_OPTIONS = ["Takas Edilir", "Takas Edilmez"];

export const FEATURE_GROUPS: { title: string; items: string[] }[] = [
  {
    title: "Güvenlik",
    items: [
      "ABS",
      "AEB",
      "BAS",
      "Çocuk Kilidi",
      "Distronic",
      "ESP / VSA",
      "Gece Görüş Sistemi",
      "Hava Yastığı (Sürücü)",
      "Hava Yastığı (Yolcu)",
      "Immobilizer",
      "Isofix",
      "Kör Nokta Uyarı Sistemi",
      "Merkezi Kilit",
      "Şerit Takip Sistemi",
      "Yokuş Kalkış Desteği",
      "Yorgunluk Tespit Sistemi",
      "Zırhlı Araç",
    ],
  },
  {
    title: "İç Donanım",
    items: [
      "Adaptive Cruise Control",
      "Anahtarsız Giriş ve Çalıştırma",
      "Deri Koltuk",
      "Elektrikli Camlar",
      "Fonksiyonel Direksiyon",
      "Geri Görüş Kamerası",
      "Head-up Display",
      "Hız Sabitleme Sistemi",
      "Hidrolik Direksiyon",
      "Isıtmalı Direksiyon",
      "Klima",
      "Koltuklar (Elektrikli)",
      "Koltuklar (Hafızalı)",
      "Koltuklar (Isıtmalı)",
      "Koltuklar (Soğutmalı)",
      "Kumaş Koltuk",
      "Otm.Kararan Dikiz Aynası",
      "Ön Görüş Kamerası",
      "Ön Koltuk Kol Dayaması",
      "Soğutmalı Torpido",
      "Start / Stop",
      "Üçüncü Sıra Koltuklar",
      "Yol Bilgisayarı",
    ],
  },
  {
    title: "Dış Donanım",
    items: [
      "Ayakla Açılan Bagaj Kapağı",
      "Hardtop",
      "Far (Adaptif)",
      "Aynalar (Elektrikli)",
      "Aynalar (Isıtmalı)",
      "Aynalar (Hafızalı)",
      "Park Sensörü (Arka)",
      "Park Sensörü (Ön)",
      "Park Asistanı",
      "Sunroof",
      "Akıllı Bagaj Kapağı",
      "Panoramik Cam Tavan",
      "Römork Çeki Demiri",
    ],
  },
  {
    title: "Multimedya",
    items: [
      "Android Auto",
      "Apple CarPlay",
      "Bluetooth",
      "USB / AUX",
    ],
  },
];

const ALL_FEATURES = new Set(FEATURE_GROUPS.flatMap((g) => g.items));

export type ListingDetails = {
  series: string;
  vehicleCondition: string;
  bodyType: string;
  enginePower: string;
  engineVolume: string;
  drive: string;
  color: string;
  serviceWarranty: string;
  heavyDamage: string;
  plate: string;
  seller: string;
  barter: string;
};

export type ListingDetailsData = Partial<ListingDetails> & { features?: string[] };

const DETAIL_KEYS: (keyof ListingDetails)[] = [
  "series",
  "vehicleCondition",
  "bodyType",
  "enginePower",
  "engineVolume",
  "drive",
  "color",
  "serviceWarranty",
  "heavyDamage",
  "plate",
  "seller",
  "barter",
];

export function defaultListingDetails(seller = "Sahibinden"): ListingDetails {
  return {
    series: "",
    vehicleCondition: "İkinci El",
    bodyType: "",
    enginePower: "",
    engineVolume: "",
    drive: "",
    color: "",
    serviceWarranty: "Yok",
    heavyDamage: "Yok",
    plate: "Türkiye (TR) Plakalı",
    seller,
    barter: "Takas Edilmez",
  };
}

/** Boş alanları atarak veritabanına yazılacak jsonb nesnesini üretir. */
export function listingDetailsPayload(d: ListingDetailsData): Record<string, unknown> | null {
  const out: Record<string, unknown> = {};
  DETAIL_KEYS.forEach((k) => {
    const v = typeof d[k] === "string" ? String(d[k]).trim() : "";
    if (v) out[k] = v;
  });
  if (Array.isArray(d.features)) {
    const picked = Array.from(
      new Set(d.features.filter((f) => typeof f === "string" && ALL_FEATURES.has(f)))
    );
    if (picked.length > 0) out.features = picked;
  }
  return Object.keys(out).length > 0 ? out : null;
}

/** Veritabanından gelen ham jsonb değerini güvenli biçime çevirir. */
export function normalizeListingDetails(raw: unknown): ListingDetailsData | null {
  if (!raw || typeof raw !== "object") return null;
  const src = raw as Record<string, unknown>;
  const out: ListingDetailsData = {};
  DETAIL_KEYS.forEach((k) => {
    const v = src[k];
    if (typeof v === "string" && v.trim()) out[k] = v.trim();
  });
  if (Array.isArray(src.features)) {
    const picked = Array.from(
      new Set(
        src.features.filter(
          (f): f is string => typeof f === "string" && ALL_FEATURES.has(f)
        )
      )
    );
    if (picked.length > 0) out.features = picked;
  }
  return Object.keys(out).length > 0 ? out : null;
}
