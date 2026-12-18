
const { PutCommand } = require("@aws-sdk/lib-dynamodb");
const { randomUUID } = require("crypto");
const dynamoDB = require("../../utils/dynamodb");

exports.handler = async (event) => {
  try {
    const data = JSON.parse(event.body || "{}");

    const { donorName, itemType, quantity, location } = data;

    if (
      !donorName ||
      !itemType ||
      !Number.isInteger(quantity) ||
      quantity <= 0 ||
      !location
    ) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          success: false,
          message: "Please provide valid donation details."
        })
      };
    }

    const donation = {
      donationId: randomUUID(),
      donorName,
      itemType,
      quantity,
      location,
      status: "AVAILABLE",
      createdAt: new Date().toISOString()
    };

    await dynamoDB.send(
      new PutCommand({
        TableName: process.env.DONATIONS_TABLE,
        Item: donation
      })
    );

    return {
      statusCode: 201,
      body: JSON.stringify({
        success: true,
        message: "Donation saved successfully!",
        donation
      })
    };

  } catch (error) {
    console.error("Donation error:", error);

    return {
      statusCode: 500,
      body: JSON.stringify({
        success: false,
        message: "Unable to save donation."
      })
    };
  }
};
