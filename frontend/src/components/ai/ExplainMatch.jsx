import { api } from "../../services/api";
import { useAiAction } from "../../hooks/useAiAction";
import AiBadge from "./AiBadge";

export default function ExplainMatch({ pickup }) {
  const explain = useAiAction(api.explainMatch);

  return (
    <div className="mt-3 border-t border-border pt-3">
      {!explain.data && (
        <button
          type="button"
          onClick={() => explain.run(pickup.id)}
          disabled={explain.loading}
          className="text-sm text-action underline-offset-2 hover:underline disabled:opacity-60"
        >
          {explain.loading ? "Working it out…" : "Why this match?"}
        </button>
      )}
      {explain.error && (
        <p role="alert" className="mt-1 text-sm text-danger">{explain.error.message}</p>
      )}
      {explain.data && (
        <div className="space-y-2">
          <p className="text-sm">{explain.data.explanation}</p>
          <AiBadge />
        </div>
      )}
    </div>
  );
}
