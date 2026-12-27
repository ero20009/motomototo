"use client";

import { useEffect } from "react";

/**
 * İlan detay sayfası GSAP + ScrollTrigger animasyonları: üst şerit, galeri,
 * satıcı kartı, bilgi kutuları ve benzer ilanlar.
 */
export default function DetailAnimations() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches) return;

    let cancelled = false;
    let ctx: { revert: () => void } | null = null;
    let refreshTimer: ReturnType<typeof setTimeout> | null = null;
    let onLoad: (() => void) | null = null;
    let stRef: { getAll: () => { kill: () => void }[] } | null = null;

    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      stRef = ScrollTrigger;
      const has = (sel: string) => !!document.querySelector(sel);

      ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        if (has(".vd-top"))
          tl.from(".vd-top", { y: -8, opacity: 0, duration: 0.4, clearProps: "transform,opacity" }, 0);
        if (has(".vd-gallery"))
          tl.from(
            ".vd-gallery",
            { y: 18, opacity: 0, duration: 0.55, clearProps: "transform,opacity" },
            0.05
          );
        if (has(".vd-side-card"))
          tl.from(
            ".vd-side-card",
            { x: 24, opacity: 0, duration: 0.6, clearProps: "transform,opacity" },
            0.15
          );

        if (has(".vd-left .vd-box"))
          gsap.utils.toArray<HTMLElement>(".vd-left .vd-box").forEach((box) => {
            gsap.from(box, {
              y: 24,
              opacity: 0,
              duration: 0.55,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: { trigger: box, start: "top 92%", once: true },
            });
          });

        if (has(".vd-similar .section-head"))
          gsap.from(".vd-similar .section-head", {
            y: 20,
            opacity: 0,
            duration: 0.5,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: ".vd-similar .section-head", start: "top 90%", once: true },
          });

        if (has(".vd-sim-card") && has(".vd-sim-grid"))
          gsap.from(".vd-sim-card", {
            y: 24,
            opacity: 0,
            duration: 0.5,
            stagger: 0.06,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: ".vd-sim-grid", start: "top 88%", once: true },
          });
      });

      onLoad = () => ScrollTrigger.refresh();
      window.addEventListener("load", onLoad);
      refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 400);
    })();

    return () => {
      cancelled = true;
      if (refreshTimer) clearTimeout(refreshTimer);
      if (onLoad) window.removeEventListener("load", onLoad);
      ctx?.revert();
      stRef?.getAll().forEach((s) => s.kill());
    };
  }, []);

  return null;
}
