import { categoryLabel } from "../../data/constants";
import { formatTime, unmetNeed } from "../../utils/format";

export default function ShelterCard({ shelter }) {
  const needs = shelter.needs ?? [];
  const unmet = unmetNeed(shelter);

  return (
    <article className="rounded-lg border border-border bg-page p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-medium">{shelter.name}</h3>
          {shelter.address && <p className="text-sm text-muted">{shelter.address}</p>}
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
            unmet > 0 ? "bg-priority/20 text-priority" : "bg-success/15 text-success"
          }`}
        >
          {unmet > 0 ? `${unmet} still needed` : "Covered"}
        </span>
      </div>

      <ul className="mt-3 space-y-2">
        {needs.map((need) => {
          const pct = need.quantity > 0 ? Math.min(100, Math.round((need.fulfilled / need.quantity) * 100)) : 100;
          return (
            <li key={need.category}>
              <div className="flex justify-between text-sm">
                <span>{categoryLabel(need.category)}</span>
                <span className="tabular-nums text-muted">
                  {need.fulfilled} of {need.quantity}
                </span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-page" aria-hidden="true">
                <div className="h-full bg-success" style={{ width: `${pct}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
      {shelter.updatedAt && (
        <p className="mt-3 text-xs text-muted">Request updated {formatTime(shelter.updatedAt)}</p>
      )}
    </article>
  );
}
