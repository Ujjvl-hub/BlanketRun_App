import { PICKUP_STATUS, PICKUP_STATUS_LABELS, categoryLabel } from "../../data/constants";
import { formatTime } from "../../utils/format";
import ExplainMatch from "../ai/ExplainMatch";

const badgeClass = {
  [PICKUP_STATUS.OPEN]: "bg-priority/20 text-priority",
  [PICKUP_STATUS.CLAIMED]: "bg-action/20 text-action",
  [PICKUP_STATUS.COMPLETED]: "bg-success/15 text-success",
};

export default function PickupCard({ pickup, onClaim }) {
  const isOpen = pickup.status === PICKUP_STATUS.OPEN;

  return (
    <article className="rounded-lg border border-border bg-page p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-medium">
            {pickup.quantity} {categoryLabel(pickup.category).toLowerCase()}
          </h3>
          <p className="text-sm text-muted">
            From {pickup.pointName} to {pickup.shelterName}
          </p>
        </div>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeClass[pickup.status] ?? ""}`}>
          {PICKUP_STATUS_LABELS[pickup.status] ?? pickup.status}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="text-xs text-muted">
          {pickup.claimedBy ? `Claimed by ${pickup.claimedBy}` : `Posted ${formatTime(pickup.createdAt)}`}
        </p>
        {isOpen && onClaim && (
          <button
            type="button"
            onClick={() => onClaim(pickup)}
            className="rounded-md bg-action px-3 py-1.5 text-sm font-medium text-page hover:bg-action/90"
          >
            Claim pickup
          </button>
        )}
        {isOpen && !onClaim && (
          <span className="text-xs text-muted">Waiting for a donor</span>
        )}
      </div>

      <ExplainMatch pickup={pickup} />
    </article>
  );
}