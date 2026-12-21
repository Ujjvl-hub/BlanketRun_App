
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

const summaryLabels = {
  totalStock: "Total stock",
  availableStock: "Available stock",
  totalShelters: "Total shelters",
  totalPickups: "Total pickups",
  openPickups: "Open pickups",
  claimedPickups: "Claimed pickups",
  completedPickups: "Completed pickups",
  urgentNeeds: "Urgent needs",
};

function formatValue(value) {
  if (value === null || value === undefined) return "0";

  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  if (Array.isArray(value)) {
    return value.length ? value.join(", ") : "None";
  }

  if (typeof value === "object") {
    return Object.entries(value)
      .map(([key, val]) => `${key}: ${formatValue(val)}`)
      .join(" | ");
  }

  return String(value);
}

export default function InsightsPanel() {
  const { data, loading, error, refetch } = useFetch(() =>
    api.getInsights()
  );

  const [refreshing, setRefreshing] = useState(false);

  async function handleRefresh() {
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }

  const summary = data?.summary;

  return (
    <section
      className="rounded-lg border border-border bg-card p-4"
      aria-labelledby="insights-title"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 id="insights-title" className="font-semibold">
            Inventory insights
          </h3>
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

      {loading && !data && (
        <LoadingState label="Analysing stock and requests" />
      )}

      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          Insights couldn't be updated: {error.message}
        </p>
      )}

      {data && (
        <div
          className={`mt-3 space-y-3 ${
            refreshing ? "opacity-60" : ""
          }`}
        >
          {typeof summary === "string" ? (
            <p className="text-sm">{summary}</p>
          ) : summary && typeof summary === "object" ? (
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(summary).map(([key, value]) => (
                <div
                  key={key}
                  className="rounded-md border border-border p-3"
                >
                  <p className="text-xs text-muted">
                    {summaryLabels[key] ?? key}
                  </p>
                  <p className="text-lg font-semibold break-words">
                    {formatValue(value)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted">
              No inventory summary available.
            </p>
          )}

          <ul className="space-y-2">
            {(Array.isArray(data.highlights) ? data.highlights : []).map(
              (h, i) => (
                <li
                  key={i}
                  className={`rounded-md border p-3 ${
                    severityClass[h?.severity] ?? severityClass.info
                  }`}
                >
                  <p className="text-sm font-medium">
                    {formatValue(h?.title)}
                  </p>
                  <p className="text-sm text-muted">
                    {formatValue(h?.detail)}
                  </p>
                </li>
              )
            )}
          </ul>

          {data.generatedAt && (
            <p className="text-xs text-muted">
              Generated at{" "}
              {timeFormat.format(new Date(data.generatedAt))}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
