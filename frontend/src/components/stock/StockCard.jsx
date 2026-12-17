import { categoryLabel } from "../../data/constants";
import { availableUnits, formatTime } from "../../utils/format";

export default function StockCard({ item }) {
  const available = availableUnits(item);
  const reserved = item.reserved ?? 0;
  const total = item.quantity ?? 0;
  const pct = total > 0 ? Math.round((available / total) * 100) : 0;

  return (
    <article className="rounded-lg border border-border bg-page p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-medium">{item.pointName}</h3>
          <p className="text-sm text-muted">{categoryLabel(item.category)}</p>
        </div>
        <p className="text-right">
          <span className="block text-2xl font-semibold tabular-nums">{available}</span>
          <span className="text-xs text-muted">available</span>
        </p>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-page" aria-hidden="true">
        <div className="h-full bg-success" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-2 text-xs text-muted">
        {total} in stock, {reserved} reserved by claimed pickups
        {item.updatedAt && ` · updated ${formatTime(item.updatedAt)}`}
      </p>
    </article>
  );
}
