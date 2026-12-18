export function formatTime(iso) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function unmetNeed(shelter) {
  return (shelter.needs ?? []).reduce(
    (sum, n) => sum + Math.max((n.quantity ?? 0) - (n.fulfilled ?? 0), 0),
    0
  );
}

export function availableUnits(item) {
  return Math.max((item.quantity ?? 0) - (item.reserved ?? 0), 0);
}
