
const { PutCommand } = require("@aws-sdk/lib-dynamodb");
const { randomUUID } = require("crypto");
const dynamoDB = require("../../utils/dynamodb");
const { success, error } = require("../../utils/response");
const { isValidCategory, isValidQuantity } = require("../../utils/validation");

exports.handler = async (event) => {
  try {
    const data = JSON.parse(event.body || "{}");
    const { pointId, category, quantity } = data;

    if (!pointId || !isValidCategory(category) || !isValidQuantity(quantity)) {
      return error(400, "Valid pointId, category and quantity are required.");
    }

    const stock = {
      id: randomUUID(),
      pointId,
      category,
      quantity,
      reserved: 0,
      version: 1,
      updatedAt: new Date().toISOString(),
    };

    await dynamoDB.send(new PutCommand({
      TableName: process.env.STOCK_TABLE,
      Item: stock,
    }));

    return success(201, { message: "Stock created successfully.", stock });
  } catch (err) {
    console.error("Create stock error:", err);
    return error(500, "Unable to create stock.");
  }
};
