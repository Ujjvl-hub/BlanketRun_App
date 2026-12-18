import { useEffect, useState } from "react";
import { api } from "../../services/api";
import { USE_MOCK, categoryLabel } from "../../data/constants";
import { useVolunteerName } from "../../hooks/useVolunteerName";

export default function ClaimPickupDialog({ pickup, onClose, onClaimed, onConflict }) {
  const [savedName, saveName] = useVolunteerName();
  const [name, setName] = useState(savedName);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [simulated, setSimulated] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);  

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      await api.claimPickup({ pickupId: pickup.id, volunteerName: name.trim(), version: pickup.version });
      saveName(name.trim());
      onClaimed();
    } catch (err) {
      if (err.isConflict) {
        // Someone else claimed it, or stock/needs changed. Refresh the list and close.
        onConflict?.();
        setError("This pickup was just claimed or changed by someone else. The list has been refreshed.");
      } else {
        setError(err.message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="claim-title"
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-lg bg-card p-5 shadow-xl"
      >
        <h2 id="claim-title" className="text-lg font-semibold">Claim this pickup</h2>
        <p className="mt-1 text-sm text-muted">
          {pickup.quantity} {categoryLabel(pickup.category).toLowerCase()} from {pickup.pointName} to {pickup.shelterName}.
          Once you claim it, the stock is reserved for you.
        </p>

        <label className="mt-4 block text-sm">
          <span className="text-muted">Your name</span>
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="mt-1 w-full rounded-md border border-border px-3 py-2"
          />
        </label>

        {USE_MOCK && (
          <button
            type="button"
            disabled={simulated}
            onClick={async () => {
              await api.simulateOtherClaim(pickup.id);
              setSimulated(true);
            }}
            className="mt-4 w-full rounded-md border border-dashed border-priority/50 px-3 py-2 text-left text-sm text-priority disabled:opacity-70"
          >
            {simulated
              ? "Another volunteer just claimed this. Now click Claim pickup to see the conflict."
              : "Demo: let another volunteer claim this first"}
          </button>
        )}

        {error && (
          <p role="alert" className="mt-3 rounded-md bg-danger/10 p-2 text-sm text-danger">
            {error}
          </p>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-md px-3 py-1.5 text-sm hover:bg-page">
            {error ? "Close" : "Cancel"}
          </button>
          <button
            type="submit"
            disabled={submitting || !name.trim()}
            className="rounded-md bg-action px-3 py-1.5 text-sm font-medium text-page disabled:opacity-50"
          >
            {submitting ? "Claiming…" : "Claim pickup"}
          </button>
        </div>
      </form>
    </div>
  );
}