import { api } from "../services/api";
import { useFetch } from "../hooks/useFetch";
import { POLL_INTERVAL_MS, PICKUP_STATUS } from "../data/constants";
import { availableUnits, unmetNeed } from "../utils/format";
import Statcard from "../components/common/Statcard";
import LoadingState from "../components/common/LoadingState";
import ErrorMessage from "../components/common/ErrorMessage";
import InsightsPanel from "../components/ai/InsightsPanel";

export default function DashboardPage() {
  const opts = { pollMs: POLL_INTERVAL_MS };
  const stock = useFetch(() => api.getStock(), opts);
  const shelters = useFetch(() => api.getShelters(), opts);
  const pickups = useFetch(() => api.getPickups(), opts);

  const firstError = stock.error || shelters.error || pickups.error;
  const loading = (stock.loading || shelters.loading || pickups.loading) && !firstError;

  if (loading) return <LoadingState label="Loading overview" />;
  if (firstError) {
    return (
      <ErrorMessage
        error={firstError}
        onRetry={() => {
          stock.refetch();
          shelters.refetch();
          pickups.refetch();
        }}
      />
    );
  }

  const available = (stock.data ?? []).reduce((s, i) => s + availableUnits(i), 0);
  const unmet = (shelters.data ?? []).reduce((s, sh) => s + unmetNeed(sh), 0);
  const count = (status) => (pickups.data ?? []).filter((p) => p.status === status).length;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Overview</h2>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Statcard label="Units available" value={available} hint="Not reserved by a claimed pickup" />
        <Statcard label="Units shelters still need" value={unmet} />
        <Statcard label="Open pickups" value={count(PICKUP_STATUS.OPEN)} />
        <Statcard label="Claimed pickups" value={count(PICKUP_STATUS.CLAIMED)} />
      </div>
      <InsightsPanel />
    </div>
  );
}
