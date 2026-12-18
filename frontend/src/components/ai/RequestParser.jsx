import { useState } from "react";
import { api } from "../../services/api";
import { useAiAction } from "../../hooks/useAiAction";
import { AI_LOW_CONFIDENCE, CATEGORIES, URGENCY_LEVELS } from "../../data/constants";
import AiBadge from "./AiBadge";

const fieldClass = "rounded-md border border-border bg-page px-2 py-1.5 text-sm";

export default function RequestParser({ shelters, onSaved }) {
  const [shelterId, setShelterId] = useState("");
  const [text, setText] = useState("");
  const [draft, setDraft] = useState(null);
  const [meta, setMeta] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [saved, setSaved] = useState(false);
  const parser = useAiAction(api.parseRequest);

  async function handleParse() {
    setSaved(false);
    setSaveError(null);
    const result = await parser.run(text.trim());
    if (!result) return;
    setDraft((result.needs ?? []).map((n) => ({ ...n, key: crypto.randomUUID() })));
    setMeta({ notes: result.notes, confidence: result.confidence });
  }

  const updateRow = (key, patch) =>
    setDraft((rows) => rows.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const removeRow = (key) => setDraft((rows) => rows.filter((r) => r.key !== key));

  const canSave = shelterId && draft?.length > 0 && draft.every((r) => Number(r.quantity) > 0);

  async function handleSave() {
    setSaving(true);
    setSaveError(null);
    try {
      await api.saveShelterNeeds(shelterId, {
        needs: draft.map(({ category, quantity, urgency }) => ({
          category,
          quantity: Number(quantity),
          urgency,
        })),
        sourceText: text.trim(),
      });
      setSaved(true);
      setDraft(null);
      setMeta(null);
      setText("");
      onSaved?.();
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-lg border border-border bg-page p-4" aria-labelledby="parse-title">
      <div className="flex items-center gap-2">
        <h3 id="parse-title" className="font-semibold">Log a shelter request</h3>
        <AiBadge>Reads plain language</AiBadge>
      </div>
      <p className="mt-1 text-sm text-muted">
        Paste or type what the shelter told you. Review the items it finds before saving.
      </p>

      <label className="mt-3 block text-sm">
        <span className="text-muted">Shelter</span>
        <select className={`${fieldClass} mt-1 block w-full sm:w-72`} value={shelterId} onChange={(e) => setShelterId(e.target.value)}>
          <option value="">Choose a shelter</option>
          {shelters.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </label>

      <label className="mt-3 block text-sm">
        <span className="text-muted">Request</span>
        <textarea
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="mt-1 w-full rounded-md border border-border px-3 py-2"
        />
      </label>

      <button
        type="button"
        onClick={handleParse}
        disabled={!text.trim() || parser.loading}
        className="mt-3 rounded-md bg-action px-3 py-1.5 text-sm text-page hover:bg-action/90 disabled:opacity-50"
      >
        {parser.loading ? "Reading request…" : "Find items in request"}
      </button>

      {parser.error && <p role="alert" className="mt-3 text-sm text-danger">{parser.error.message}</p>}

      {draft && draft.length === 0 && (
        <p className="mt-3 text-sm text-muted">
          No items found. Try naming the item and how many, like "20 jackets for children".
        </p>
      )}

      {draft && draft.length > 0 && (
        <div className="mt-4 space-y-3">
          {meta?.confidence != null && meta.confidence < AI_LOW_CONFIDENCE && (
            <p className="rounded-md bg-priority/15 p-2 text-sm">
              The AI wasn't sure about this one. Check each row against the original message.
            </p>
          )}
          {meta?.notes && <p className="text-sm text-muted">{meta.notes}</p>}

          <ul className="space-y-2">
            {draft.map((row) => (
              <li key={row.key} className="flex flex-wrap items-center gap-2">
                <select aria-label="Item" className={fieldClass} value={row.category} onChange={(e) => updateRow(row.key, { category: e.target.value })}>
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
                <input
                  aria-label="Quantity"
                  type="number"
                  min="1"
                  value={row.quantity}
                  onChange={(e) => updateRow(row.key, { quantity: e.target.value })}
                  className={`${fieldClass} w-24`}
                />
                <select aria-label="Urgency" className={fieldClass} value={row.urgency} onChange={(e) => updateRow(row.key, { urgency: e.target.value })}>
                  {URGENCY_LEVELS.map((u) => (
                    <option key={u.value} value={u.value}>{u.label}</option>
                  ))}
                </select>
                <button type="button" onClick={() => removeRow(row.key)} className="text-sm text-muted hover:text-danger">
                  Remove
                </button>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={handleSave}
            disabled={!canSave || saving}
            className="rounded-md bg-action px-3 py-1.5 text-sm font-medium text-page disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save shelter needs"}
          </button>
          {!shelterId && <p className="text-xs text-muted">Choose a shelter to save these needs.</p>}
          {saveError && <p role="alert" className="text-sm text-danger">{saveError}</p>}
        </div>
      )}

      {saved && <p role="status" className="mt-3 text-sm text-success">Needs saved. The shelter list is updated.</p>}
    </section>
  );
}
