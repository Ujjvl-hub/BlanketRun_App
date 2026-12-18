
const { success, error } = require("../../utils/response");

exports.handler = async (event) => {
  try {
    const { text } = JSON.parse(event.body || "{}");

    if (!text || typeof text !== "string") {
      return error(400, "Please provide request text.");
    }

    const lowerText = text.toLowerCase();
    const needs = [];

    for (const category of ["blanket", "jacket"]) {
      const match = lowerText.match(
        new RegExp(`(\\d+)\\s+${category}s?`)
      );

      if (match) {
        needs.push({
          category,
          quantity: Number(match[1]),
          urgency: /urgent|immediate|critical|asap/.test(lowerText)
            ? "urgent"
            : "normal",
        });
      }
    }

    return success(200, {
      needs,
      notes: needs.length
        ? "Request details extracted. Please verify them."
        : "No supported item quantities found.",
      confidence: needs.length ? 0.75 : 0.2,
    });
  } catch (err) {
    console.error("Parse request error:", err);
    return error(500, "Unable to parse request.");
  }
};
