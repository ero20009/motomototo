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
export const ENGINE_POWER_OPTIONS = [
  "65", "68", "75", "80", "85", "90", "95", "100", "105", "110", "115", "120",
  "125", "130", "132", "135", "140", "150", "160", "165", "170", "177", "180",
  "184", "190", "200", "204", "210", "211", "218", "220", "225", "231", "240",
  "245", "250", "265", "280", "286", "300", "320", "340", "360", "390", "400",
  "435", "450", "500", "600", "700", "800",
];
export const ENGINE_VOLUME_OPTIONS = [
  "660", "800", "850", "898", "954", "972", "998", "999", "1000", "1050", "1100",
  "1149", "1197", "1198", "1199", "1242", "1248", "1290", "1299", "1332", "1353",
  "1364", "1368", "1373", "1390", "1395", "1422", "1461", "1493", "1496", "1497",
  "1498", "1499", "1560", "1582", "1595", "1598", "1650", "1798", "1799", "1896",
  "1968", "1970", "1984", "1991", "1995", "1997", "1998", "2143", "2179", "2184",
  "2199", "2290", "2393", "2424", "2487", "2494", "2497", "2521", "2597", "2628",
  "2771", "2894", "2925", "2953", "2979", "2987", "2993", "2995", "2998", "2999",
  "3000", "3198", "3328", "3336", "3391", "3449", "3456", "3498", "3564", "3598",
  "3604", "3824", "3956", "3996", "4134", "4398", "4400", "4461", "4494", "4614",
  "4800", "4951", "5000", "5204", "5950", "5998", "6000",
];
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
