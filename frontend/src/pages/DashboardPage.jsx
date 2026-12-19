
import { api } from "../services/api";
import { useFetch } from "../hooks/useFetch";
import { POLL_INTERVAL_MS, PICKUP_STATUS } from "../data/constants";
import { availableUnits, unmetNeed } from "../utils/format";

import StatCard from "../components/common/StatCard";
import LoadingState from "../components/common/LoadingState";
import ErrorMessage from "../components/common/ErrorMessage";
import InsightsPanel from "../components/ai/InsightsPanel";


export default function DashboardPage() {
  const opts = { pollMs: POLL_INTERVAL_MS };

  const stock = useFetch(() => api.getStock(), opts);
  const shelters = useFetch(() => api.getShelters(), opts);
  const pickups = useFetch(() => api.getPickups(), opts);

  const firstError = stock.error || shelters.error || pickups.error;

  const loading =
    (stock.loading || shelters.loading || pickups.loading) &&
    !firstError;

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

  const stockItems = stock.data ?? [];
  const shelterItems = shelters.data ?? [];
  const pickupItems = pickups.data ?? [];

  const available = stockItems.reduce(
    (sum, item) => sum + availableUnits(item),
    0
  );

  const unmet = shelterItems.reduce(
    (sum, shelter) => sum + unmetNeed(shelter),
    0
  );

  const count = (status) =>
    pickupItems.filter((pickup) => pickup.status === status).length;

  const stats = [
    {
      label: "Units available",
      value: available,
      hint: "Not reserved by a claimed pickup",
      icon: "📦",
      color: "text-[#63D6A6]",
      bg: "bg-[#163E38]",
    },
    {
      label: "Shelter demand",
      value: unmet,
      hint: "Units shelters still need",
      icon: "🏠",
      color: "text-[#E8A64A]",
      bg: "bg-[#403321]",
    },
    {
      label: "Open pickups",
      value: count(PICKUP_STATUS.OPEN),
      hint: "Waiting for volunteers",
      icon: "🚚",
      color: "text-[#63B7E8]",
      bg: "bg-[#18364A]",
    },
    {
      label: "Claimed pickups",
      value: count(PICKUP_STATUS.CLAIMED),
      hint: "Currently assigned",
      icon: "✓",
      color: "text-[#B49AF5]",
      bg: "bg-[#30294B]",
    },
  ];

  const categories = [
    ...new Set(stockItems.map((item) => item.category)),
  ];

  const inventory = categories.map((category) => {
    const units = stockItems
      .filter((item) => item.category === category)
      .reduce((sum, item) => sum + availableUnits(item), 0);

    return { category, units };
  });

  const maxInventory = Math.max(
    ...inventory.map((item) => item.units),
    1
  );

  const recentPickups = [...pickupItems]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 4);

  return (
    <div className="min-h-screen space-y-7 bg-[#0B1726] p-1 text-[#E7EDF5]">

      {/* Dashboard heading */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#27B889]">
            Workspace / Dashboard
          </p>

          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#E7EDF5]">
            Overview
          </h2>

          <p className="mt-2 text-sm text-[#91A4B9]">
            Monitor inventory, shelter demand and pickup operations.
          </p>
        </div>

        <div className="rounded-xl border border-[#30445B] bg-[#1B3046] px-4 py-3">
          <p className="text-xs text-[#91A4B9]">Platform status</p>
          <div className="mt-1 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#27B889]" />
            <span className="text-sm font-semibold text-[#63D6A6]">
              Operational
            </span>
          </div>
        </div>
      </section>

      {/* KPI Cards */}
      <section>
        <div className="mb-4">
          <h3 className="font-semibold text-[#E7EDF5]">
            Operations at a glance
          </h3>
          <p className="mt-1 text-xs text-[#91A4B9]">
            Current platform statistics
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="group rounded-2xl border border-[#30445B] bg-[#1B3046] p-5 transition-all duration-200 hover:-translate-y-1 hover:border-[#27B889]/50 hover:shadow-lg hover:shadow-black/20"
            >
              <div className="flex items-start justify-between">
                <p className="text-sm font-medium text-[#91A4B9]">
                  {stat.label}
                </p>

                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${stat.bg} ${stat.color}`}
                >
                  {stat.icon}
                </div>
              </div>

              <h3 className="mt-5 text-3xl font-bold tracking-tight text-[#E7EDF5] tabular-nums">
                {stat.value}
              </h3>

              <p className="mt-2 text-xs text-[#91A4B9]">
                {stat.hint}
              </p>

              <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-[#30445B]">
                <div className="h-full w-1/3 rounded-full bg-[#27B889] transition-all group-hover:w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Inventory and pickup activity */}
      <section className="grid gap-5 xl:grid-cols-5">

        {/* Inventory distribution */}
        <div className="rounded-2xl border border-[#30445B] bg-[#1B3046] p-5 xl:col-span-2">
          <div className="mb-6">
            <h3 className="font-semibold text-[#E7EDF5]">
              Inventory distribution
            </h3>
            <p className="mt-1 text-xs text-[#91A4B9]">
              Available units by category
            </p>
          </div>

          {inventory.length === 0 ? (
            <p className="py-5 text-sm text-[#91A4B9]">
              No inventory data available.
            </p>
          ) : (
            <div className="space-y-6">
              {inventory.map((item) => (
                <div key={item.category}>
                  <div className="mb-2 flex justify-between">
                    <span className="text-sm text-[#C4D1DF] capitalize">
                      {item.category}
                    </span>

                    <span className="text-sm font-semibold text-[#E7EDF5]">
                      {item.units} units
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-[#30445B]">
                    <div
                      className="h-full rounded-full bg-[#27B889] transition-all duration-500"
                      style={{
                        width: `${(item.units / maxInventory) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-7 border-t border-[#30445B] pt-4">
            <p className="text-xs text-[#91A4B9]">
              Total available inventory
            </p>
            <p className="mt-1 text-xl font-bold text-[#63D6A6]">
              {available} units
            </p>
          </div>
        </div>

        {/* Recent pickups */}
        <div className="rounded-2xl border border-[#30445B] bg-[#1B3046] p-5 xl:col-span-3">
          <div className="mb-5">
            <h3 className="font-semibold text-[#E7EDF5]">
              Recent pickup activity
            </h3>
            <p className="mt-1 text-xs text-[#91A4B9]">
              Latest collection assignments
            </p>
          </div>

          {recentPickups.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#30445B] py-10 text-center">
              <p className="text-sm text-[#91A4B9]">
                No pickup activity yet.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#30445B]">
              {recentPickups.map((pickup) => {
                const statusStyles = {
                  open: "bg-[#403321] text-[#E8A64A]",
                  claimed: "bg-[#18364A] text-[#63B7E8]",
                  completed: "bg-[#163E38] text-[#63D6A6]",
                };

                return (
                  <div
                    key={pickup.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-1 last:pb-1"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#163E38] text-[#63D6A6]">
                        <span className="text-lg">📦</span>
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-[#E7EDF5]">
                          {pickup.category} pickup
                        </p>

                        <p className="mt-1 text-xs text-[#91A4B9]">
                          {pickup.quantity} units
                        </p>
                      </div>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        statusStyles[pickup.status] ??
                        "bg-[#30445B] text-[#91A4B9]"
                      }`}
                    >
                      {pickup.status}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* AI Insights */}
      <section className="overflow-hidden rounded-2xl border border-[#30445B] bg-[#1B3046]">
        <div className="border-b border-[#30445B] px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="text-xl text-[#63D6A6]">✦</span>
            <h3 className="font-semibold text-[#E7EDF5]">
              AI inventory insights
            </h3>
          </div>

          <p className="mt-1 text-xs text-[#91A4B9]">
            Intelligent recommendations for better resource distribution.
          </p>
        </div>

        <div className="p-4">
          <InsightsPanel />
        </div>
      </section>

    </div>
  );
}
