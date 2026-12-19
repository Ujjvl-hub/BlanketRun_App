import { useState } from "react";
import { api } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useAiAction } from "../../hooks/useAiAction";
import { categoryLabel } from "../../data/constants";
import AiBadge from "./AiBadge";

const urgencyStyles = {
  urgent: "bg-danger/15 text-danger",
  normal: "bg-action/10 text-action",
  low: "bg-border text-muted",
};

function isValidMatch(match) {
  return (
    match &&
    typeof match.pointId === "string" &&
    typeof match.pointName === "string" &&
    typeof match.category === "string" &&
    Number.isSafeInteger(match.quantity) &&
    match.quantity > 0
  );
}

export default function MatchSuggestions({ shelters }) {
  const { isShelter } = useAuth();
  const [pickedId, setPickedId] = useState("");
  const [created, setCreated] = useState({});
  const [creating, setCreating] = useState(null);
  const [createError, setCreateError] = useState(null);

  const matcher = useAiAction(api.matchCentres);

  // A shelter account always works with its own shelter. Donors choose one.
  const ownShelter = isShelter ? shelters[0] : null;
  const shelterId = isShelter ? ownShelter?.id ?? "" : pickedId;

  const keyOf = (match) => `${match.pointId}-${match.category}`;

  const matches = Array.isArray(matcher.data)
    ? matcher.data.filter(isValidMatch)
    : [];

  async function handleFind() {
    if (!shelterId || matcher.loading) return;

    setCreated({});
    setCreateError(null);
    await matcher.run(shelterId);
  }

  function handleShelterChange(value) {
    setPickedId(value);
    setCreated({});
    setCreateError(null);
    matcher.reset();
  }

  async function handleCreate(match) {
    const key = keyOf(match);

    if (
      !isShelter ||
      !shelterId ||
      !isValidMatch(match) ||
      created[key] ||
      creating === key
    ) {
      return;
    }

    setCreating(key);
    setCreateError(null);

    try {
      // The real backend takes the shelter from the token, not from this field.
      await api.createPickup({
        pointId: match.pointId,
        shelterId,
        category: match.category,
        quantity: match.quantity,
      });

      setCreated((current) => ({
        ...current,
        [key]: true,
      }));
    } catch (err) {
      setCreateError(err.message || "Could not create pickup.");
    } finally {
      setCreating(null);
    }
  }

  return (
    <section
      className="rounded-lg border border-border bg-page p-4"
      aria-labelledby="match-title"
    >
      <div className="flex flex-wrap items-center gap-2">
        <h3 id="match-title" className="font-semibold">
          Intelligent resource allocation
        </h3>
        <AiBadge>Smart stock matching</AiBadge>
      </div>

      <p className="mt-1 text-sm text-muted">
        {isShelter
          ? "Find collection points that can fulfil your shelter's outstanding needs. Review recommendations before creating pickups."
          : "See which collection points can cover a shelter's outstanding needs. Shelters create the pickups, and you can claim them on the Pickups page."}
      </p>

      <div className="mt-4 flex flex-wrap items-end gap-3">
        {isShelter ? (
          <p className="text-sm">
            <span className="block text-muted">Your shelter</span>
            <span className="mt-1 block font-medium">
              {ownShelter?.name ?? "No shelter found"}
            </span>
          </p>
        ) : (
          <label className="text-sm">
            <span className="block text-muted">Select shelter</span>

            <select
              className="mt-1 w-full rounded-md border border-border bg-page px-2 py-1.5 text-sm sm:w-72"
              value={pickedId}
              onChange={(e) => handleShelterChange(e.target.value)}
            >
              <option value="">Choose a shelter</option>

              {shelters.map((shelter) => (
                <option key={shelter.id} value={shelter.id}>
                  {shelter.name}
                </option>
              ))}
            </select>
          </label>
        )}

        <button
          type="button"
          onClick={handleFind}
          disabled={!shelterId || matcher.loading}
          className="rounded-md bg-action px-3 py-1.5 text-sm text-page hover:bg-action/90 disabled:opacity-50"
        >
          {matcher.loading ? "Finding best matches…" : "Find best matches"}
        </button>
      </div>

      {matcher.error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {matcher.error.message}
        </p>
      )}

      {matcher.data && !Array.isArray(matcher.data) && (
        <p role="alert" className="mt-3 text-sm text-danger">
          The matching service returned an invalid response. Please try again.
        </p>
      )}

      {Array.isArray(matcher.data) && matches.length === 0 && (
        <p className="mt-4 rounded-md border border-border p-3 text-sm text-muted">
          No suitable collection points were found for this shelter's
          outstanding needs.
        </p>
      )}

      {matches.length > 0 && (
        <div className="mt-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium">
              Recommended collection points
            </p>

            <span className="text-xs text-muted">
              {matches.length} recommendation{matches.length !== 1 ? "s" : ""}
            </span>
          </div>

          <ul className="space-y-3" aria-live="polite">
            {matches.map((match) => {
              const key = keyOf(match);
              const isCreated = Boolean(created[key]);
              const isCreating = creating === key;

              const scoreIsValid =
                typeof match.score === "number" &&
                Number.isFinite(match.score);

              const score = scoreIsValid
                ? Math.round(Math.max(0, Math.min(1, match.score)) * 100)
                : null;

              const urgency = ["urgent", "normal", "low"].includes(
                match.urgency
              )
                ? match.urgency
                : null;

              return (
                <li
                  key={key}
                  className="rounded-lg border border-border p-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold">
                        {match.pointName}
                      </p>

                      <p className="mt-1 text-sm text-muted">
                        {match.quantity}{" "}
                        {categoryLabel(match.category).toLowerCase()}
                      </p>

                      {score !== null && (
                        <p className="mt-2 text-xs text-muted">
                          Match score: {score}%
                        </p>
                      )}
                    </div>

                    {isShelter && (
                      <button
                        type="button"
                        onClick={() => handleCreate(match)}
                        disabled={isCreated || isCreating || creating !== null}
                        className="shrink-0 rounded-md bg-action px-3 py-1.5 text-sm font-medium text-page hover:bg-action/90 disabled:opacity-50"
                      >
                        {isCreated
                          ? "Pickup created"
                          : isCreating
                            ? "Creating…"
                            : "Create pickup"}
                      </button>
                    )}
                  </div>

                  {urgency && (
                    <span
                      className={`mt-3 inline-flex rounded-full px-2 py-1 text-xs font-medium capitalize ${urgencyStyles[urgency]}`}
                    >
                      {urgency} priority
                    </span>
                  )}

                  {Number.isSafeInteger(match.availableQuantity) && (
                    <p className="mt-2 text-xs text-muted">
                      Available stock: {match.availableQuantity}
                    </p>
                  )}

                  {Number.isSafeInteger(match.unmetNeed) && (
                    <p className="mt-1 text-xs text-muted">
                      Outstanding shelter need: {match.unmetNeed}
                    </p>
                  )}

                  {typeof match.reason === "string" && match.reason && (
                    <div className="mt-3 rounded-md bg-card p-3">
                      <p className="text-xs font-medium text-muted">
                        Why this recommendation?
                      </p>
                      <p className="mt-1 text-sm">
                        {match.reason}
                      </p>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {createError && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {createError}
        </p>
      )}
    </section>
  );
}