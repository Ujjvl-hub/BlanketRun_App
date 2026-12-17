export default function AiBadge({ children = "AI-generated, check before acting" }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-action/10 px-2 py-0.5 text-xs text-muted">
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-action" />
      {children}
    </span>
  );
}
