"use client";

import { useEffect, useRef, useState } from "react";

/**
 * React Bits "CountUp" uyarlaması: sayı görünür olduğunda hedefe doğru sayar.
 * Değer değişince (ör. filtre sonucu) önceki değerden yeni değere akar.
 * Sunucu çıktısında ve JavaScript kapalıyken son değer görünür.
 */
export default function CountUp({
  to,
  duration = 0.7,
  className = "",
}: {
  to: number;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(to);
  const startedRef = useRef(false);
  const prevRef = useRef(to);
  const rafRef = useRef<number | null>(null);

  const animate = (from: number, target: number) => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || from === target) {
      setDisplay(target);
      return;
    }
    const startedAt = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - startedAt) / (duration * 1000));
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(from + (target - from) * eased));
      if (p < 1) rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(to);
      return;
    }
    const start = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      prevRef.current = to;
      setDisplay(0);
      animate(0, to);
    };
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) {
      start();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          start();
          io.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const from = prevRef.current;
    prevRef.current = to;
    /* Sayaç henüz görünmediyse (ör. URL filtresiyle gelindi) son değeri göster. */
    if (!startedRef.current) {
      setDisplay(to);
      return;
    }
    if (from === to) return;
    animate(from, to);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [to]);

  return (
    <span ref={ref} className={className}>
      {display.toLocaleString("tr-TR")}
    </span>
  );
}
