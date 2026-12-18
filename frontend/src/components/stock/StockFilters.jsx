import { CATEGORIES } from "../../data/constants";

const fieldClass = "rounded-md border border-border bg-page px-3 py-1.5 text-sm";

export default function StockFilters({ filters, onChange, points }) {
  const set = (key, value) => onChange({ ...filters, [key]: value });

  return (
    <div className="flex flex-wrap items-center gap-3">
      <label className="text-sm">
        <span className="mr-2 text-muted">Item</span>
        <select className={fieldClass} value={filters.category} onChange={(e) => set("category", e.target.value)}>
          <option value="">All items</option>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </label>

      <label className="text-sm">
        <span className="mr-2 text-muted">Collection point</span>
        <select className={fieldClass} value={filters.pointId} onChange={(e) => set("pointId", e.target.value)}>
          <option value="">All points</option>
          {points.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </label>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={filters.onlyAvailable}
          onChange={(e) => set("onlyAvailable", e.target.checked)}
        />
        Hide empty stock
      </label>
    </div>
  );
}
