
const { GetCommand, ScanCommand } = require("@aws-sdk/lib-dynamodb");
const dynamoDB = require("../../utils/dynamodb");
const { success, error } = require("../../utils/response");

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
    const { pickupId } = JSON.parse(event.body || "{}");

    if (!pickupId || typeof pickupId !== "string") {
      return error(400, "Valid pickup ID is required.");
    }

    const [pickupResult, stockItems, shelters, points] = await Promise.all([
      dynamoDB.send(
        new GetCommand({
          TableName: process.env.PICKUPS_TABLE,
          Key: { id: pickupId },
        })
      ),
      scanAll(process.env.STOCK_TABLE),
      scanAll(process.env.SHELTERS_TABLE),
      scanAll(process.env.POINTS_TABLE),
    ]);

    const pickup = pickupResult.Item;

    if (!pickup) {
      return error(404, "Pickup not found.");
    }

    const shelter = shelters.find(
      (item) => item.id === pickup.shelterId
    );

    const point = points.find(
      (item) => item.id === pickup.pointId
    );

    const available = stockItems
      .filter(
        (item) =>
          item.pointId === pickup.pointId &&
          item.category === pickup.category
      )
      .reduce(
        (total, item) =>
          total + Math.max(
            0,
            Number(item.quantity || 0) - Number(item.reserved || 0)
          ),
        0
      );

    const explanation =
      `This pickup connects ${point?.name || "the collection centre"} ` +
      `with ${shelter?.name || "the shelter"}. ` +
      `It provides ${pickup.quantity} ${pickup.category}(s). ` +
      `The centre currently has ${available} available ${pickup.category}(s). ` +
      `Pickup status: ${pickup.status}.`;

    return success(200, { explanation });
  } catch (err) {
    console.error("Explain match error:", err);
    return error(500, "Unable to explain this match.");
  }
};
