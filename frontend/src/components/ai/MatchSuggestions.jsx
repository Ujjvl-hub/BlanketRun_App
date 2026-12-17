import { useState } from "react";
import { api } from "../../services/api";
import { useAiAction } from "../../hooks/useAiAction";
import { categoryLabel } from "../../data/constants";
import AiBadge from "./AiBadge";

export default function MatchSuggestions({ shelters }) {
  const [shelterId, setShelterId] = useState("");
  const [created, setCreated] = useState({});
  const [creating, setCreating] = useState(null);
  const [createError, setCreateError] = useState(null);
  const matcher = useAiAction(api.matchCentres);

  const keyOf = (m) => `${m.pointId}-${m.category}`;

  async function handleFind() {
    setCreated({});
    setCreateError(null);
    await matcher.run(shelterId);
  }

  async function handleCreate(match) {
    setCreating(keyOf(match));
    setCreateError(null);
    try {
      await api.createPickup({
        pointId: match.pointId,
        shelterId,
        category: match.category,
        quantity: match.quantity,
      });
      setCreated((c) => ({ ...c, [keyOf(match)]: true }));
    } catch (err) {
      setCreateError(err.message);
    } finally {
      setCreating(null);
    }
  }

  return (
    <section className="rounded-lg border border-border bg-page p-4" aria-labelledby="match-title">
      <div className="flex items-center gap-2">
        <h3 id="match-title" className="font-semibold">Where should this shelter's items come from?</h3>
        <AiBadge>Suggested from live stock</AiBadge>
      </div>

      <div className="mt-3 flex flex-wrap items-end gap-3">
        <label className="text-sm">
          <span className="block text-muted">Shelter</span>
          <select
            className="mt-1 w-full rounded-md border border-border bg-page px-2 py-1.5 text-sm sm:w-72"
            value={shelterId}
            onChange={(e) => {
              setShelterId(e.target.value);
              matcher.reset();
            }}
          >
            <option value="">Choose a shelter</option>
            {shelters.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={handleFind}
          disabled={!shelterId || matcher.loading}
          className="rounded-md bg-action px-3 py-1.5 text-sm text-page hover:bg-action/90 disabled:opacity-50"
        >
          {matcher.loading ? "Matching…" : "Find collection points"}
        </button>
      </div>

      {matcher.error && <p role="alert" className="mt-3 text-sm text-danger">{matcher.error.message}</p>}
      {matcher.data && matcher.data.length === 0 && (
        <p className="mt-3 text-sm text-muted">
          No collection point has stock that fits this shelter's open needs right now.
        </p>
      )}

      {matcher.data?.length > 0 && (
        <ul className="mt-4 space-y-3">
          {matcher.data.map((m) => (
            <li key={keyOf(m)} className="rounded-md border border-border p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-medium">
                    {m.quantity} {categoryLabel(m.category).toLowerCase()} from {m.pointName}
                  </p>
                  <p className="text-xs text-muted tabular-nums">
                    Match strength {Math.round((m.score ?? 0) * 100)}%
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCreate(m)}
                  disabled={created[keyOf(m)] || creating === keyOf(m)}
                  className="rounded-md bg-action px-3 py-1.5 text-sm font-medium text-page disabled:opacity-50"
                >
                  {created[keyOf(m)] ? "Pickup created" : creating === keyOf(m) ? "Creating…" : "Create pickup"}
                </button>
              </div>
              <p className="mt-2 text-sm text-muted">{m.reason}</p>
            </li>
          ))}
        </ul>
      )}
      {createError && <p role="alert" className="mt-3 text-sm text-danger">{createError}</p>}
    </section>
  );
}
