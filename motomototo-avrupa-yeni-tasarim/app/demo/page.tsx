import type { Metadata } from "next";
import HomeClient from "../HomeClient";
import { DEMO_CREDITS, DEMO_LISTINGS } from "@/lib/demoListings";

export const metadata: Metadata = {
  title: "Demo vitrin",
  description: "Motomototo ana sayfasının örnek BMW ilanlarıyla önizlemesi.",
  alternates: { canonical: "/demo" },
  robots: { index: false, follow: false },
};

export default function DemoPage() {
  return (
    <>
      <div className="demo-note" role="note">
        <strong>Önizleme:</strong> Bu sayfa yalnızca tasarım denemesi içindir, ilanlar örnektir.{" "}
        <details>
          <summary>Görsel kaynakları</summary>
          <ul>
            {DEMO_CREDITS.map((c) => (
              <li key={c.file}>
                {c.file}: {c.creator} · {c.license} ·{" "}
                <a href={c.source} target="_blank" rel="noreferrer noopener">kaynak</a>
              </li>
            ))}
          </ul>
        </details>
      </div>
      <HomeClient initialListings={DEMO_LISTINGS} />
    </>
  );
}
