import type { Metadata } from "next";
import Marketplace from "./marketplace";

export const metadata: Metadata = {
  title: "Motomototo | Türkiye'nin Araç İlan Pazaryeri",
  description: "Otomobil, motosiklet, ticari araç ve karavan ilanlarını Motomototo’da keşfedin.",
};

export default function Home() {
  return <Marketplace />;
}

