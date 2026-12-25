"use client";

import type { ReactNode } from "react";
import { useRef } from "react";

/** React Bits "SpotlightCard" uyarlaması: imleci izleyen yumuşak ışık. */
export default function SpotlightCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <div ref={ref} className={`spotlight-card ${className}`} onPointerMove={onMove}>
      {children}
    </div>
  );
}
