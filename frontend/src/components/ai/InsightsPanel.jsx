import { useState } from "react";
import { api } from "../../services/api";
import { useFetch } from "../../hooks/useFetch";
import AiBadge from "./AiBadge";
import LoadingState from "../common/LoadingState";

const severityClass = {
  info: "border-border",
  warning: "border-priority/40 bg-priority/10",
  critical: "border-danger/50 bg-danger/10",
};

const timeFormat = new Intl.DateTimeFormat(undefined, {
  hour: "numeric",
  minute: "2-digit",
  second: "2-digit",
});

export default function InsightsPanel() {
  // No polling: insights cost an AI call, so refresh is manual.
  const { data, loading, error, refetch } = useFetch(() => api.getInsights());
  const [refreshing, setRefreshing] = useState(false);

  async function handleRefresh() {
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <section className="rounded-lg border border-border bg-card p-4" aria-labelledby="insights-title">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 id="insights-title" className="font-semibold">Inventory insights</h3>
          <AiBadge />
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          className="rounded-md border border-border px-3 py-1 text-sm hover:bg-page disabled:opacity-60"
        >
          {refreshing ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      {loading && !data && <LoadingState label="Analysing stock and requests" />}
      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          Insights couldn't be updated: {error.message}
        </p>
      )}

      {data && (
        <div className={`mt-3 space-y-3 ${refreshing ? "opacity-60" : ""}`}>
          <p className="text-sm">{data.summary}</p>
          <ul className="space-y-2">
            {(data.highlights ?? []).map((h, i) => (
              <li key={i} className={`rounded-md border p-3 ${severityClass[h.severity] ?? severityClass.info}`}>
                <p className="text-sm font-medium">{h.title}</p>
                <p className="text-sm text-muted">{h.detail}</p>
              </li>
            ))}
          </ul>
          {data.generatedAt && (
            <p className="text-xs text-muted">
              Generated at {timeFormat.format(new Date(data.generatedAt))}
            </p>
          )}
        </div>
      )}
    </section>
  );
}