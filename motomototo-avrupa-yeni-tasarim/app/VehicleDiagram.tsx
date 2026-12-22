"use client";

import type { KeyboardEvent } from "react";
import type { PartState } from "@/lib/vehicleCondition";

const STATE_CLASS: Record<PartState, string> = {
  "Boyalı": "painted",
  "Lokal Boyalı": "local",
  "Değişen": "changed",
};

/** Şema üzerinde kullanılan kısa harf kodları: B = Boyalı, LB = Lokal Boyalı, D = Değişen. */
const STATE_CODE: Record<PartState, string> = {
  "Boyalı": "B",
  "Lokal Boyalı": "LB",
  "Değişen": "D",
};

export const LEGEND_ITEMS: { cls: string; label: string }[] = [
  { cls: "original", label: "Orijinal" },
  { cls: "local", label: "Lokal Boyalı" },
  { cls: "painted", label: "Boyalı" },
  { cls: "changed", label: "Değişen" },
];

type Zone = {
  part: string;
  d: string;
  cx: number;
  cy: number;
  vertical?: boolean;
};

/** Üstten görünüm şeması: ön taraf yukarıda, sağ taraf şemanın sağında. */
const ZONES: Zone[] = [
  {
    part: "Ön tampon",
    d: "M 88 18 L 232 18 Q 246 18 249 30 L 254 50 L 66 50 L 71 30 Q 74 18 88 18 Z",
    cx: 160,
    cy: 35,
  },
  {
    part: "Sağ ön çamurluk",
    d: "M 238 60 L 262 60 L 274 148 L 246 148 Z",
    cx: 256,
    cy: 104,
    vertical: true,
  },
  {
    part: "Kaput",
    d: "M 88 56 L 232 56 L 240 148 L 80 148 Z",
    cx: 160,
    cy: 102,
  },
  {
    part: "Sol ön çamurluk",
    d: "M 82 60 L 58 60 L 46 148 L 74 148 Z",
    cx: 64,
    cy: 104,
    vertical: true,
  },
  {
    part: "Sağ ön kapı",
    d: "M 244 168 L 277 168 L 280 270 L 242 270 Z",
    cx: 261,
    cy: 219,
    vertical: true,
  },
  {
    part: "Tavan",
    d: "M 104 166 L 216 166 Q 234 166 234 184 L 234 328 Q 234 346 216 346 L 104 346 Q 86 346 86 328 L 86 184 Q 86 166 104 166 Z",
    cx: 160,
    cy: 256,
  },
  {
    part: "Sol ön kapı",
    d: "M 76 168 L 43 168 L 40 270 L 78 270 Z",
    cx: 59,
    cy: 219,
    vertical: true,
  },
  {
    part: "Sağ arka kapı",
    d: "M 242 274 L 280 274 L 278 346 L 240 346 Z",
    cx: 260,
    cy: 310,
    vertical: true,
  },
  {
    part: "Sol arka kapı",
    d: "M 78 274 L 40 274 L 42 346 L 80 346 Z",
    cx: 60,
    cy: 310,
    vertical: true,
  },
  {
    part: "Sağ arka çamurluk",
    d: "M 238 356 L 276 356 L 264 448 L 232 448 Z",
    cx: 252,
    cy: 402,
    vertical: true,
  },
  {
    part: "Bagaj kapağı",
    d: "M 86 356 L 234 356 L 228 448 L 92 448 Z",
    cx: 160,
    cy: 402,
  },
  {
    part: "Sol arka çamurluk",
    d: "M 82 356 L 44 356 L 56 448 L 88 448 Z",
    cx: 68,
    cy: 402,
    vertical: true,
  },
  {
    part: "Arka tampon",
    d: "M 94 454 L 226 454 L 233 478 Q 235 492 220 492 L 100 492 Q 85 492 87 478 Z",
    cx: 160,
    cy: 473,
  },
];

const BODY_PATH =
  "M 92 14 L 228 14 Q 248 14 252 34 L 258 60 L 274 160 L 282 200 L 282 270 L 276 320 L 268 366 L 262 420 L 258 456 L 244 484 Q 236 498 216 498 L 104 498 Q 84 498 76 484 L 62 456 L 58 420 L 52 366 L 44 320 L 38 270 L 38 200 L 46 160 L 62 60 L 68 34 Q 72 14 92 14 Z";

type Props = {
  parts: Record<string, PartState>;
  onPartClick?: (part: string) => void;
  /** Üstte sabit renk açıklamasını gösterir (detay sayfası). */
  legend?: boolean;
  /** Seçili olmayan parçaların adını şemada gösterir (form). */
  showLabels?: boolean;
};

export default function VehicleDiagram({ parts, onPartClick, legend, showLabels }: Props) {
  const onKey = (part: string) => (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onPartClick?.(part);
    }
  };

  return (
    <div className="vdi">
      {legend && (
        <div className="vdi-legend">
          {LEGEND_ITEMS.map((l) => (
            <span key={l.cls} className={`vdi-lg ${l.cls}`}>
              <i /> {l.label}
            </span>
          ))}
        </div>
      )}
      <div className="vdi-cap">ÖN</div>
      <svg
        className="vdi-svg"
        viewBox="0 0 320 504"
        role={onPartClick ? "group" : "img"}
        aria-label="Araç parça şeması, üstten görünüm"
      >
        {/* Gövde silueti, tekerlekler, aynalar ve camlar (dekoratif) */}
        <path className="vdi-body" d={BODY_PATH} />
        <rect className="vdi-wheel" x="30" y="80" width="14" height="52" rx="6" />
        <rect className="vdi-wheel" x="276" y="80" width="14" height="52" rx="6" />
        <rect className="vdi-wheel" x="30" y="392" width="14" height="52" rx="6" />
        <rect className="vdi-wheel" x="276" y="392" width="14" height="52" rx="6" />
        <rect className="vdi-mirror" x="281" y="152" width="14" height="16" rx="5" />
        <rect className="vdi-mirror" x="25" y="152" width="14" height="16" rx="5" />
        <path className="vdi-glass" d="M 92 149 L 228 149 L 224 164 L 96 164 Z" />
        <path className="vdi-glass" d="M 94 346 L 226 346 L 228 355 L 92 355 Z" />

        {ZONES.map((z) => {
          const state = parts[z.part];
          const cls = `vdi-zone${z.vertical ? " vertical" : ""}${
            state ? ` ${STATE_CLASS[state]}` : ""
          }${onPartClick ? " btn" : ""}`;

          return (
            <g
              key={z.part}
              className={cls}
              transform={`translate(${z.cx} ${z.cy})${z.vertical ? " rotate(90)" : ""}`}
              role={onPartClick ? "button" : undefined}
              tabIndex={onPartClick ? 0 : undefined}
              aria-pressed={onPartClick ? Boolean(state) : undefined}
              aria-label={`${z.part}: ${state || "Orijinal"}`}
              onClick={onPartClick ? () => onPartClick(z.part) : undefined}
              onKeyDown={onPartClick ? onKey(z.part) : undefined}
            >
              <title>{state ? `${z.part}: ${state}` : z.part}</title>
              <path d={z.d} transform={`translate(${-z.cx} ${-z.cy})`} strokeLinejoin="round" />
              {state ? (
                <text className="vdi-code" textAnchor="middle" dominantBaseline="central">
                  {STATE_CODE[state]}
                </text>
              ) : showLabels ? (
                <text className="vdi-name" textAnchor="middle" dominantBaseline="central">
                  {z.part}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
      <div className="vdi-cap">ARKA</div>
    </div>
  );
}
