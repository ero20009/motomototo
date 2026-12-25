"use client";

import Image from "next/image";
import type { KeyboardEvent, ReactNode } from "react";
import type { PartState } from "@/lib/vehicleCondition";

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

/**
 * Üstten görünüş aracın parça alanları. Görsel 1166x1349; alanlar yüzde (0-100)
 * koordinatlarında, viewBox "0 0 100 100" + preserveAspectRatio="none" ile ölçeklenir.
 */
const PART_SHAPES: { key: string; part: string; points: string }[] = [
  {
    key: "Ön tampon",
    part: "Ön tampon",
    points:
      "36.0,21.6 36.6,19.5 40.5,18.2 46,17.5 49.5,17.4 53,17.5 58.5,18.2 62.4,19.5 63.0,21.6 59,21.0 49.5,20.4 40,21.0",
  },
  {
    key: "Kaput",
    part: "Kaput",
    points:
      "37.7,21.6 61.3,21.6 61.9,25.5 62.3,29.5 62.3,33.0 59.5,32.0 54.5,31.2 49.5,31.0 44.5,31.2 39.5,32.0 36.7,33.0 36.7,29.5 37.1,25.5",
  },
  {
    key: "Sol ön çamurluk",
    part: "Sol ön çamurluk",
    points:
      "36.1,21.6 37.7,21.6 37.1,25.5 36.7,29.5 36.7,33.0 36.5,37.5 36.0,41.0 35.2,43.5 34.5,43.5 34.4,41.0 34.9,36.5 35.1,32.0 35.3,27.0 35.6,23.5",
  },
  {
    key: "Sağ ön çamurluk",
    part: "Sağ ön çamurluk",
    points:
      "62.9,21.6 61.3,21.6 61.9,25.5 62.3,29.5 62.3,33.0 62.5,37.5 63.0,41.0 63.8,43.5 64.5,43.5 64.6,41.0 64.1,36.5 63.9,32.0 63.7,27.0 63.4,23.5",
  },
  {
    key: "Tavan",
    part: "Tavan",
    points:
      "41.5,43.0 49.5,43.8 57.5,43.0 58.5,47.0 59.0,53.0 59.2,60.0 59.0,64.0 56.5,65.8 49.5,66.4 42.5,65.8 40.0,64.0 39.8,60.0 40.0,53.0 40.5,47.0",
  },
  {
    key: "Sol ön kapı",
    part: "Sol ön kapı",
    points:
      "34.6,43.5 40.9,43.5 40.2,47.0 39.9,52.0 39.8,55.5 34.4,55.5 34.5,50.0",
  },
  {
    key: "Sağ ön kapı",
    part: "Sağ ön kapı",
    points:
      "64.4,43.5 58.1,43.5 58.8,47.0 59.1,52.0 59.2,55.5 64.6,55.5 64.5,50.0",
  },
  {
    key: "Sol arka kapı",
    part: "Sol arka kapı",
    points:
      "34.4,55.5 39.8,55.5 39.9,60.0 40.2,63.5 40.8,66.2 35.0,66.2 34.4,60.0",
  },
  {
    key: "Sağ arka kapı",
    part: "Sağ arka kapı",
    points:
      "64.6,55.5 59.2,55.5 59.1,60.0 58.8,63.5 58.2,66.2 64.0,66.2 64.6,60.0",
  },
  {
    key: "Sol arka çamurluk",
    part: "Sol arka çamurluk",
    points:
      "35.0,66.2 40.8,66.2 42.0,69.5 42.8,72.3 40.5,74.5 39.0,77.0 38.8,78.6 36.0,79.3 35.2,73.0 35.0,69.0",
  },
  {
    key: "Sağ arka çamurluk",
    part: "Sağ arka çamurluk",
    points:
      "64.0,66.2 58.2,66.2 57.0,69.5 56.2,72.3 58.5,74.5 60.0,77.0 60.2,78.6 63.0,79.3 63.8,73.0 64.0,69.0",
  },
  {
    key: "Bagaj kapağı",
    part: "Bagaj kapağı",
    points:
      "43.0,72.2 49.5,72.8 56.0,72.2 58.5,74.5 60.0,77.0 59.5,78.8 49.5,79.2 39.5,78.8 39.0,77.0 40.5,74.5",
  },
  {
    key: "Arka tampon",
    part: "Arka tampon",
    points:
      "36.2,79.0 39.2,79.2 49.5,79.6 59.8,79.2 62.8,79.0 63.6,80.5 61.5,81.5 55,82.2 49.5,82.3 44,82.2 37.5,81.5 35.4,80.5",
  },
  {
    key: "Sol ön çamurluk (yan)",
    part: "Sol ön çamurluk",
    points:
      "8.0,19.6 12.5,18.3 18.5,18.8 21.0,20.8 21.7,26.0 21.7,34.3 13.9,34.3 14.1,30.5 14.6,26.5 13.8,23.5 11.5,21.6 8.8,21.4",
  },
  {
    key: "Sol ön kapı (yan)",
    part: "Sol ön kapı",
    points:
      "7.0,34.3 21.0,34.3 24.5,36.2 26.8,39.5 27.6,44.0 27.8,50.0 27.6,54.2 7.0,54.2",
  },
  {
    key: "Sol arka kapı (yan)",
    part: "Sol arka kapı",
    points:
      "7.0,54.2 27.6,54.2 27.8,60.0 27.4,64.5 25.8,66.6 22.0,67.4 7.3,66.8",
  },
  {
    key: "Sol arka çamurluk (yan)",
    part: "Sol arka çamurluk",
    points:
      "7.6,66.9 20.6,67.4 24.8,68.5 24.6,74.0 22.0,79.0 20.3,81.6 8.5,82.0 8.5,77.2 14.3,77.2 14.5,72.0 13.2,68.8 9.8,67.8",
  },
  {
    key: "Sağ ön çamurluk (yan)",
    part: "Sağ ön çamurluk",
    points:
      "79.0,21.0 82.0,19.0 86.5,18.2 91.0,18.2 94.5,19.3 96.8,21.8 97.3,25.5 97.2,29.0 95.5,31.8 92.0,32.4 88.0,32.0 85.0,29.8 84.4,26.0 84.8,22.8 82.0,22.3 79.5,23.5",
  },
  {
    key: "Sağ ön kapı (yan)",
    part: "Sağ ön kapı",
    points:
      "79.6,34.5 96.4,34.5 96.4,54.4 70.3,54.8 70.3,40.5 74.0,37.2",
  },
  {
    key: "Sağ arka kapı (yan)",
    part: "Sağ arka kapı",
    points:
      "70.3,54.8 96.4,54.4 96.3,60.0 95.8,64.8 93.5,66.4 84.0,67.8 78.0,68.6 74.5,67.2 72.0,64.5 70.8,60.0",
  },
  {
    key: "Sağ arka çamurluk (yan)",
    part: "Sağ arka çamurluk",
    points:
      "78.5,68.4 84.5,67.6 86.5,69.5 85.8,73.5 85.5,77.0 90.0,77.8 95.0,77.2 93.5,80.5 88.0,82.5 81.0,83.2 79.0,80.0 78.2,74.0",
  },
];

type Props = {
  parts: Record<string, PartState>;
  onPartClick?: (part: string) => void;
  /** Üstte sabit renk açıklamasını gösterir (detay sayfası). */
  legend?: boolean;
};

export default function VehicleDiagram({ parts, onPartClick, legend }: Props) {
  const onKey = (part: string) => (e: KeyboardEvent<SVGPolygonElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onPartClick?.(part);
    }
  };

  const polygon = (key: string, part: string, points: string): ReactNode => {
    const state = parts[part];
    const cls = `vdi-part${state ? ` ${STATE_CLASS[state]}` : ""}${onPartClick ? " btn" : ""}`;
    return (
      <polygon
        key={key}
        className={cls}
        points={points}
        vectorEffect="non-scaling-stroke"
        role={onPartClick ? "button" : undefined}
        tabIndex={onPartClick ? 0 : undefined}
        aria-pressed={onPartClick ? Boolean(state) : undefined}
        aria-label={`${part}: ${state || "Orijinal"}`}
        onClick={onPartClick ? () => onPartClick(part) : undefined}
        onKeyDown={onPartClick ? onKey(part) : undefined}
      >
        <title>{state ? `${part}: ${state}` : part}</title>
      </polygon>
    );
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
      <div className="vdi-car">
        <Image
          src="/vehicle-diagram.webp"
          alt="Üstten görünüş sedan araç şeması; ön, arka ve yan görünüşler"
          width={1166}
          height={1349}
          draggable={false}
          style={{ width: "100%", height: "auto" }}
        />
        <svg
          className="vdi-svg"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          role={onPartClick ? "group" : "img"}
          aria-label="Araç parça şeması, üstten görünüm"
        >
          {PART_SHAPES.map((p) => polygon(p.key, p.part, p.points))}
        </svg>
      </div>
      <div className="vdi-cap">ARKA</div>
    </div>
  );
}
