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

  const panel = (part: string, d: string): ReactNode => {
    const state = parts[part];
    const cls = `vdi-part${state ? ` ${STATE_CLASS[state]}` : ""}${onPartClick ? " btn" : ""}`;
    return (
      <path
        key={part}
        className={cls}
        d={d}
        fill="url(#vdi-paint)"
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
        viewBox="0 0 520 900"
        role={onPartClick ? "group" : "img"}
        aria-label="Üstten görünüş sedan kaporta krokisi"
      >
        <defs>
          <linearGradient id="vdi-paint" x1="0" y1="0" x2="1" y2="0">
            <stop stopColor="#aeb9c5" />
            <stop offset=".18" stopColor="#f7f9fb" />
            <stop offset=".5" stopColor="#dce3e9" />
            <stop offset=".82" stopColor="#fff" />
            <stop offset="1" stopColor="#aab5c0" />
          </linearGradient>
          <linearGradient id="vdi-glass" x1="0" y1="0" x2=".8" y2="1">
            <stop stopColor="#24394c" />
            <stop offset=".5" stopColor="#8299aa" />
            <stop offset="1" stopColor="#263b4d" />
          </linearGradient>
          <linearGradient id="vdi-rubber" x1="0" x2="1">
            <stop stopColor="#101820" />
            <stop offset=".5" stopColor="#46515b" />
            <stop offset="1" stopColor="#101820" />
          </linearGradient>
          <filter id="vdi-shadow" x="-30%" y="-20%" width="160%" height="150%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
        </defs>

        {/* Zemin gölgesi */}
        <path
          d="M260 34 C177 34 130 65 111 137 L83 255 Q72 300 72 360 V570 Q72 635 91 701 L119 795 Q143 859 260 870 Q377 859 401 795 L429 701 Q448 635 448 570 V360 Q448 300 437 255 L409 137 C390 65 343 34 260 34Z"
          fill="#1c2935"
          opacity=".15"
          filter="url(#vdi-shadow)"
          pointerEvents="none"
        />

        {/* Lastikler */}
        <g fill="url(#vdi-rubber)" stroke="#111a22" strokeWidth="3" pointerEvents="none">
          <path d="M65 205 Q65 187 82 187 H111 Q127 187 127 207 V304 Q127 322 110 322 H82 Q65 322 65 304Z" />
          <path d="M393 207 Q393 187 409 187 H438 Q455 187 455 205 V304 Q455 322 438 322 H410 Q393 322 393 304Z" />
          <path d="M65 595 Q65 577 82 577 H110 Q127 577 127 595 V694 Q127 712 110 712 H82 Q65 712 65 694Z" />
          <path d="M393 595 Q393 577 410 577 H438 Q455 577 455 595 V694 Q455 712 438 712 H410 Q393 712 393 694Z" />
        </g>
        <g fill="none" stroke="#73808b" strokeWidth="2" opacity=".75" pointerEvents="none">
          <path d="M75 211v87 M117 211v87 M403 211v87 M445 211v87 M75 601v87 M117 601v87 M403 601v87 M445 601v87" />
        </g>

        {/* Dış gövde kabuğu */}
        <path
          d="M260 30 C190 30 145 57 126 117 C108 174 94 224 84 280 C76 326 76 373 76 421 V565 C76 638 91 706 118 778 C140 838 185 870 260 875 C335 870 380 838 402 778 C429 706 444 638 444 565 V421 C444 373 444 326 436 280 C426 224 412 174 394 117 C375 57 330 30 260 30Z"
          fill="url(#vdi-paint)"
          stroke="#526170"
          strokeWidth="4"
          pointerEvents="none"
        />

        {/* Ön tampon ve farlar */}
        {panel("Ön tampon", "M178 48 Q260 20 342 48 L357 77 Q260 99 163 77Z")}
        <g pointerEvents="none">
          <path d="M151 91 Q174 76 205 82 L195 103 Q171 111 145 119Z" fill="#dcebf4" stroke="#657482" strokeWidth="2" />
          <path d="M369 91 Q346 76 315 82 L325 103 Q349 111 375 119Z" fill="#dcebf4" stroke="#657482" strokeWidth="2" />
          <path d="M211 65 Q260 54 309 65 L300 78 H220Z" fill="#293945" stroke="#71808d" strokeWidth="2" />
        </g>

        {/* Kaput */}
        {panel("Kaput", "M145 116 Q260 88 375 116 L399 252 Q260 276 121 252Z")}
        <path className="vdi-detail" d="M157 132 Q260 108 363 132 M135 239 Q260 261 385 239" pointerEvents="none" />

        {/* Ön çamurluklar */}
        {panel("Sağ ön çamurluk", "M91 245 Q104 176 129 126 Q137 115 151 112 L123 253 Q112 275 100 304 L88 327Z")}
        {panel("Sol ön çamurluk", "M429 245 Q416 176 391 126 Q383 115 369 112 L397 253 Q408 275 420 304 L432 327Z")}

        {/* Ön cam */}
        <g pointerEvents="none">
          <path d="M126 274 Q260 244 394 274 L370 365 Q260 390 150 365Z" fill="url(#vdi-glass)" stroke="#586a79" strokeWidth="4" />
          <path d="M150 282 Q260 258 370 282 L354 350 Q260 370 166 350Z" fill="none" stroke="#b8c8d3" strokeWidth="2" opacity=".65" />
        </g>

        {/* Tavan */}
        {panel("Tavan", "M151 382 Q260 365 369 382 L365 559 Q260 579 155 559Z")}
        <g pointerEvents="none">
          <path d="M166 397 Q260 383 354 397 L352 542 Q260 558 168 542Z" fill="url(#vdi-paint)" stroke="#a4afb9" strokeWidth="1.5" />
          <path d="M260 390 V553" className="vdi-detail" opacity=".55" />
        </g>

        {/* Kapılar */}
        {panel("Sağ ön kapı", "M82 330 Q112 321 137 329 L151 451 L146 552 Q112 566 82 557Z")}
        {panel("Sol ön kapı", "M438 330 Q408 321 383 329 L369 451 L374 552 Q408 566 438 557Z")}
        {panel("Sağ arka kapı", "M82 565 Q112 574 146 560 L151 650 Q132 676 105 680 L82 650Z")}
        {panel("Sol arka kapı", "M438 565 Q408 574 374 560 L369 650 Q388 676 415 680 L438 650Z")}

        {/* Kapı camları, çizgiler ve kollar */}
        <g pointerEvents="none">
          <path
            d="M91 344 Q113 338 129 344 L138 435 L94 445Z M429 344 Q407 338 391 344 L382 435 L426 445Z"
            fill="url(#vdi-glass)"
            stroke="#657583"
            strokeWidth="2"
          />
          <path d="M94 461 L140 454 M426 461 L380 454 M94 575 L139 568 M426 575 L381 568" className="vdi-detail" />
          <g fill="#657584" stroke="#f4f6f8" strokeWidth="1">
            <rect x="105" y="475" width="27" height="7" rx="3" />
            <rect x="388" y="475" width="27" height="7" rx="3" />
            <rect x="105" y="610" width="27" height="7" rx="3" />
            <rect x="388" y="610" width="27" height="7" rx="3" />
          </g>
        </g>

        {/* Arka çamurluklar */}
        {panel("Sağ arka çamurluk", "M82 658 Q112 680 151 661 L143 774 Q132 814 112 814 Q91 780 82 720Z")}
        {panel("Sol arka çamurluk", "M438 658 Q408 680 369 661 L377 774 Q388 814 408 814 Q429 780 438 720Z")}

        {/* Arka cam */}
        <g pointerEvents="none">
          <path d="M150 674 Q260 693 370 674 L392 760 Q260 786 128 760Z" fill="url(#vdi-glass)" stroke="#586a79" strokeWidth="4" />
          <path d="M166 688 Q260 705 354 688 L371 747 Q260 768 149 747Z" fill="none" stroke="#b8c8d3" strokeWidth="2" opacity=".6" />
        </g>

        {/* Bagaj kapağı */}
        {panel("Bagaj kapağı", "M128 773 Q260 800 392 773 L365 831 Q260 857 155 831Z")}
        <g pointerEvents="none">
          <path d="M155 790 Q260 814 365 790" className="vdi-detail" />
          <path
            d="M112 782 Q130 770 151 779 L160 812 Q137 817 119 805Z M408 782 Q390 770 369 779 L360 812 Q383 817 401 805Z"
            fill="#c64b55"
            stroke="#74323b"
            strokeWidth="2"
          />
        </g>

        {/* Arka tampon */}
        {panel("Arka tampon", "M155 838 Q260 865 365 838 L348 861 Q260 888 172 861Z")}

        {/* Aynalar */}
        <g pointerEvents="none">
          <path
            d="M91 330 L62 315 Q52 311 50 326 L77 354Z M429 330 L458 315 Q468 311 470 326 L443 354Z"
            fill="url(#vdi-paint)"
            stroke="#526170"
            strokeWidth="3"
          />
        </g>
      </svg>
      <div className="vdi-cap">ARKA</div>
    </div>
  );
}
