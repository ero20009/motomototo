/**
 * Kaydırma yardımcıları: Lenis varsa onunla, yoksa tarayıcının kendi yumuşak
 * kaydırmasıyla çalışır. Ağır pencereler açıkken arka plan kaydırmasını kilitler.
 */

export type LenisLike = {
  scrollTo: (
    target: HTMLElement | number | string,
    options?: { offset?: number; duration?: number; immediate?: boolean; force?: boolean }
  ) => void;
  stop: () => void;
  start: () => void;
};

declare global {
  interface Window {
    __lenis?: LenisLike;
  }
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Sayfa içindeki bir bölüme yumuşakça kaydırır. offset negatifse üstte boşluk bırakır. */
export function scrollToId(id: string, offset = 0) {
  if (typeof document === "undefined") return;
  const el = document.getElementById(id);
  if (!el) return;
  const lenis = window.__lenis;
  if (lenis) {
    lenis.scrollTo(el, { offset, duration: 1.05 });
  } else {
    el.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  }
}

let lockCount = 0;

/** Açık pencereler için arka plan kaydırmasını kilitler / serbest bırakır. */
export function lockScroll(lock: boolean) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (lock) {
    lockCount += 1;
    root.classList.add("scroll-locked");
    window.__lenis?.stop();
    return;
  }
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount === 0) {
    root.classList.remove("scroll-locked");
    window.__lenis?.start();
  }
}
