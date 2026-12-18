
const { ScanCommand } = require("@aws-sdk/lib-dynamodb");
const dynamoDB = require("../../utils/dynamodb");
const { success, error } = require("../../utils/response");

// Read every page of DynamoDB scan results.
async function scanAll(tableName) {
  let items = [];
  let lastKey;

  do {
    const result = await dynamoDB.send(
      new ScanCommand({
        TableName: tableName,
        ExclusiveStartKey: lastKey,
      })
    );

    items = items.concat(result.Items || []);
    lastKey = result.LastEvaluatedKey;
  } while (lastKey);

  return items;
}

exports.handler = async (event) => {
  try {
    const { shelterId } = JSON.parse(event.body || "{}");

    if (!shelterId || typeof shelterId !== "string") {
      return error(400, "Valid shelter ID is required.");
    }

    const [shelters, stock, points] = await Promise.all([
      scanAll(process.env.SHELTERS_TABLE),
      scanAll(process.env.STOCK_TABLE),
      scanAll(process.env.POINTS_TABLE),
    ]);

    const shelter = shelters.find((item) => item.id === shelterId);

    if (!shelter) {
      return error(404, "Shelter not found.");
    }

    const pointMap = new Map(
      points.map((point) => [point.id, point.name])
    );

    // Combine stock records belonging to the same centre and category.
    const stockMap = new Map();

    for (const item of stock) {
      const available = Math.max(
        0,
        Number(item.quantity || 0) - Number(item.reserved || 0)
      );

      if (available <= 0) continue;

      const key = `${item.pointId}:${item.category}`;

      const existing = stockMap.get(key);

      if (existing) {
        existing.availableQuantity += available;
      } else {
        stockMap.set(key, {
          pointId: item.pointId,
          category: item.category,
          availableQuantity: available,
        });
      }
    }

    const matches = [];

    for (const need of shelter.needs || []) {
      const unmetNeed = Math.max(
        0,
        Number(need.quantity || 0) - Number(need.fulfilled || 0)
      );

      if (unmetNeed <= 0) continue;

      for (const item of stockMap.values()) {
        if (item.category !== need.category) continue;

        const quantity = Math.min(
          item.availableQuantity,
          unmetNeed
        );

        matches.push({
          pointId: item.pointId,
          pointName: pointMap.get(item.pointId) || "Unknown centre",
          category: need.category,
          quantity,
          availableQuantity: item.availableQuantity,
          unmetNeed,
          urgency: need.urgency,
          score: Math.min(
            100,
            Math.round((quantity / unmetNeed) * 100)
          ),
          reason: `${item.availableQuantity} ${need.category}(s) available; shelter needs ${unmetNeed}.`,
        });
      }
    }

    matches.sort(
      (a, b) => b.score - a.score || b.quantity - a.quantity
    );

    return success(200, { matches });
  } catch (err) {
    console.error("Matching error:", err);
    return error(500, "Unable to find matching centres.");
  }
};
