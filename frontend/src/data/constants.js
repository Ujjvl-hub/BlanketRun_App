export const APP_NAME = import.meta.env.VITE_APP_NAME ?? "Blanket Run";

export const VOLUNTEER_NAME_KEY = "blanketRun.volunteerName";

export const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

export const POLL_INTERVAL_MS = Number(import.meta.env.VITE_POLL_INTERVAL_MS) || 15000;
export const AI_TIMEOUT_MS = Number(import.meta.env.VITE_AI_TIMEOUT_MS) || 30000;

// Below this, the parsed request is flagged so a human double-checks it.
export const AI_LOW_CONFIDENCE = 0.6;

export const CATEGORIES = [
  { value: "blanket", label: "Blankets" },
  { value: "jacket", label: "Jackets" },
];

export const URGENCY_LEVELS = [
  { value: "low", label: "Can wait" },
  { value: "normal", label: "Normal" },
  { value: "urgent", label: "Urgent" },
];

export const PICKUP_STATUS = {
  OPEN: "open",
  CLAIMED: "claimed",
  COMPLETED: "completed",
};

export const PICKUP_STATUS_LABELS = {
  [PICKUP_STATUS.OPEN]: "Open",
  [PICKUP_STATUS.CLAIMED]: "Claimed",
  [PICKUP_STATUS.COMPLETED]: "Delivered",
};

export const NAV_ITEMS = [
  { to: "/", label: "Overview", end: true },
  { to: "/stock", label: "Stock" },
  { to: "/shelters", label: "Shelter needs" },
  { to: "/pickups", label: "Pickups" },
  { to: "/my-pickups", label: "My pickups" },
  { to: "/ai-desk", label: "AI desk" },
];

export function categoryLabel(value) {
  return CATEGORIES.find((c) => c.value === value)?.label ?? value;
}
