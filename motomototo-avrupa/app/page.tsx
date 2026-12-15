import type { Metadata } from "next";
import Marketplace from "./marketplace";

export const metadata: Metadata = {
  title: "Motomototo | Araç İlanları",
  description: "Türkiye'de otomobil, motosiklet ve ticari araç ilanlarını keşfedin.",
};

export default function Home() {
  return <Marketplace />;
}

