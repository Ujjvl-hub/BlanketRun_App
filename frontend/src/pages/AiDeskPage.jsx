import { api } from "../services/api";
import { useFetch } from "../hooks/useFetch";
import RequestParser from "../components/ai/RequestParser";
import MatchSuggestions from "../components/ai/MatchSuggestions";
import LoadingState from "../components/common/LoadingState";
import ErrorMessage from "../components/common/ErrorMessage";

export default function AiDeskPage() {
  const { data, loading, error, refetch } = useFetch(() => api.getShelters());

  if (loading && !data) return <LoadingState label="Loading shelters" />;
  if (error && !data) return <ErrorMessage error={error} onRetry={refetch} />;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">AI desk</h2>
      <p className="max-w-2xl text-sm text-muted">
        The AI suggests, you decide. Nothing is saved or scheduled until you confirm it.
      </p>
      <RequestParser shelters={data ?? []} onSaved={refetch} />
      <MatchSuggestions shelters={data ?? []} />
    </div>
  );
}
