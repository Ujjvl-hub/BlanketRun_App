
const {
  GetCommand,
  ScanCommand,
  TransactWriteCommand,
} = require("@aws-sdk/lib-dynamodb");

const dynamoDB = require("../../utils/dynamodb");
const { success, error } = require("../../utils/response");

exports.handler = async (event) => {
  try {
    const { pickupId, volunteerName, version } = JSON.parse(event.body || "{}");

    if (!pickupId || !volunteerName || !Number.isInteger(version)) {
      return error(400, "Valid pickup details are required.");
    }

    const pickupResult = await dynamoDB.send(new GetCommand({
      TableName: process.env.PICKUPS_TABLE,
      Key: { id: pickupId },
    }));

    const pickup = pickupResult.Item;

    if (!pickup) return error(404, "Pickup not found.");

    if (pickup.status !== "open" || pickup.version !== version) {
      return error(409, "Pickup is already claimed or has changed.");
    }

    const stockResult = await dynamoDB.send(new ScanCommand({
      TableName: process.env.STOCK_TABLE,
      FilterExpression: "pointId = :pointId AND #category = :category",
      ExpressionAttributeNames: { "#category": "category" },
      ExpressionAttributeValues: {
        ":pointId": pickup.pointId,
        ":category": pickup.category,
      },
    }));

    const stock = (stockResult.Items || []).find(
      (item) => item.quantity - item.reserved >= pickup.quantity
    );

    if (!stock) {
      return error(400, "Not enough available stock for this pickup.");
    }

    await dynamoDB.send(new TransactWriteCommand({
      TransactItems: [
        {
          Update: {
            TableName: process.env.PICKUPS_TABLE,
            Key: { id: pickupId },
            UpdateExpression:
              "SET #status = :claimed, claimedBy = :volunteer, #version = #version + :one",
            ConditionExpression: "#status = :open AND #version = :expected",
            ExpressionAttributeNames: {
              "#status": "status",
              "#version": "version",
            },
            ExpressionAttributeValues: {
              ":claimed": "claimed",
              ":open": "open",
              ":volunteer": volunteerName,
              ":expected": version,
              ":one": 1,
            },
          },
        },
        {
  Update: {
    TableName: process.env.STOCK_TABLE,
    Key: { id: stock.id },
    UpdateExpression: "SET reserved = reserved + :quantity",
    ConditionExpression:
      "attribute_exists(reserved) AND reserved <= :maxReserved",
    ExpressionAttributeValues: {
      ":quantity": pickup.quantity,
      ":maxReserved": stock.quantity - pickup.quantity,
    },
  },
},
      ],
    }));

    return success(200, {
      message: "Pickup claimed and stock reserved successfully.",
      pickupId,
      claimedBy: volunteerName,
      version: version + 1,
    });
  } catch (err) {
    if (err.name === "TransactionCanceledException") {
      return error(409, "Pickup or stock changed. Refresh and try again.");
    }

    console.error("Claim pickup error:", err);
    return error(500, "Unable to claim pickup.");
  }
};
