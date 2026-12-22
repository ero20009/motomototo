"use client";

import type { CSSProperties } from "react";
import type { PartState } from "@/lib/vehicleCondition";

const STATE_CLASS: Record<PartState, string> = {
  "Boyalı": "painted",
  "Lokal Boyalı": "local",
  "Değişen": "changed",
};

/** Üstten görünüm şeması: ön taraf yukarıda, sağ taraf şemanın sağında. */
const ZONES: { part: string; area: string }[] = [
  { part: "Ön tampon", area: "bf" },
  { part: "Sağ ön çamurluk", area: "fr" },
  { part: "Kaput", area: "hood" },
  { part: "Sol ön çamurluk", area: "fl" },
  { part: "Sağ ön kapı", area: "dr" },
  { part: "Tavan", area: "roof" },
  { part: "Sol ön kapı", area: "dl" },
  { part: "Sağ arka kapı", area: "rr" },
  { part: "Sol arka kapı", area: "rl" },
  { part: "Sağ arka çamurluk", area: "brr" },
  { part: "Bagaj kapağı", area: "trunk" },
  { part: "Sol arka çamurluk", area: "brl" },
  { part: "Arka tampon", area: "bb" },
];

type Props = {
  parts: Record<string, PartState>;
  onPartClick?: (part: string) => void;
};

export default function VehicleDiagram({ parts, onPartClick }: Props) {
  return (
    <div className="vdi">
      <div className="vdi-cap">ÖN</div>
      <div className="vdi-grid">
        {ZONES.map((z) => {
          const state = parts[z.part];
          const className = `vdi-zone${state ? ` ${STATE_CLASS[state]}` : ""}${
            onPartClick ? " btn" : ""
          }`;
          const style: CSSProperties = { gridArea: z.area };
          const body = (
            <>
              <span className="vdi-name">{z.part}</span>
              {state && <span className="vdi-state">{state}</span>}
            </>
          );

          if (!onPartClick) {
            return (
              <div key={z.part} className={className} style={style}>
                {body}
              </div>
            );
          }

          return (
            <button
              key={z.part}
              type="button"
              className={className}
              style={style}
              aria-pressed={Boolean(state)}
              aria-label={`${z.part}: ${state || "Orijinal"}`}
              onClick={() => onPartClick(z.part)}
            >
              {body}
            </button>
          );
        })}
      </div>
      <div className="vdi-cap">ARKA</div>
    </div>
  );
}
