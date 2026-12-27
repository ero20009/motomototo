"use client";

export type SearchFilterState = {
  category: string;
  q: string;
  brand: string;
  model: string;
  province: string;
  district: string;
  priceMin: string;
  priceMax: string;
  currency: string;
  yearMin: string;
  yearMax: string;
  kmMin: string;
  kmMax: string;
  fuel: string;
  gear: string;
  seller: string;
  sort: string;
};

export type SavedSearch = {
  id: string;
  name: string;
  createdAt: string;
  params: Partial<SearchFilterState>;
};

const SEARCH_KEY = "motomototo:saved-searches";
const NOTIF_KEY = "motomototo:notifications-read";

/** Boş ve varsayılan değerleri atar; yalnızca anlamlı filtreleri döndürür. */
export function splitParams(state: SearchFilterState): Partial<SearchFilterState> {
  const out: Record<string, string> = {};
  (Object.keys(state) as (keyof SearchFilterState)[]).forEach((k) => {
    const v = String(state[k] || "").trim();
    if (!v) return;
    if (k === "category" && v === "Tümü") return;
    if (k === "sort" && v === "default") return;
    out[k] = v;
  });
  return out as Partial<SearchFilterState>;
}

export function searchName(params: Partial<SearchFilterState>): string {
  const parts = [
    params.brand,
    params.model,
    params.q,
    params.province,
    params.district,
    params.category,
    params.fuel,
    params.gear,
    params.seller,
  ].filter(Boolean) as string[];
  if (parts.length === 0) return "Tüm ilanlar";
  let name = parts.join(" · ");
  if (params.priceMin || params.priceMax) {
    name += ` · ${params.priceMin || 0}–${params.priceMax || "∞"} ${params.currency === "EUR" ? "€" : "₺"}`;
  }
  return name;
}

export function describeSearch(params: Partial<SearchFilterState>): string[] {
  const out: string[] = [];
  if (params.category && params.category !== "Tümü") out.push(params.category);
  if (params.q) out.push(`"${params.q}"`);
  if (params.brand) out.push(params.brand);
  if (params.model) out.push(params.model);
  if (params.province) out.push(params.province);
  if (params.district) out.push(params.district);
  if (params.priceMin || params.priceMax) {
    out.push(`${params.priceMin || 0}–${params.priceMax || "∞"} ${params.currency === "EUR" ? "€" : "₺"}`);
  }
  if (params.yearMin || params.yearMax) {
    out.push(`Yıl ${params.yearMin || "..."}–${params.yearMax || "..."}`);
  }
  if (params.kmMin || params.kmMax) {
    out.push(`Km ${params.kmMin || 0}–${params.kmMax || "∞"}`);
  }
  if (params.fuel) out.push(params.fuel);
  if (params.gear) out.push(params.gear);
  if (params.seller) out.push(params.seller);
  return out;
}

export function readSavedSearches(): SavedSearch[] {
  try {
    const raw = window.localStorage.getItem(SEARCH_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedSearch[]) : [];
  } catch {
    return [];
  }
}

export function saveSearch(state: SearchFilterState): SavedSearch | null {
  const params = splitParams(state);
  if (Object.keys(params).length === 0) return null;
  const entry: SavedSearch = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: searchName(params),
    createdAt: new Date().toISOString(),
    params,
  };
  const list = [entry, ...readSavedSearches()].slice(0, 20);
  try {
    window.localStorage.setItem(SEARCH_KEY, JSON.stringify(list));
  } catch {
    /* depolama kapalıysa sessizce geç */
  }
  return entry;
}

export function deleteSavedSearch(id: string) {
  const list = readSavedSearches().filter((s) => s.id !== id);
  try {
    window.localStorage.setItem(SEARCH_KEY, JSON.stringify(list));
  } catch {
    /* depolama kapalıysa sessizce geç */
  }
}

export function savedSearchHref(params: Partial<SearchFilterState>): string {
  const sp = new URLSearchParams();
  (Object.keys(params) as (keyof SearchFilterState)[]).forEach((k) => {
    const v = params[k];
    if (v) sp.set(k, v);
  });
  const qs = sp.toString();
  return qs ? `/?${qs}#arama` : "/#arama";
}

/* ── Bildirimler: en son okunma zamanı ── */
export function readNotifReadAt(): string | null {
  try {
    return window.localStorage.getItem(NOTIF_KEY);
  } catch {
    return null;
  }
}

export function writeNotifReadAt(iso: string) {
  try {
    window.localStorage.setItem(NOTIF_KEY, iso);
  } catch {
    /* depolama kapalıysa sessizce geç */
  }
}

/* ── İlan görüntülenme sayacı (veritabanı tablosu yoksa bu tarayıcıda sayılır) ── */
export function recordListingView(id: string) {
  try {
    const seenKey = `motomototo:viewed:${id}`;
    if (window.sessionStorage.getItem(seenKey)) return;
    window.sessionStorage.setItem(seenKey, "1");
    const count = getLocalViews(id) + 1;
    window.localStorage.setItem(`motomototo:views:${id}`, String(count));
  } catch {
    /* depolama kapalıysa sessizce geç */
  }
}

export function getLocalViews(id: string): number {
  try {
    const raw = window.localStorage.getItem(`motomototo:views:${id}`);
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}
