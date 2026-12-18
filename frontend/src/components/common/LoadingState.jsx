export default function LoadingState({ label = "Loading" }) {
  return (
    <div role="status" className="flex items-center gap-3 py-10 text-muted">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-border border-t-action motion-reduce:animate-none" />
      <span>{label}…</span>
    </div>
  );
}
