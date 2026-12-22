"use client";

import { VEHICLE_PARTS, type PartState } from "@/lib/vehicleCondition";

const GROUPS: { state: PartState; title: string; cls: string }[] = [
  { state: "Boyalı", title: "Boyalı Parçalar", cls: "painted" },
  { state: "Lokal Boyalı", title: "Lokal Boyalı Parçalar", cls: "local" },
  { state: "Değişen", title: "Değişen Parçalar", cls: "changed" },
];

export default function VehiclePartLists({ parts }: { parts: Record<string, PartState> }) {
  const cols = GROUPS.map((g) => ({
    ...g,
    items: VEHICLE_PARTS.filter((p) => parts[p] === g.state),
  })).filter((g) => g.items.length > 0);

  if (cols.length === 0) return null;

  return (
    <div className="vpl">
      {cols.map((g) => (
        <ul key={g.state} className={`vpl-col ${g.cls}`}>
          <li className="vpl-title">
            {g.title} ({g.items.length})
          </li>
          {g.items.map((p) => (
            <li key={p} className="vpl-item">{p}</li>
          ))}
        </ul>
      ))}
    </div>
  );
}
