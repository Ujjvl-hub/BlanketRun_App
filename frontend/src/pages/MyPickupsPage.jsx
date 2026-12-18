import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import { useFetch } from "../hooks/useFetch";
import { useVolunteerName } from "../hooks/useVolunteerName";
import { PICKUP_STATUS, POLL_INTERVAL_MS } from "../data/constants";
import PickupCard from "../components/pickups/PickupCard";
import LoadingState from "../components/common/LoadingState";
import ErrorMessage from "../components/common/ErrorMessage";
import EmptyState from "../components/common/EmptyState";

function MyPickupsPage() {
  const [savedName, saveName] = useVolunteerName();
  const [draft, setDraft] = useState(savedName);
  const { data, loading, error, refetch } = useFetch(() => api.getPickups(), {
    pollMs: POLL_INTERVAL_MS,
  });

  const mine = useMemo(() => {
    const key = savedName.trim().toLowerCase();
    if (!key) return [];
    return (data ?? []).filter((p) => p.claimedBy?.trim().toLowerCase() === key);
  }, [data, savedName]);

  const inProgress = mine.filter((p) => p.status === PICKUP_STATUS.CLAIMED);
  const delivered = mine.filter((p) => p.status === PICKUP_STATUS.COMPLETED);

  function handleSubmit(e) {
    e.preventDefault();
    saveName(draft.trim());
  }

  return (
    <section>
      <p className="text-sm font-medium text-action">Volunteer activity</p>
      <h1 className="mt-2 text-3xl font-bold text-text">My pickups</h1>
      <p className="mt-2 text-muted">
        View the pickups you have claimed and their current status.
      </p>

      <form onSubmit={handleSubmit} className="mt-4 flex flex-wrap items-end gap-2">
        <label className="text-sm">
          <span className="block text-muted">Name you claimed with</span>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="mt-1 w-64 rounded-md border border-border px-3 py-1.5"
          />
        </label>
        <button
          type="submit"
          disabled={!draft.trim()}
          className="rounded-md bg-action px-3 py-1.5 text-sm text-page hover:bg-action/90 disabled:opacity-50"
        >
          Show my pickups
        </button>
      </form>

      <div className="mt-6 space-y-6">
        {!savedName.trim() ? (
          <EmptyState
            title="Enter your name to see your pickups"
            description="Use the same name you typed when you claimed a pickup."
          />
        ) : loading && !data ? (
          <LoadingState label="Loading your pickups" />
        ) : error && !data ? (
          <ErrorMessage error={error} onRetry={refetch} />
        ) : mine.length === 0 ? (
          <EmptyState
            title={`No pickups claimed by ${savedName}`}
            description="Check the spelling of your name, or claim an open pickup."
            action={
              <Link to="/pickups" className="text-sm font-medium text-action hover:underline">
                Browse open pickups
              </Link>
            }
          />
        ) : (
          <>
            {inProgress.length > 0 && (
              <div>
                <h2 className="mb-2 font-semibold">In progress</h2>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {inProgress.map((p) => (
                    <PickupCard key={p.id} pickup={p} />
                  ))}
                </div>
              </div>
            )}
            {delivered.length > 0 && (
              <div>
                <h2 className="mb-2 font-semibold">Delivered</h2>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {delivered.map((p) => (
                    <PickupCard key={p.id} pickup={p} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

export default MyPickupsPage;
