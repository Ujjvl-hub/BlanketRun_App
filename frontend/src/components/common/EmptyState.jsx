export default function EmptyState({ title, description, action }) {
  return (
    <div className="rounded-lg border border-dashed border-border bg-page p-8 text-center">
      <p className="font-medium">{title}</p>
      {description && <p className="mx-auto mt-1 max-w-md text-sm text-muted">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
