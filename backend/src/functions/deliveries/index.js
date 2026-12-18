//It assigns a donation, request and volunteer together in one DynamoDB transaction. If one is no longer available, the entire transaction fails, helping prevent duplicate assignments.
const {
  TransactWriteCommand
} = require("@aws-sdk/lib-dynamodb");

const { randomUUID } = require("crypto");
const dynamoDB = require("../../utils/dynamodb");

exports.handler = async (event) => {
  try {
    const data = JSON.parse(event.body || "{}");

    const { donationId, requestId, volunteerId } = data;

    if (!donationId || !requestId || !volunteerId) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          success: false,
          message: "Donation, request and volunteer IDs are required."
        })
      };
    }

    const deliveryId = randomUUID();

    const delivery = {
      deliveryId,
      donationId,
      requestId,
      volunteerId,
      status: "ASSIGNED",
      createdAt: new Date().toISOString()
    };

    await dynamoDB.send(
      new TransactWriteCommand({
        TransactItems: [
          {
            Update: {
              TableName: process.env.DONATIONS_TABLE,
              Key: { donationId },
              UpdateExpression:
                "SET quantity = quantity - :qty",
              ConditionExpression:
                "#status = :available AND quantity >= :qty",
              ExpressionAttributeNames: {
                "#status": "status"
              },
              ExpressionAttributeValues: {
                ":available": "AVAILABLE",
                ":qty": 1
              }
            }
          },
          {
            Update: {
              TableName: process.env.REQUESTS_TABLE,
              Key: { requestId },
              UpdateExpression: "SET #status = :matched",
              ConditionExpression: "#status = :open",
              ExpressionAttributeNames: {
                "#status": "status"
              },
              ExpressionAttributeValues: {
                ":matched": "MATCHED",
                ":open": "OPEN"
              }
            }
          },
          {
            Update: {
              TableName: process.env.VOLUNTEERS_TABLE,
              Key: { volunteerId },
              UpdateExpression: "SET #status = :assigned",
              ConditionExpression: "#status = :available",
              ExpressionAttributeNames: {
                "#status": "status"
              },
              ExpressionAttributeValues: {
                ":assigned": "ASSIGNED",
                ":available": "AVAILABLE"
              }
            }
          },
          {
            Put: {
              TableName: process.env.DELIVERIES_TABLE,
              Item: delivery
            }
          }
        ]
      })
    );

    return {
      statusCode: 201,
      body: JSON.stringify({
        success: true,
        message: "Delivery assigned successfully!",
        delivery
      })
    };

  } catch (error) {
    console.error("Delivery assignment error:", error);

    return {
      statusCode: 409,
      body: JSON.stringify({
        success: false,
        message: "Assignment failed. Check whether the donation, request and volunteer are available."
      })
    };
  }
};
