import { DEMO_CREDITS } from "@/lib/demoListings";

/** Demo ilanlar gösterilirken üstte çıkan bilgi şeridi. */
export default function DemoNote() {
  return (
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
  );
}
