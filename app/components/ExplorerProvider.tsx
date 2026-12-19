"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { ALL_BRANDS, ALL_CITIES, cars, type Car } from "../data/cars";

type Explorer = {
  brand: string;
  setBrand: (v: string) => void;
  city: string;
  setCity: (v: string) => void;
  query: string;
  setQuery: (v: string) => void;
  filtered: Car[];
};

const ExplorerContext = createContext<Explorer | null>(null);

// Arama paneli ile ilan listesi aynı filtre durumunu paylaşır.
export function ExplorerProvider({ children }: { children: ReactNode }) {
  const [brand, setBrand] = useState(ALL_BRANDS);
  const [city, setCity] = useState(ALL_CITIES);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cars.filter(
      (c) =>
        (brand === ALL_BRANDS || c.brand === brand) &&
        (city === ALL_CITIES || c.city === city) &&
        `${c.brand} ${c.model}`.toLowerCase().includes(q),
    );
  }, [brand, city, query]);

  const value = useMemo(
    () => ({ brand, setBrand, city, setCity, query, setQuery, filtered }),
    [brand, city, query, filtered],
  );

  return <ExplorerContext.Provider value={value}>{children}</ExplorerContext.Provider>;
}

export function useExplorer() {
  const ctx = useContext(ExplorerContext);
  if (!ctx) throw new Error("useExplorer, ExplorerProvider içinde kullanılmalıdır.");
  return ctx;
}
