"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "motomototo:favorites";
const CHANGE_EVENT = "motomototo:favorites-changed";

function readFavorites(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

/** Favorileri tarayıcıda saklar; tüm bileşenler aynı listeyi anında görür. */
export function useFavorites() {
  const [favs, setFavs] = useState<string[]>([]);

  useEffect(() => {
    const t = setTimeout(() => setFavs(readFavorites()), 0);
    const sync = () => setFavs(readFavorites());
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      clearTimeout(t);
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const toggle = useCallback((id: string) => {
    const current = readFavorites();
    const next = current.includes(id)
      ? current.filter((x) => x !== id)
      : [...current, id];
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* depolama kapalıysa sessizce geç */
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  return { favs, toggle };
}
