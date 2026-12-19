import { useMemo } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import { useFetch } from "../hooks/useFetch";
import { useAuth } from "../context/AuthContext";
import { PICKUP_STATUS, POLL_INTERVAL_MS } from "../data/constants";
import PickupCard from "../components/pickups/PickupCard";
import LoadingState from "../components/common/LoadingState";
import ErrorMessage from "../components/common/ErrorMessage";
import EmptyState from "../components/common/EmptyState";

function MyPickupsPage() {
  const { user, isDonor } = useAuth();
  const { data, loading, error, refetch } = useFetch(() => api.getPickups(), {
    pollMs: POLL_INTERVAL_MS,
  });

  const mine = useMemo(() => {
    const all = data ?? [];
    if (!isDonor) return all; // Temporary: shelters get ownership in a later file.
    const key = user?.name?.trim().toLowerCase();
    if (!key) return [];
    return all.filter((p) => p.claimedBy?.trim().toLowerCase() === key);
  }, [data, user, isDonor]);

  const inProgress = mine.filter((p) => p.status === PICKUP_STATUS.CLAIMED);
  const delivered = mine.filter((p) => p.status === PICKUP_STATUS.COMPLETED);
  const waiting = mine.filter((p) => p.status === PICKUP_STATUS.OPEN);

  return (
    <section>
      <p className="text-sm font-medium text-action">
        {isDonor ? "Donor activity" : "Shelter activity"}
      </p>
      <h1 className="mt-2 text-3xl font-bold text-text">
        {isDonor ? "My pickups" : "My requests"}
      </h1>
      <p className="mt-2 text-muted">
        {isDonor
          ? "View the pickups you have claimed and their current status."
          : "Track the requests for your shelter and their current status."}
      </p>

      <div className="mt-6 space-y-6">
        {loading && !data ? (
          <LoadingState label="Loading your pickups" />
        ) : error && !data ? (
          <ErrorMessage error={error} onRetry={refetch} />
        ) : mine.length === 0 ? (
          <EmptyState
            title={isDonor ? "You haven't claimed any pickups yet" : "No requests yet"}
            description={
              isDonor
                ? "Claim an open pickup and it will show up here."
                : "Requests for your shelter will show up here."
            }
            action={
              <Link to="/pickups" className="text-sm font-medium text-action hover:underline">
                Browse pickups
              </Link>
            }
          />
        ) : (
          <>
            {waiting.length > 0 && (
              <div>
                <h2 className="mb-2 font-semibold">Waiting for a donor</h2>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {waiting.map((p) => (
                    <PickupCard key={p.id} pickup={p} />
                  ))}
                </div>
              </div>
            )}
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