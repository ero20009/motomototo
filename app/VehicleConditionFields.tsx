"use client";

import { useState } from "react";
import { ClipboardCheck, ChevronDown, Plus, Wrench } from "lucide-react";
import {
  countParts,
  type PartState,
  type VehicleCondition,
} from "@/lib/vehicleCondition";
import VehicleDiagram, { LEGEND_ITEMS } from "./VehicleDiagram";
import VehiclePartLists from "./VehiclePartLists";

type Props = {
  value: VehicleCondition;
  onChange: (next: VehicleCondition) => void;
};

const STATE_CLASS: Record<PartState, string> = {
  "Boyalı": "painted",
  "Lokal Boyalı": "local",
  "Değişen": "changed",
};

type Brush = PartState | "Orijinal";

const BRUSHES: { value: Brush; cls: string; label: string }[] = LEGEND_ITEMS.map((l) => ({
  value: l.label as Brush,
  cls: l.cls,
  label: l.label,
}));

export default function VehicleConditionFields({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [brush, setBrush] = useState<Brush>("Boyalı");
  const [lastPart, setLastPart] = useState<string | null>(null);
  const counts = countParts(value.parts);
  const total = counts["Boyalı"] + counts["Lokal Boyalı"] + counts["Değişen"];

  const setPart = (part: string, state: PartState) => {
    const parts = { ...value.parts };
    if (parts[part] === state) delete parts[part];
    else parts[part] = state;
    onChange({ ...value, parts });
  };

  const clickPart = (part: string) => {
    setLastPart(part);
    if (brush === "Orijinal") {
      if (!value.parts[part]) return;
      const parts = { ...value.parts };
      delete parts[part];
      onChange({ ...value, parts });
      return;
    }
    setPart(part, brush);
  };

  // Orijinal: en son tıklanan parça işaretliyse onu hemen orijinale döndürür;
  // değilse sonraki tıklamalar için orijinal fırçasını seçer.
  const pickBrush = (b: Brush) => {
    if (b === "Orijinal" && lastPart && value.parts[lastPart]) {
      const parts = { ...value.parts };
      delete parts[lastPart];
      onChange({ ...value, parts });
      setLastPart(null);
      return;
    }
    setBrush(b);
  };

  const clearParts = () => {
    setLastPart(null);
    onChange({ ...value, parts: {} });
  };

  const setExpertise = (patch: Partial<VehicleCondition["expertise"]>) =>
    onChange({ ...value, expertise: { ...value.expertise, ...patch } });

  const expertise = value.expertise;

  return (
    <div className="vc">
      <div className="vc-head">
        <div>
          <div className="vc-title"><Wrench size={14} /> Boyalı veya Değişen Parça</div>
          <div className="vc-sub">
            Aracınızda boyalı, lokal boyalı veya değişen parça bulunuyorsa ekleyin. Orijinal parçalar için işaretleme yapmanıza gerek yoktur.
          </div>
        </div>
        <button
          type="button"
          className="vc-add"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open
            ? <>Kapat <ChevronDown size={14} /></>
            : <><Plus size={14} /> Boyalı veya Değişen Parça ekle</>}
        </button>
      </div>

      {total > 0 && (
        <div className="vc-summary">
          {total} parça seçildi:
          {(["Değişen", "Boyalı", "Lokal Boyalı"] as PartState[]).map((s) =>
            counts[s] > 0 ? (
              <span key={s} className={`vc-chip ${STATE_CLASS[s]}`}>{s}: {counts[s]}</span>
            ) : null
          )}
          {open && (
            <button type="button" className="vc-clear" onClick={clearParts}>Temizle</button>
          )}
        </div>
      )}

      {open && (
        <div className="vc-panel">
          <div className="vc-sub">
            Önce parça durumunu seçin, ardından araç şemasında ilgili parçaya tıklayın. Bir parçayı orijinal durumuna döndürmek için parçayı seçip “Orijinal” düğmesine basın veya aynı duruma yeniden tıklayın.
          </div>
          <div className="vdi-legend" role="group" aria-label="İşaretlenecek durum">
            {BRUSHES.map((b) => (
              <button
                key={b.value}
                type="button"
                className={`vdi-lg ${b.cls}${brush === b.value ? " active" : ""}`}
                aria-pressed={brush === b.value}
                title={
                  b.value === "Orijinal"
                    ? "Son tıkladığınız parçayı orijinale çevirir"
                    : undefined
                }
                onClick={() => pickBrush(b.value)}
              >
                <i /> {b.label}
              </button>
            ))}
          </div>
          <VehicleDiagram parts={value.parts} onPartClick={clickPart} />
          <VehiclePartLists parts={value.parts} />
          <div className="vc-sub">
            Şema üstten görünümü gösterir; aracın ön tarafı yukarıdadır. Parça adını görmek için imleci parçanın üzerine getirin. Seçtiğiniz parçalar aşağıdaki listede görüntülenir.
          </div>
        </div>
      )}

      <div className="vc-exp">
        <div className="vc-title"><ClipboardCheck size={14} /> Ekspertiz</div>
        <div className="vc-exp-opts">
          <button
            type="button"
            className={`vc-exp-opt${expertise.status === "var" ? " active" : ""}`}
            aria-pressed={expertise.status === "var"}
            onClick={() =>
              setExpertise({ status: expertise.status === "var" ? "" : "var" })
            }
          >
            Ekspertiz raporu var
          </button>
          <button
            type="button"
            className={`vc-exp-opt${expertise.status === "yok" ? " active" : ""}`}
            aria-pressed={expertise.status === "yok"}
            onClick={() =>
              setExpertise(
                expertise.status === "yok"
                  ? { status: "" }
                  : { status: "yok", date: "", note: "" }
              )
            }
          >
            Ekspertiz raporu yok
          </button>
        </div>

        {expertise.status === "var" && (
          <div className="vc-exp-fields">
            <label className="vc-field">
              <span>Ekspertiz tarihi (isteğe bağlı)</span>
              <input
                type="date"
                value={expertise.date}
                onChange={(e) => setExpertise({ date: e.target.value })}
              />
            </label>
            <label className="vc-field">
              <span>Ekspertiz merkezi / not (isteğe bağlı)</span>
              <input
                type="text"
                maxLength={120}
                placeholder="Örn. TSE belgeli oto ekspertiz"
                value={expertise.note}
                onChange={(e) => setExpertise({ note: e.target.value })}
              />
            </label>
          </div>
        )}
      </div>
    </div>
  );
}
