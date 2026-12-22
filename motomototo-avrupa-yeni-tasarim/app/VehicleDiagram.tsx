"use client";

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

  const panel = (part: string, d: string, key: string): ReactNode => {
    const state = parts[part];
    const cls = `vdi-part${state ? ` ${STATE_CLASS[state]}` : ""}${onPartClick ? " btn" : ""}`;
    return (
      <path
        key={key}
        className={cls}
        d={d}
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
        viewBox="140 0 260 752"
        role={onPartClick ? "group" : "img"}
        aria-label="Sedan araç ekspertiz krokisi"
      >
        <defs>
          <g id="vdi-wheel">
            <ellipse className="vdi-tire" cx="0" cy="0" rx="31" ry="43" />
            <ellipse fill="#555" cx="0" cy="0" rx="25" ry="36" />
            <ellipse className="vdi-rim" cx="0" cy="0" rx="21" ry="30" />
            <circle cx="0" cy="0" r="5" fill="#777" stroke="#222" />
            <path
              className="vdi-spoke"
              d="M0-27V-5 M0 5V27 M-19-19L-4-4 M4 4L19 19 M19-19L4-4 M-4 4L-19 19 M-21 0H-5 M5 0H21"
            />
          </g>
        </defs>

        {/* Ön tampon / ön görünüm */}
        <g transform="translate(158 4)">
          {panel("Ön tampon", "M25 4 Q97 -2 169 4 L180 20 L175 52 Q97 61 19 52 L14 20Z", "fb")}
          <path className="vdi-line" d="M32 13H162 M26 24H168 M35 42H159" />
          <path className="vdi-line" d="M48 10L39 28H61L68 10 M126 10L133 28H155L146 10" />
          <path className="vdi-line" d="M75 22H119V45H75Z" />
          <path className="vdi-fine" d="M82 27H112 M82 33H112 M82 39H112" />
          <path className="vdi-line" d="M21 32L43 35 M165 35L177 32" />
        </g>

        {/* Üstten görünüş */}
        <g transform="translate(145 86)">
          <use href="#vdi-wheel" transform="translate(20 90)" />
          <use href="#vdi-wheel" transform="translate(225 90)" />
          <use href="#vdi-wheel" transform="translate(20 510)" />
          <use href="#vdi-wheel" transform="translate(225 510)" />

          <path
            className="vdi-body"
            d="M122 4 C82 4 57 25 48 66 L27 151 Q18 187 18 228 L18 397 Q18 438 30 478 L51 546 Q65 580 122 590 Q179 580 193 546 L214 478 Q226 438 226 397 L226 228 Q226 187 217 151 L196 66 C187 25 162 4 122 4Z"
          />

          {panel("Ön tampon", "M70 9 Q122 -1 174 9 L184 31 Q122 42 60 31Z", "tb")}
          {panel("Kaput", "M55 38 Q122 23 189 38 L204 151 Q122 166 40 151Z", "hood")}
          <path className="vdi-fine" d="M64 49Q122 36 180 49 M49 142Q122 158 195 142" />
          <path
            className="vdi-line"
            d="M48 32Q59 24 75 29L69 42L48 45Z M196 32Q185 24 169 29L175 42L196 45Z"
          />

          <path className="vdi-glass" d="M39 163 Q122 145 205 163 L190 229 Q122 247 54 229Z" />
          <path className="vdi-fine" d="M53 170L78 164L68 232 M191 170L166 164L176 232" />

          {panel("Tavan", "M54 241 Q122 254 190 241 L187 393 Q122 410 57 393Z", "roof")}
          <path className="vdi-fine" d="M64 251Q122 263 180 251 M64 383Q122 398 180 383" />

          <path className="vdi-glass" d="M54 405 Q122 421 190 405 L205 467 Q122 486 39 467Z" />
          <path className="vdi-fine" d="M68 412L82 471 M176 412L162 471" />

          {panel("Bagaj kapağı", "M40 478 Q122 496 204 478 L184 556 Q122 575 60 556Z", "trunk")}
          <path className="vdi-fine" d="M52 489Q122 507 192 489" />

          {panel("Sol ön kapı", "M20 166 L49 160 L54 392 L20 404Z", "dlf")}
          {panel("Sağ ön kapı", "M224 166 L195 160 L190 392 L224 404Z", "drf")}
          {panel("Sol arka kapı", "M20 410 L54 399 L58 468 L30 486Z", "dlr")}
          {panel("Sağ arka kapı", "M224 410 L190 399 L186 468 L214 486Z", "drr")}

          {panel("Sol ön çamurluk", "M20 80Q37 63 48 70L40 151L20 166Z", "flf")}
          {panel("Sağ ön çamurluk", "M224 80Q207 63 196 70L204 151L224 166Z", "flr")}
          {panel("Sol arka çamurluk", "M20 404L54 392L60 556L31 535Z", "rlf")}
          {panel("Sağ arka çamurluk", "M224 404L190 392L184 556L213 535Z", "rlr")}

          <path className="vdi-body" d="M24 169L5 159L1 176L20 191Z" />
          <path className="vdi-body" d="M220 169L239 159L243 176L224 191Z" />
          <path className="vdi-line" d="M26 290H43 M199 290H216 M29 438H44 M200 438H215" />
          <path className="vdi-fine" d="M27 185L27 380 M217 185L217 380" />
        </g>

        {/* Arka tampon / arka görünüm */}
        <g transform="translate(158 686)">
          {panel("Arka tampon", "M19 4 Q97 -2 175 4 L180 36 L169 53 Q97 61 25 53 L14 36Z", "rb")}
          <path className="vdi-line" d="M31 14H163 M25 32H169 M43 43H151" />
          <path className="vdi-line" d="M38 13L48 30H68L72 13 M122 13L126 30H146L156 13" />
          <path className="vdi-fine" d="M78 39H116" />
        </g>
      </svg>
      <div className="vdi-cap">ARKA</div>
    </div>
  );
}
