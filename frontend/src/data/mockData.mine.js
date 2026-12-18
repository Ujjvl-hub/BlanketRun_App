export const dashboardStats = [
  {
    label: "Blankets available",
    value: 24,
    detail: "Across 4 collection points",
    icon: "blanket",
  },
  {
    label: "Jackets available",
    value: 18,
    detail: "Across 3 collection points",
    icon: "jacket",
  },
  {
    label: "Open shelter requests",
    value: 6,
    detail: "2 marked urgent",
    icon: "shelter",
  },
  {
    label: "Pickups to coordinate",
    value: 4,
    detail: "Waiting for a volunteer",
    icon: "pickup",
  },
];

export const urgentShelterRequest = {
  shelter: "Northside Community Shelter",
  location: "North District",
  requestedItems: [
    { item: "Blankets", quantity: 8 },
    { item: "Winter jackets", quantity: 5 },
  ],
  priority: "Urgent",
  updated: "Updated 20 minutes ago",
};

export const recentActivity = [
  {
    id: 1,
    message: "Maya claimed a pickup from Riverside Collection Point",
    time: "12 minutes ago",
  },
  {
    id: 2,
    message: "Northside Community Shelter updated its blanket request",
    time: "35 minutes ago",
  },
  {
    id: 3,
    message: "18 winter jackets were added at Eastside Community Center",
    time: "1 hour ago",
  },
];