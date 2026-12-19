import { useState } from "react";
import { api } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { CATEGORIES } from "../../data/constants";

const fieldClass = "rounded-md border border-border bg-page px-2 py-1.5 text-sm";

// `mine` is the list of this donor's own stock rows.
export default function StockEditor({ mine, onSaved }) {
  const { user } = useAuth();
  const [category, setCategory] = useState(CATEGORIES[0].value);
  const [quantity, setQuantity] = useState(() => String(mine.find((i) => i.category === CATEGORIES[0].value)?.quantity ?? ""));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);

  const pointName = mine[0]?.pointName ?? (user?.organization || user?.name);
  const current = mine.find((i) => i.category === category);

  function handleCategory(value) {
    setCategory(value);
    setQuantity(String(mine.find((i) => i.category === value)?.quantity ?? ""));
    setSaved(false);
    setError(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const qty = Number(quantity);
    if (quantity === "" || !Number.isSafeInteger(qty) || qty < 0) {
      setError("Enter a whole number, 0 or more.");
      return;
    }
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await api.updateStock({ category, quantity: qty });
      setSaved(true);
      onSaved?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-lg border border-border bg-page p-4" aria-labelledby="stock-editor-title">
      <h3 id="stock-editor-title" className="font-semibold">
        Manage your stock
      </h3>
      <p className="mt-1 text-sm text-muted">
        Collection point: <span className="font-medium text-text">{pointName}</span>. Set the total you currently hold.
      </p>

      <form onSubmit={handleSubmit} className="mt-3 flex flex-wrap items-end gap-3">
        <label className="text-sm">
          <span className="block text-muted">Item</span>
          <select
            className={`${fieldClass} mt-1`}
            value={category}
            onChange={(e) => handleCategory(e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm">
          <span className="block text-muted">Total in stock</span>
          <input
            type="number"
            min="0"
            step="1"
            value={quantity}
            onChange={(e) => {
              setQuantity(e.target.value);
              setSaved(false);
            }}
            className={`${fieldClass} mt-1 w-28`}
          />
        </label>

        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-action px-3 py-1.5 text-sm font-medium text-page hover:bg-action/90 disabled:opacity-50"
        >
          {saving ? "Saving…" : current ? "Update stock" : "Add stock"}
        </button>
      </form>

      {current && current.reserved > 0 && (
        <p className="mt-2 text-xs text-muted">
          {current.reserved} are reserved by claimed pickups, so the total can't go below that.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}
      {saved && (
        <p role="status" className="mt-3 text-sm text-success">
          Stock saved.
        </p>
      )}
    </section>
  );
}