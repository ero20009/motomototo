"use client";

import { ListChecks } from "lucide-react";
import { FEATURE_GROUPS } from "@/lib/listingDetails";

type Props = {
  value: string[];
  onChange: (next: string[]) => void;
};

export default function VehicleFeaturesFields({ value, onChange }: Props) {
  const selected = new Set(value);

  const toggle = (item: string) => {
    const next = new Set(selected);
    if (next.has(item)) next.delete(item);
    else next.add(item);
    onChange(Array.from(next));
  };

  return (
    <div className="vff">
      <div className="vff-head">
        <div>
          <div className="vff-title"><ListChecks size={14} /> İlan Özellikleri</div>
          <div className="vff-sub">
            Aracınızda bulunan donanım özelliklerini listeden seçin. Birden fazla seçenek işaretleyebilirsiniz.
          </div>
        </div>
        <span className="vff-count">{value.length} seçili</span>
      </div>

      {FEATURE_GROUPS.map((group) => (
        <div key={group.title} className="vff-group">
          <div className="vff-group-title">{group.title}</div>
          <div className="vff-items">
            {group.items.map((item) => {
              const on = selected.has(item);
              return (
                <label key={item} className={on ? "vff-item active" : "vff-item"}>
                  <input type="checkbox" checked={on} onChange={() => toggle(item)} />
                  <span>{item}</span>
                </label>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
