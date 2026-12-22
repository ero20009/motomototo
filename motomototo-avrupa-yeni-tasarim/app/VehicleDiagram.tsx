"use client";

import type { KeyboardEvent, SVGProps } from "react";
import type { PartState } from "@/lib/vehicleCondition";
import { DIAGRAM_ITEMS, DIAGRAM_VIEWBOX } from "@/lib/expertiseDiagram";

const STATE_CLASS: Record<PartState, string> = {
  "Boyalı": "painted",
  "Lokal Boyalı": "local",
  "Değişen": "changed",
};

export const LEGEND_ITEMS: { cls: string; label: string }[] = [
  { cls: "original", label: "Orijinal" },
  { cls: "local", label: "Lokal Boyalı" },
  { cls: "painted", label: "Boyalı" },
  { cls: "changed", label: "Değişen" },
];

type Join = SVGProps<SVGPathElement>["strokeLinejoin"];

type Props = {
  parts: Record<string, PartState>;
  onPartClick?: (part: string) => void;
  /** Üstte sabit renk açıklamasını gösterir (detay sayfası). */
  legend?: boolean;
};

export default function VehicleDiagram({ parts, onPartClick, legend }: Props) {
  const onKey = (part: string) => (e: KeyboardEvent<SVGPathElement>) => {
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
        viewBox={DIAGRAM_VIEWBOX}
        role={onPartClick ? "group" : "img"}
        aria-label="Araç parça şeması, üstten görünüm"
      >
        {DIAGRAM_ITEMS.map((it, i) => {
          if (!it.part) {
            return (
              <path
                key={i}
                d={it.d}
                fill={it.fill ?? "none"}
                stroke={it.stroke}
                strokeWidth={it.strokeWidth}
                strokeLinejoin={it.strokeLinejoin as Join}
                opacity={it.opacity}
              />
            );
          }

          const part = it.part;
          const state = parts[part];
          const cls = `vdi-part${state ? ` ${STATE_CLASS[state]}` : ""}${onPartClick ? " btn" : ""}`;

          return (
            <path
              key={i}
              className={cls}
              d={it.d}
              role={onPartClick ? "button" : undefined}
              tabIndex={onPartClick ? 0 : undefined}
              aria-pressed={onPartClick ? Boolean(state) : undefined}
              aria-label={`${part}: ${state || "Orijinal"}`}
              onClick={onPartClick ? () => onPartClick(part) : undefined}
              onKeyDown={onPartClick ? onKey(part) : undefined}
            >
              <title>{state ? `${part}: ${state}` : part}</title>
            </path>
          );
        })}
      </svg>
      <div className="vdi-cap">ARKA</div>
    </div>
  );
}
