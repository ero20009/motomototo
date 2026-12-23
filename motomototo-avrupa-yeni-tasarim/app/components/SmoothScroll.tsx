"use client";

import { useEffect } from "react";

/**
 * Lenis ile yumuşak kaydırma. GSAP ticker'ına bağlanır; hareket azaltma
 * tercih edilirse devre dışı kalır.
 */
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    let lenis: import("lenis").default | null = null;
    let gsapRef: typeof import("gsap").gsap | null = null;
    let tick: ((time: number) => void) | null = null;

    (async () => {
      const [{ default: Lenis }, { gsap }] = await Promise.all([
        import("lenis"),
        import("gsap"),
      ]);
      if (cancelled) return;

      lenis = new Lenis({
        duration: 1.05,
        smoothWheel: true,
        wheelMultiplier: 1,
        anchors: true,
      });
      gsapRef = gsap;
      tick = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    })();

    return () => {
      cancelled = true;
      if (tick && gsapRef) gsapRef.ticker.remove(tick);
      tick = null;
      lenis?.destroy();
    };
  }, []);

  return null;
}
