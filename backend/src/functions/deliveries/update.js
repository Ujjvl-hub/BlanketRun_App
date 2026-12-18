
const { UpdateCommand } = require("@aws-sdk/lib-dynamodb");
const dynamoDB = require("../../utils/dynamodb");

exports.handler = async (event) => {
  try {
    const deliveryId = event.pathParameters?.deliveryId;
    const data = JSON.parse(event.body || "{}");
    const { status } = data;

    const allowedStatuses = [
      "PICKED_UP",
      "DELIVERED"
    ];

    if (!deliveryId || !allowedStatuses.includes(status)) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          success: false,
          message: "Provide a valid delivery ID and status."
        })
      };
    }

    const result = await dynamoDB.send(
      new UpdateCommand({
        TableName: process.env.DELIVERIES_TABLE,
        Key: { deliveryId },
        UpdateExpression: "SET #status = :status, updatedAt = :updatedAt",
        ConditionExpression: "attribute_exists(deliveryId)",
        ExpressionAttributeNames: {
          "#status": "status"
        },
        ExpressionAttributeValues: {
          ":status": status,
          ":updatedAt": new Date().toISOString()
        },
        ReturnValues: "ALL_NEW"
      })
    );

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        message: "Delivery status updated successfully!",
        delivery: result.Attributes
      })
    };

  } catch (error) {
    console.error("Delivery tracking error:", error);

    return {
      statusCode: 404,
      body: JSON.stringify({
        success: false,
        message: "Delivery not found or update failed."
      })
    };
  }
};
