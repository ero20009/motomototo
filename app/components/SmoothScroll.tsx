"use client";

import { useEffect } from "react";
import type { LenisLike } from "@/lib/scroll";

/**
 * Lenis ile yumuşak kaydırma. GSAP ticker'ına ve ScrollTrigger'a bağlanır;
 * hareket azaltma tercih edilirse devre dışı kalır.
 */
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    let lenis: import("lenis").default | null = null;
    let gsapRef: typeof import("gsap").gsap | null = null;
    let tick: ((time: number) => void) | null = null;
    let onScroll: (() => void) | null = null;
    let hashTimer: ReturnType<typeof setTimeout> | null = null;

    (async () => {
      const [{ default: Lenis }, { gsap }, { ScrollTrigger }] = await Promise.all([
        import("lenis"),
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;

      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.config({ ignoreMobileResize: true });

      lenis = new Lenis({
        duration: 1.05,
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.4,
        anchors: true,
      });
      window.__lenis = lenis as unknown as LenisLike;

      gsapRef = gsap;
      tick = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      // Kaydırma hareketini ScrollTrigger ile senkron tut.
      onScroll = () => ScrollTrigger.update();
      lenis.on("scroll", onScroll);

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
      if (tick && gsapRef) gsapRef.ticker.remove(tick);
      tick = null;
      if (lenis) {
        if (onScroll) lenis.off("scroll", onScroll);
        lenis.destroy();
      }
      if (window.__lenis === (lenis as unknown as LenisLike)) delete window.__lenis;
    };
  }, []);

  return null;
}
