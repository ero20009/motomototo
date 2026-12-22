/** Araç gövde/ekspertiz bilgisi: ilan formu ve ilan detay sayfası ortak veri modeli. */

export const VEHICLE_PARTS = [
  "Ön tampon",
  "Arka tampon",
  "Kaput",
  "Tavan",
  "Bagaj kapağı",
  "Sağ ön çamurluk",
  "Sol ön çamurluk",
  "Sağ arka çamurluk",
  "Sol arka çamurluk",
  "Sağ ön kapı",
  "Sol ön kapı",
  "Sağ arka kapı",
  "Sol arka kapı",
] as const;

export type PartState = "Boyalı" | "Lokal Boyalı" | "Değişen";
export const PART_STATES: PartState[] = ["Boyalı", "Lokal Boyalı", "Değişen"];

export type ExpertiseStatus = "var" | "yok" | "";

export type VehicleCondition = {
  parts: Record<string, PartState>;
  expertise: {
    status: ExpertiseStatus;
    date: string;
    note: string;
  };
};

export type VehicleConditionData = {
  parts: Record<string, PartState>;
  expertise: {
    status: "var" | "yok";
    date: string | null;
    note: string | null;
  } | null;
};

export function emptyCondition(): VehicleCondition {
  return { parts: {}, expertise: { status: "", date: "", note: "" } };
}

export function hasVehicleCondition(c: VehicleCondition): boolean {
  return Object.keys(c.parts).length > 0 || c.expertise.status !== "";
}

export function vehicleConditionPayload(c: VehicleCondition) {
  return {
    parts: c.parts,
    expertise: c.expertise.status
      ? {
          status: c.expertise.status,
          date: c.expertise.date || null,
          note: c.expertise.note.trim() || null,
        }
      : null,
  };
}

export function countParts(parts: Record<string, PartState>): Record<PartState, number> {
  const out: Record<PartState, number> = { "Boyalı": 0, "Lokal Boyalı": 0, "Değişen": 0 };
  Object.values(parts).forEach((s) => {
    if (s in out) out[s] += 1;
  });
  return out;
}

/** Veritabanından gelen ham jsonb değerini güvenli biçime çevirir; anlamlı bilgi yoksa null döner. */
export function normalizeVehicleCondition(raw: unknown): VehicleConditionData | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as { parts?: unknown; expertise?: unknown };

  const parts: Record<string, PartState> = {};
  if (r.parts && typeof r.parts === "object") {
    Object.entries(r.parts as Record<string, unknown>).forEach(([k, v]) => {
      if (v === "Boyalı" || v === "Lokal Boyalı" || v === "Değişen") parts[k] = v;
    });
  }

  let expertise: VehicleConditionData["expertise"] = null;
  if (r.expertise && typeof r.expertise === "object") {
    const e = r.expertise as { status?: unknown; date?: unknown; note?: unknown };
    if (e.status === "var" || e.status === "yok") {
      expertise = {
        status: e.status,
        date: typeof e.date === "string" ? e.date : null,
        note: typeof e.note === "string" ? e.note : null,
      };
    }
  }

  if (Object.keys(parts).length === 0 && !expertise) return null;
  return { parts, expertise };
}
