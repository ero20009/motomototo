"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

const links = [
  { href: "#ilanlar", label: "Araç bul" },
  { href: "#ilanlar", label: "Vitrin ilanları" },
  { href: "#kurumsal", label: "Kurumsal" },
  { href: "#guven", label: "Nasıl çalışır?" },
];

export default function MobileMenu() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  // Esc tuşu menüyü kapatır
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="mobile-menu"
        aria-label={open ? "Menüyü kapat" : "Menüyü aç"}
        aria-expanded={open}
        aria-controls="mobil-menu"
        onClick={() => setOpen((o) => !o)}
      >
        {open ? <X aria-hidden /> : <Menu aria-hidden />}
      </button>

      {open && (
        <nav id="mobil-menu" className="mobile-panel" aria-label="Mobil menü">
          {links.map((l) => (
            <a key={l.label} href={l.href} onClick={close}>{l.label}</a>
          ))}
          <button type="button" className="mobile-login" onClick={close}>Giriş yap</button>
          <a className="mobile-cta" href="#ilanver" onClick={close}>Ücretsiz ilan ver</a>
        </nav>
      )}
    </>
  );
}
