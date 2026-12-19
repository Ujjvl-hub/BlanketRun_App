import { useMemo, useState } from "react";
import { api } from "../services/api";
import { useFetch } from "../hooks/useFetch";
import { useAuth } from "../context/AuthContext";
import { POLL_INTERVAL_MS, PICKUP_STATUS, PICKUP_STATUS_LABELS } from "../data/constants";
import PickupCard from "../components/pickups/PickupCard";
import ClaimPickupDialog from "../components/pickups/ClaimPickupDialog";
import LoadingState from "../components/common/LoadingState";
import ErrorMessage from "../components/common/ErrorMessage";
import EmptyState from "../components/common/EmptyState";

export default function PickupsPage() {
  const { isDonor } = useAuth();
  const [status, setStatus] = useState(PICKUP_STATUS.OPEN);
  const [claiming, setClaiming] = useState(null);

  const { data, loading, error, refetch } = useFetch(() => api.getPickups(), {
    pollMs: POLL_INTERVAL_MS,
  });

  const visible = useMemo(() => (data ?? []).filter((p) => p.status === status), [data, status]);
  const countFor = (s) => (data ?? []).filter((p) => p.status === s).length;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Pickups</h2>

      <div role="tablist" className="flex gap-1">
        {Object.values(PICKUP_STATUS).map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={status === s}
            onClick={() => setStatus(s)}
            className={`rounded-md px-3 py-1.5 text-sm ${
              status === s ? "bg-action text-page" : "bg-card text-muted hover:text-text"
            }`}
          >
            {PICKUP_STATUS_LABELS[s]}
            {data && <span className="ml-1.5 tabular-nums opacity-70">{countFor(s)}</span>}
          </button>
        ))}
      </div>

      {loading && !data ? (
        <LoadingState label="Loading pickups" />
      ) : error && !data ? (
        <ErrorMessage error={error} onRetry={refetch} />
      ) : visible.length === 0 ? (
        <EmptyState
          title={`No ${PICKUP_STATUS_LABELS[status].toLowerCase()} pickups`}
          description="Check another tab, or come back when new pickups are posted."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((p) => (
            <PickupCard key={p.id} pickup={p} onClaim={isDonor ? setClaiming : undefined} />
          ))}
        </div>
      )}

      {claiming && (
        <ClaimPickupDialog
          pickup={claiming}
          onClose={() => setClaiming(null)}
          onClaimed={() => {
            setClaiming(null);
            refetch();
          }}
          onConflict={refetch}
        />
      )}
    </div>
  );
}