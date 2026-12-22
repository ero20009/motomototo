"use client";

import type { KeyboardEvent } from "react";
import type { PartState } from "@/lib/vehicleCondition";

const STATE_CLASS: Record<PartState, string> = {
  "Boyalı": "painted",
  "Lokal Boyalı": "local",
  "Değişen": "changed",
};

type Zone = {
  part: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rx: number;
  vertical?: boolean;
};

/** Üstten görünüm şeması: ön taraf yukarıda, sağ taraf şemanın sağında. */
const ZONES: Zone[] = [
  { part: "Ön tampon", x: 56, y: 14, w: 188, h: 36, rx: 16 },
  { part: "Sağ ön çamurluk", x: 228, y: 56, w: 28, h: 102, rx: 6, vertical: true },
  { part: "Kaput", x: 76, y: 54, w: 148, h: 104, rx: 10 },
  { part: "Sol ön çamurluk", x: 44, y: 56, w: 28, h: 102, rx: 6, vertical: true },
  { part: "Sağ ön kapı", x: 228, y: 170, w: 28, h: 106, rx: 6, vertical: true },
  { part: "Tavan", x: 76, y: 170, w: 148, h: 208, rx: 12 },
  { part: "Sol ön kapı", x: 44, y: 170, w: 28, h: 106, rx: 6, vertical: true },
  { part: "Sağ arka kapı", x: 228, y: 282, w: 28, h: 96, rx: 6, vertical: true },
  { part: "Sol arka kapı", x: 44, y: 282, w: 28, h: 96, rx: 6, vertical: true },
  { part: "Sağ arka çamurluk", x: 228, y: 388, w: 28, h: 104, rx: 6, vertical: true },
  { part: "Bagaj kapağı", x: 76, y: 388, w: 148, h: 104, rx: 10 },
  { part: "Sol arka çamurluk", x: 44, y: 388, w: 28, h: 104, rx: 6, vertical: true },
  { part: "Arka tampon", x: 56, y: 498, w: 188, h: 36, rx: 16 },
];

type Props = {
  parts: Record<string, PartState>;
  onPartClick?: (part: string) => void;
};

export default function VehicleDiagram({ parts, onPartClick }: Props) {
  const onKey = (part: string) => (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onPartClick?.(part);
    }
  };

  return (
    <div className="vdi">
      <div className="vdi-cap">ÖN</div>
      <svg
        className="vdi-svg"
        viewBox="0 0 300 552"
        role={onPartClick ? "group" : "img"}
        aria-label="Araç parça şeması, üstten görünüm"
      >
        {/* Gövde silueti, tekerlekler, aynalar ve camlar (dekoratif) */}
        <rect className="vdi-body" x="40" y="10" width="220" height="532" rx="64" />
        <rect className="vdi-wheel" x="30" y="80" width="12" height="50" rx="4" />
        <rect className="vdi-wheel" x="258" y="80" width="12" height="50" rx="4" />
        <rect className="vdi-wheel" x="30" y="398" width="12" height="50" rx="4" />
        <rect className="vdi-wheel" x="258" y="398" width="12" height="50" rx="4" />
        <rect className="vdi-mirror" x="268" y="160" width="14" height="18" rx="6" />
        <rect className="vdi-mirror" x="18" y="160" width="14" height="18" rx="6" />
        <rect className="vdi-glass" x="86" y="162" width="128" height="6" rx="3" />
        <rect className="vdi-glass" x="86" y="380" width="128" height="6" rx="3" />

        {ZONES.map((z) => {
          const state = parts[z.part];
          const cls = `vdi-zone${z.vertical ? " vertical" : ""}${
            state ? ` ${STATE_CLASS[state]}` : ""
          }${onPartClick ? " btn" : ""}`;
          const cx = z.x + z.w / 2;
          const cy = z.y + z.h / 2;

          return (
            <g
              key={z.part}
              className={cls}
              transform={`translate(${cx} ${cy})${z.vertical ? " rotate(90)" : ""}`}
              role={onPartClick ? "button" : undefined}
              tabIndex={onPartClick ? 0 : undefined}
              aria-pressed={onPartClick ? Boolean(state) : undefined}
              aria-label={`${z.part}: ${state || "Orijinal"}`}
              onClick={onPartClick ? () => onPartClick(z.part) : undefined}
              onKeyDown={onPartClick ? onKey(z.part) : undefined}
            >
              <rect x={-z.w / 2} y={-z.h / 2} width={z.w} height={z.h} rx={z.rx} />
              <text textAnchor="middle" dominantBaseline="central">
                <tspan className="vdi-name" x="0" dy={state ? "-5" : "0"}>
                  {z.part}
                </tspan>
                {state && (
                  <tspan className="vdi-state" x="0" dy="11">
                    {state}
                  </tspan>
                )}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="vdi-cap">ARKA</div>
    </div>
  );
}
