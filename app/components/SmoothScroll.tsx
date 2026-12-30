"use client";

import { useEffect } from "react";
import type { LenisLike } from "@/lib/scroll";

/**
 * Lenis ile yumuşak kaydırma. Kendi kare döngüsüyle çalışır; GSAP gerekmez.
 * Hareket azaltma tercihi veya dokunmatik ekranda devre dışı kalır.
 */
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches) return;

    let cancelled = false;
    let lenis: import("lenis").default | null = null;
    let rafId: number | null = null;
    let hashTimer: ReturnType<typeof setTimeout> | null = null;

    (async () => {
      const { default: Lenis } = await import("lenis");
      if (cancelled) return;

      lenis = new Lenis({
        autoRaf: false,
        duration: 1.05,
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.4,
      });
      window.__lenis = lenis as unknown as LenisLike;

      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);

      // Sayfa bir bölüm bağlantısıyla açıldıysa (#ilanlar, #hizli-ilan...) hedefe kaydır.
      const hash = decodeURIComponent(window.location.hash.replace(/^#/, ""));
      if (hash) {
        hashTimer = setTimeout(() => {
          const el = document.getElementById(hash);
          if (el) lenis?.scrollTo(el);
        }, 80);
      }
    })();

    return () => {
      cancelled = true;
      if (hashTimer) clearTimeout(hashTimer);
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = null;
      if (lenis) lenis.destroy();
      if (window.__lenis === (lenis as unknown as LenisLike)) delete window.__lenis;
    };
  }, []);

  return null;
}
