
const { ScanCommand, UpdateCommand } = require("@aws-sdk/lib-dynamodb");
const dynamoDB = require("../../utils/dynamodb");

exports.handler = async () => {
  try {
    // Get available donations
    const donationsResult = await dynamoDB.send(
      new ScanCommand({
        TableName: process.env.DONATIONS_TABLE,
        FilterExpression: "#status = :status",
        ExpressionAttributeNames: {
          "#status": "status"
        },
        ExpressionAttributeValues: {
          ":status": "AVAILABLE"
        }
      })
    );

    // Get open shelter requests
    const requestsResult = await dynamoDB.send(
      new ScanCommand({
        TableName: process.env.REQUESTS_TABLE,
        FilterExpression: "#status = :status",
        ExpressionAttributeNames: {
          "#status": "status"
        },
        ExpressionAttributeValues: {
          ":status": "OPEN"
        }
      })
    );

    const donations = donationsResult.Items || [];
    const requests = requestsResult.Items || [];
    const matches = [];

    for (const request of requests) {
      for (const donation of donations) {
        const sameItem =
          donation.itemType.toLowerCase() ===
          request.itemType.toLowerCase();

        const sameLocation =
          donation.location.toLowerCase() ===
          request.location.toLowerCase();

        const enoughQuantity =
          donation.quantity >= request.quantity;

        if (sameItem && sameLocation && enoughQuantity) {
          matches.push({
            donationId: donation.donationId,
            requestId: request.requestId,
            itemType: donation.itemType,
            quantity: request.quantity,
            location: donation.location,
            urgency: request.urgency,
            matchStatus: "SUGGESTED"
          });
        }
      }
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        totalMatches: matches.length,
        matches
      })
    };

  } catch (error) {
    console.error("Matching error:", error);

    return {
      statusCode: 500,
      body: JSON.stringify({
        success: false,
        message: "Unable to find donation matches."
      })
    };
  }
};
