export default function ErrorMessage({ error, onRetry }) {
  const message = error?.message ?? "Something went wrong.";
  return (
    <div role="alert" className="rounded-lg border border-danger/40 bg-danger/10 p-4">
      <p className="font-medium text-danger">Couldn't load this data</p>
      <p className="mt-1 text-sm text-muted">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 rounded-md bg-action px-3 py-1.5 text-sm text-page hover:bg-action/90"
        >
          Try again
        </button>
      )}
    </div>
  );
}
