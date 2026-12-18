
const { PutCommand } = require("@aws-sdk/lib-dynamodb");
const { randomUUID } = require("crypto");
const dynamoDB = require("../../utils/dynamodb");

exports.handler = async (event) => {
  try {
    const data = JSON.parse(event.body || "{}");

    const { shelterName, itemType, quantity, location, urgency } = data;

    if (
      !shelterName ||
      !itemType ||
      !Number.isInteger(quantity) ||
      quantity <= 0 ||
      !location ||
      !["LOW", "MEDIUM", "HIGH"].includes(urgency)
    ) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          success: false,
          message: "Please provide valid shelter request details."
        })
      };
    }

    const request = {
      requestId: randomUUID(),
      shelterName,
      itemType,
      quantity,
      location,
      urgency,
      status: "OPEN",
      createdAt: new Date().toISOString()
    };

    await dynamoDB.send(
      new PutCommand({
        TableName: process.env.REQUESTS_TABLE,
        Item: request
      })
    );

    return {
      statusCode: 201,
      body: JSON.stringify({
        success: true,
        message: "Shelter request saved successfully!",
        request
      })
    };

  } catch (error) {
    console.error("Shelter request error:", error);

    return {
      statusCode: 500,
      body: JSON.stringify({
        success: false,
        message: "Unable to save shelter request."
      })
    };
  }
};
