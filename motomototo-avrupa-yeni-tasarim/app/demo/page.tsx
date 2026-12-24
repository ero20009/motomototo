import type { Metadata } from "next";
import HomeClient from "../HomeClient";
import DemoNote from "../components/DemoNote";
import { DEMO_LISTINGS } from "@/lib/demoListings";

export const metadata: Metadata = {
  title: "Demo vitrin",
  description: "Motomototo ana sayfasının örnek BMW ilanlarıyla önizlemesi.",
  alternates: { canonical: "/demo" },
  robots: { index: false, follow: false },
};

export default function DemoPage() {
  return (
    <>
      <DemoNote />
      <HomeClient initialListings={DEMO_LISTINGS} />
    </>
  );
}
