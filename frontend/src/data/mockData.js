// Demo data used only when VITE_USE_MOCK=true. Not imported by the real API path.
const ago = (minutes) => new Date(Date.now() - minutes * 60000).toISOString();

export const seed = {
  points: [
    { id: "cp1", name: "Riverside Library" },
    { id: "cp2", name: "Community Hall" },
    { id: "cp3", name: "North Fire Station" },
  ],
  shelters: [
    {
      id: "sh1",
      name: "Harbor Street Shelter",
      address: "12 Harbor Street",
      updatedAt: ago(40),
      needs: [
        { category: "blanket", quantity: 40, fulfilled: 10, urgency: "urgent" },
        { category: "jacket", quantity: 20, fulfilled: 5, urgency: "normal" },
      ],
    },
    {
      id: "sh2",
      name: "St. Mary's Family Center",
      address: "88 Elm Avenue",
      updatedAt: ago(130),
      needs: [{ category: "jacket", quantity: 30, fulfilled: 30, urgency: "low" }],
    },
    {
      id: "sh3",
      name: "Eastside Warming Hub",
      address: "5 Mill Road",
      updatedAt: ago(15),
      needs: [
        { category: "blanket", quantity: 25, fulfilled: 0, urgency: "urgent" },
        { category: "jacket", quantity: 15, fulfilled: 0, urgency: "normal" },
      ],
    },
  ],
  stock: [
    { id: "st1", pointId: "cp1", category: "blanket", quantity: 35, reserved: 10, version: 1, updatedAt: ago(20) },
    { id: "st2", pointId: "cp1", category: "jacket", quantity: 12, reserved: 0, version: 1, updatedAt: ago(20) },
    { id: "st3", pointId: "cp2", category: "blanket", quantity: 18, reserved: 0, version: 1, updatedAt: ago(55) },
    { id: "st4", pointId: "cp2", category: "jacket", quantity: 40, reserved: 5, version: 1, updatedAt: ago(55) },
    { id: "st5", pointId: "cp3", category: "blanket", quantity: 6, reserved: 0, version: 1, updatedAt: ago(5) },
  ],
  pickups: [
    { id: "pk1", pointId: "cp1", shelterId: "sh1", category: "blanket", quantity: 10, status: "claimed", claimedBy: "Priya", version: 2, createdAt: ago(180) },
    { id: "pk2", pointId: "cp2", shelterId: "sh1", category: "jacket", quantity: 5, status: "claimed", claimedBy: "Marcus", version: 2, createdAt: ago(150) },
    { id: "pk3", pointId: "cp1", shelterId: "sh3", category: "blanket", quantity: 20, status: "open", claimedBy: null, version: 1, createdAt: ago(95) },
    { id: "pk4", pointId: "cp2", shelterId: "sh3", category: "jacket", quantity: 15, status: "open", claimedBy: null, version: 1, createdAt: ago(25) },
    { id: "pk5", pointId: "cp2", shelterId: "sh2", category: "jacket", quantity: 30, status: "completed", claimedBy: "Ana", version: 3, createdAt: ago(600) },
  ],
};
