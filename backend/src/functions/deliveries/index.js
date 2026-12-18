
const { PutCommand } = require("@aws-sdk/lib-dynamodb");
const { randomUUID } = require("crypto");
const dynamoDB = require("../../utils/dynamodb");
const { success, error } = require("../../utils/response");
const { isValidCategory, isValidQuantity } = require("../../utils/validation");

exports.handler = async (event) => {
  try {
    const data = JSON.parse(event.body || "{}");
    const { pointId, shelterId, category, quantity } = data;

    if (
      !pointId ||
      !shelterId ||
      !isValidCategory(category) ||
      !isValidQuantity(quantity)
    ) {
      return error(400, "Valid pickup details are required.");
    }

    const pickup = {
      id: randomUUID(),
      pointId,
      shelterId,
      category,
      quantity,
      status: "open",
      claimedBy: null,
      version: 1,
      createdAt: new Date().toISOString(),
    };

    await dynamoDB.send(new PutCommand({
      TableName: process.env.PICKUPS_TABLE,
      Item: pickup,
    }));

    return success(201, {
      message: "Pickup created successfully.",
      pickup,
    });
  } catch (err) {
    console.error("Create pickup error:", err);
    return error(500, "Unable to create pickup.");
  }
};
