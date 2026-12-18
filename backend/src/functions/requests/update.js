
const { GetCommand, UpdateCommand } = require("@aws-sdk/lib-dynamodb");
const dynamoDB = require("../../utils/dynamodb");
const { success, error } = require("../../utils/response");
const { isValidCategory, isValidQuantity, isValidUrgency } = require("../../utils/validation");

exports.handler = async (event) => {
  try {
    const shelterId = event.pathParameters?.shelterId;
    const data = JSON.parse(event.body || "{}");
    const { needs, sourceText } = data;

    if (!shelterId || !Array.isArray(needs)) {
      return error(400, "Valid shelterId and needs are required.");
    }
const categories = needs.map((need) => need.category);

if (new Set(categories).size !== categories.length) {
  return error(400, "Duplicate need categories are not allowed.");
}



    for (const need of needs) {
      if (
        !isValidCategory(need.category) ||
        !isValidQuantity(need.quantity) ||
        !isValidUrgency(need.urgency)
      ) {
        return error(400, "Invalid shelter need details.");
      }
    }

    const existing = await dynamoDB.send(new GetCommand({
      TableName: process.env.SHELTERS_TABLE,
      Key: { id: shelterId },
    }));

    if (!existing.Item) {
      return error(404, "Shelter not found.");
    }

    const updatedNeeds = needs.map((need) => {
      const oldNeed = existing.Item.needs?.find(
        (item) => item.category === need.category
      );

      return {
        ...need,
        fulfilled: oldNeed?.fulfilled || 0,
      };
    });

    await dynamoDB.send(new UpdateCommand({
      TableName: process.env.SHELTERS_TABLE,
      Key: { id: shelterId },
      UpdateExpression: "SET #needs = :needs, updatedAt = :updatedAt, sourceText = :sourceText",
      ExpressionAttributeNames: { "#needs": "needs" },
      ExpressionAttributeValues: {
        ":needs": updatedNeeds,
        ":updatedAt": new Date().toISOString(),
        ":sourceText": sourceText || "",
      },
    }));

    return success(200, {
      message: "Shelter needs updated successfully.",
      needs: updatedNeeds,
    });
  } catch (err) {
    console.error("Update shelter needs error:", err);
    return error(500, "Unable to update shelter needs.");
  }
};
