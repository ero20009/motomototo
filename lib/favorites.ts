"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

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

function writeFavorites(next: string[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* depolama kapalıysa sessizce geç */
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Favorileri tarayıcıda saklar; giriş yapmışsa hesaba da senkronize eder. */
export function useFavorites() {
  const [favs, setFavs] = useState<string[]>(() =>
    typeof window === "undefined" ? [] : readFavorites()
  );

  useEffect(() => {
    const sync = () => setFavs(readFavorites());
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  // Giriş yapmış kullanıcı için sunucudan favorileri çek ve birleştir
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data } = await supabase.auth.getSession();
      const uid = data.session?.user?.id;
      if (!uid) return;
      const { data: rows } = await supabase
        .from("user_favorites")
        .select("listing_id")
        .eq("user_id", uid);
      if (cancelled) return;
      const remote = (rows || []).map((r: { listing_id: string }) => r.listing_id);
      const local = readFavorites();
      const merged = Array.from(new Set([...local, ...remote]));
      writeFavorites(merged);
      setFavs(merged);
      // Yerelde olup sunucuda olmayanları ekle
      const toAdd = local.filter((id) => !remote.includes(id));
      if (toAdd.length) {
        await supabase
          .from("user_favorites")
          .upsert(toAdd.map((listing_id) => ({ user_id: uid, listing_id })), {
            onConflict: "user_id,listing_id",
          });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const toggle = useCallback(async (id: string) => {
    const current = readFavorites();
    const next = current.includes(id)
      ? current.filter((x) => x !== id)
      : [...current, id];
    writeFavorites(next);
    setFavs(next);

    const { data } = await supabase.auth.getSession();
    const uid = data.session?.user?.id;
    if (!uid) return;
    if (current.includes(id)) {
      await supabase
        .from("user_favorites")
        .delete()
        .eq("user_id", uid)
        .eq("listing_id", id);
    } else {
      await supabase
        .from("user_favorites")
        .upsert({ user_id: uid, listing_id: id }, { onConflict: "user_id,listing_id" });
    }
  }, []);

  return { favs, toggle };
}
