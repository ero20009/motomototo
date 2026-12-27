"use client";

import { useEffect } from "react";

/**
 * Ana sayfa GSAP + ScrollTrigger animasyonları: hero girişi, bölüm
 * açılışları, kart stagger'ı ve hero arka planı paralaksı.
 */
export default function HomeAnimations() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches) return;

    let cancelled = false;
    let ctx: { revert: () => void } | null = null;
    let stRef: { getAll: () => { kill: () => void }[]; refresh: () => void } | null = null;
    let onLoad: (() => void) | null = null;
    let refreshTimer: ReturnType<typeof setTimeout> | null = null;
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    let ro: ResizeObserver | null = null;

    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.config({ ignoreMobileResize: true });
      stRef = ScrollTrigger;

      // Hedef yoksa (ör. boş vitrin) GSAP uyarısı üretmeden atla.
      const has = (sel: string) => !!document.querySelector(sel);

      ctx = gsap.context(() => {
        /* ── Hero girişi ── */
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        if (has(".hero .eyebrow"))
          tl.from(".hero .eyebrow", { y: 16, opacity: 0, duration: 0.55 }, 0.1);
        if (has(".hero-content h1"))
          tl.from(
            ".hero-content h1",
            { y: 22, opacity: 0, duration: 0.6, clearProps: "transform,opacity" },
            0.2
          );
        if (has(".hero-content p"))
          tl.from(
            ".hero-content p",
            { y: 16, opacity: 0, duration: 0.55, clearProps: "transform,opacity" },
            0.35
          );
        if (has(".hero-actions > *"))
          tl.from(
            ".hero-actions > *",
            {
              y: 14,
              opacity: 0,
              duration: 0.45,
              stagger: 0.08,
              clearProps: "transform,opacity",
            },
            0.5
          );
        if (has(".hero-note"))
          tl.from(
            ".hero-note",
            { y: 10, opacity: 0, duration: 0.45, clearProps: "transform,opacity" },
            0.65
          );
        if (has(".hv-wrap"))
          tl.from(
            ".hv-wrap",
            { x: 30, opacity: 0, scale: 0.98, duration: 0.7, clearProps: "transform,opacity" },
            0.3
          );

        /* ── Arama paneli ── */
        if (has(".vsearch-panel"))
          gsap.from(".vsearch-panel", {
            y: 30,
            opacity: 0,
            duration: 0.6,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: ".vsearch-panel", start: "top 92%", once: true },
          });

        /* ── Hızlı İlan Ver bölümü ── */
        if (has(".qlm-inline"))
          gsap.from(".qlm-inline", {
            y: 28,
            opacity: 0,
            duration: 0.6,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: ".qlm-inline", start: "top 92%", once: true },
          });

        /* ── Güven şeridi ── */
        if (has(".trust-row > div"))
          gsap.from(".trust-row > div", {
            y: 22,
            opacity: 0,
            duration: 0.5,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: ".trust-row", start: "top 90%", once: true },
          });

        /* ── Vitrin başlık + kartlar ── */
        if (has(".vit-section .section-head"))
          gsap.from(".vit-section .section-head", {
            y: 22,
            opacity: 0,
            duration: 0.55,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: ".vit-section .section-head",
              start: "top 90%",
              once: true,
            },
          });
        if (has(".vit-section .vit-tools"))
          gsap.from(".vit-section .vit-tools", {
            y: 16,
            opacity: 0,
            duration: 0.5,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: ".vit-section .vit-tools", start: "top 92%", once: true },
          });
        if (has(".vit-section .vit-card") && has(".vit-section .vit-grid"))
          gsap.from(".vit-section .vit-card", {
            y: 28,
            opacity: 0,
            duration: 0.5,
            stagger: 0.06,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: ".vit-section .vit-grid", start: "top 88%", once: true },
          });

        /* ── Kurumsal bölüm ── */
        if (has(".dealer .eyebrow"))
          gsap.from(".dealer .eyebrow, .dealer h2, .dealer p, .dealer-link", {
            y: 22,
            opacity: 0,
            duration: 0.55,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: ".dealer", start: "top 85%", once: true },
          });
        if (has(".dealer-stat"))
          gsap.from(".dealer-stat", {
            x: 26,
            opacity: 0,
            duration: 0.6,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: ".dealer", start: "top 85%", once: true },
          });

        /* ── Hero arka planı paralaksı ── */
        if (has(".hero-bg"))
          gsap.to(".hero-bg", {
            yPercent: 10,
            ease: "none",
            scrollTrigger: {
              trigger: ".hero",
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          });
      });

      /* Görseller ve yeni ilanlar yüklendikçe konumları yeniden hesapla. */
      onLoad = () => ScrollTrigger.refresh();
      window.addEventListener("load", onLoad);
      refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 450);

      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(() => {
          if (resizeTimer) clearTimeout(resizeTimer);
          resizeTimer = setTimeout(() => ScrollTrigger.refresh(), 200);
        });
        ro.observe(document.body);
      }
    })();

    return () => {
      cancelled = true;
      if (refreshTimer) clearTimeout(refreshTimer);
      if (resizeTimer) clearTimeout(resizeTimer);
      if (onLoad) window.removeEventListener("load", onLoad);
      ro?.disconnect();
      ctx?.revert();
      stRef?.getAll().forEach((s) => s.kill());
    };
  }, []);

  return null;
}
