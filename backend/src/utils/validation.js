
const CATEGORIES = ["blanket", "jacket"];
const URGENCY_LEVELS = ["low", "normal", "urgent"];
const PICKUP_STATUSES = ["open", "claimed", "completed"];

exports.CATEGORIES = CATEGORIES;
exports.URGENCY_LEVELS = URGENCY_LEVELS;
exports.PICKUP_STATUSES = PICKUP_STATUSES;

exports.isValidQuantity = (quantity) =>
  Number.isInteger(quantity) && quantity > 0;

exports.isValidCategory = (category) =>
  CATEGORIES.includes(category);

exports.isValidUrgency = (urgency) =>
  URGENCY_LEVELS.includes(urgency);
