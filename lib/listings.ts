export type SellerType = "Bireysel" | "Galeri";

export type ListingCard = {
  id: string;
  listingNo?: number | null;
  category: string;
  brand: string;
  model: string;
  year: number;
  km: string;
  mileage: number;
  unit: string;
  fuel: string;
  gear: string;
  city: string;
  price: string;
  currency: string;
  image: string;
  createdAt: string;
  status: string;
  isFeatured: boolean;
  isCorporateVerified: boolean;
  orgName: string | null;
  sellerType: SellerType;
};

export type SimilarListing = {
  id: string;
  brand: string;
  model: string;
  year: number;
  km: string;
  unit: string;
  city: string;
  price: number;
  currency: string;
  image: string;
};

export const PROVINCES = [
  "Adana", "Adıyaman", "Afyonkarahisar", "Ağrı", "Aksaray", "Amasya", "Ankara",
  "Antalya", "Ardahan", "Artvin", "Aydın", "Balıkesir", "Bartın", "Batman",
  "Bayburt", "Bilecik", "Bingöl", "Bitlis", "Bolu", "Burdur", "Bursa",
  "Çanakkale", "Çankırı", "Çorum", "Denizli", "Diyarbakır", "Düzce", "Edirne",
  "Elazığ", "Erzincan", "Erzurum", "Eskişehir", "Gaziantep", "Giresun",
  "Gümüşhane", "Hakkari", "Hatay", "Iğdır", "Isparta", "İstanbul", "İzmir",
  "Kahramanmaraş", "Karabük", "Karaman", "Kars", "Kastamonu", "Kayseri",
  "Kırıkkale", "Kırklareli", "Kırşehir", "Kilis", "Kocaeli", "Konya", "Kütahya",
  "Malatya", "Manisa", "Mardin", "Mersin", "Muğla", "Muş", "Nevşehir", "Niğde",
  "Ordu", "Osmaniye", "Rize", "Sakarya", "Samsun", "Şanlıurfa", "Siirt", "Sinop",
  "Şırnak", "Sivas", "Tekirdağ", "Tokat", "Trabzon", "Tunceli", "Uşak", "Van",
  "Yalova", "Yozgat", "Zonguldak",
] as const;

export const BRAND_OPTIONS = [
  "Alfa Romeo", "Audi", "BMW", "BYD", "Chevrolet", "Citroën", "Cupra", "Dacia",
  "DS Automobiles", "Fiat", "Ford", "Honda", "Hyundai", "Isuzu", "Iveco", "Jaguar",
  "Jeep", "Kia", "Land Rover", "Lexus", "Mazda", "Mercedes-Benz", "MG", "Mini",
  "Mitsubishi", "Nissan", "Opel", "Peugeot", "Porsche", "Renault", "Seat", "Skoda",
  "Smart", "Subaru", "Suzuki", "Tesla", "Togg", "Toyota", "Volkswagen", "Volvo",
];

export const FUEL_OPTIONS = ["Benzin", "Dizel", "Hibrit", "Elektrik", "LPG"];
export const GEAR_OPTIONS = ["Otomatik", "Manuel"];
export const CATEGORY_OPTIONS = [
  "Otomobil",
  "Motosiklet",
  "Ticari araç",
  "Kamyon & çekici",
  "Karavan",
  "Tarım traktörü",
  "Diğer araçlar",
];

/** Şehir alanı "İl, İlçe" biçiminde tutulur; eski kayıtlar yalnızca il içerir. */
export function parseCity(raw?: string | null): { province: string; district: string } {
  const s = (raw || "").trim();
  if (!s) return { province: "", district: "" };
  const parts = s.split(/[,/]/).map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 2) {
    return { province: parts[0], district: parts.slice(1).join(", ") };
  }
  return { province: s, district: "" };
}

export function composeCity(province: string, district: string): string {
  const p = province.trim();
  const d = district.trim();
  if (!p) return d;
  return d ? `${p}, ${d}` : p;
}

export function currencySign(currency?: string | null): string {
  return currency === "EUR" ? "€" : "₺";
}

export function formatPrice(price: string | number, currency?: string | null): string {
  const n = Number(price) || 0;
  return `${n.toLocaleString("tr-TR")} ${currencySign(currency)}`;
}

const dateFmt = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Europe/Istanbul",
});

export function formatDate(iso?: string | null): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return dateFmt.format(d);
}

export function statusLabel(listing: {
  status?: string;
  isFeatured?: boolean;
  isCorporateVerified?: boolean;
}): string {
  if (listing.isFeatured) return "Vitrin";
  if (listing.isCorporateVerified) return "Onaylı Galeri";
  if ((listing.status || "active") === "active") return "Yayında";
  return listing.status || "Yayında";
}

/** Veritabanında açıklama alanı yoksa araç bilgilerinden sade bir özet üretir. */
export function buildVehicleSummary(input: {
  year: number;
  brand: string;
  model: string;
  km: string;
  unit: string;
  fuel: string;
  gear: string;
  city: string;
  category: string;
}): string {
  const loc = input.city ? ` ${input.city} konumunda` : "";
  return `${input.year} model ${input.brand} ${input.model}, ${input.km} ${input.unit} ve ${input.fuel || "-"} yakıt, ${input.gear || "-"} vites seçeneğiyle${loc} satışta. ${input.category} kategorisindeki bu araç hakkında daha fazla bilgi için satıcıyla iletişime geçebilirsiniz.`;
}
