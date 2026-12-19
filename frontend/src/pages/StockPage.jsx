import { useMemo, useState } from "react";
import { api } from "../services/api";
import { useFetch } from "../hooks/useFetch";
import { useAuth } from "../context/AuthContext";
import { POLL_INTERVAL_MS } from "../data/constants";
import { availableUnits } from "../utils/format";
import StockCard from "../components/stock/StockCard";
import StockFilters from "../components/stock/StockFilters";
import StockEditor from "../components/stock/StockEditor";
import LoadingState from "../components/common/LoadingState";
import ErrorMessage from "../components/common/ErrorMessage";
import EmptyState from "../components/common/EmptyState";

export default function StockPage() {
  const { isDonor } = useAuth();
  const { data, loading, error, refetch } = useFetch(() => api.getStock(), { pollMs: POLL_INTERVAL_MS });
  const [filters, setFilters] = useState({ category: "", pointId: "", onlyAvailable: false });

  const points = useMemo(() => {
    const map = new Map();
    (data ?? []).forEach((i) => map.set(i.pointId, { id: i.pointId, name: i.pointName }));
    return [...map.values()];
  }, [data]);

  const mine = useMemo(() => (data ?? []).filter((i) => i.isMine), [data]);

  const visible = useMemo(
    () =>
      (data ?? []).filter(
        (i) =>
          (!filters.category || i.category === filters.category) &&
          (!filters.pointId || i.pointId === filters.pointId) &&
          (!filters.onlyAvailable || availableUnits(i) > 0)
      ),
    [data, filters]
  );

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Stock at collection points</h2>
      {isDonor && data && <StockEditor mine={mine} onSaved={refetch} />}
      <StockFilters filters={filters} onChange={setFilters} points={points} />
      {loading && !data ? (
        <LoadingState label="Loading stock" />
      ) : error && !data ? (
        <ErrorMessage error={error} onRetry={refetch} />
      ) : visible.length === 0 ? (
        <EmptyState title="No stock matches these filters" description="Clear a filter to see more collection points." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((item) => (
            <StockCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}