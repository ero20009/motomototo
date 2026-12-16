"use client";
import React, { useEffect, useState } from "react";
const h = React.createElement;

export function VitrinBox({ items, onSelect, formatPrice }: { items: any[]; onSelect: (c: any) => void; formatPrice: (p: string) => string }) {
  const [idx, setIdx] = useState(0);
  const pool = items.slice(0, 12);

  useEffect(() => {
    if (pool.length <= 4) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % pool.length), 3500);
    return () => clearInterval(t);
  }, [pool.length]);

  const shown = Array.from({ length: Math.min(4, pool.length) }, (_, k) => pool[(idx + k) % pool.length]);

  return h("div", { className: "hero-visual", style: { background: "rgba(15,23,42,0.88)", padding: 16, borderRadius: 16, border: "1px solid rgba(255,255,255,0.14)" } },
    h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, color: "#fff" } },
      h("b", { style: { fontSize: 15 } }, `VİTRİN İLANLARI (${idx + 1}/${pool.length})`),
      h("div", { style: { display: "flex", gap: 6 } },
        h("button", { type: "button", onClick: () => setIdx((i) => (i === 0 ? pool.length - 1 : i - 1)), style: { background: "#1e293b", color: "#fff", border: "1px solid #334155", width: 28, height: 28, borderRadius: 6, cursor: "pointer" } }, "‹"),
        h("button", { type: "button", onClick: () => setIdx((i) => (i + 1) % pool.length), style: { background: "#1e293b", color: "#fff", border: "1px solid #334155", width: 28, height: 28, borderRadius: 6, cursor: "pointer" } }, "›")
      )
    ),
    h("div", { style: { display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10 } },
      shown.map((v, k) => h("div", { key: `${v.id}-${k}`, onClick: () => onSelect(v), style: { background: "#fff", borderRadius: 10, overflow: "hidden", cursor: "pointer" } },
        h("img", { src: v.image, alt: v.model, style: { width: "100%", height: 92, objectFit: "cover", display: "block" } }),
        h("div", { style: { padding: "8px 10px" } },
          h("div", { style: { fontSize: 12, fontWeight: "bold", color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, `${v.brand} ${v.model}`),
          h("div", { style: { fontSize: 12, fontWeight: "bold", color: "#1d4ed8", marginTop: 2 } }, formatPrice(v.price))
        )
      ))
    )
  );
}

