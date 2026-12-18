import { api } from "../services/api";
import { useFetch } from "../hooks/useFetch";
import { POLL_INTERVAL_MS } from "../data/constants";
import ShelterCard from "../components/shelters/ShelterCard";
import LoadingState from "../components/common/LoadingState";
import ErrorMessage from "../components/common/ErrorMessage";
import EmptyState from "../components/common/EmptyState";

export default function SheltersPage() {
  const { data, loading, error, refetch } = useFetch(() => api.getShelters(), { pollMs: POLL_INTERVAL_MS });

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Shelter needs</h2>
      {loading && !data ? (
        <LoadingState label="Loading shelters" />
      ) : error && !data ? (
        <ErrorMessage error={error} onRetry={refetch} />
      ) : (data ?? []).length === 0 ? (
        <EmptyState title="No shelter requests yet" description="Requests appear here as shelters post what they need." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((s) => (
            <ShelterCard key={s.id} shelter={s} />
          ))}
        </div>
      )}
    </div>
  );
}
