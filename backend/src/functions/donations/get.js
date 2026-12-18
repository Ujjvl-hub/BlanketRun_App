
const { ScanCommand } = require("@aws-sdk/lib-dynamodb");
const dynamoDB = require("../../utils/dynamodb");

exports.handler = async () => {
  try {
    const result = await dynamoDB.send(
      new ScanCommand({
        TableName: process.env.DONATIONS_TABLE
      })
    );

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        total: result.Items.length,
        donations: result.Items
      })
    };

  } catch (error) {
    console.error("Get donations error:", error);

    return {
      statusCode: 500,
      body: JSON.stringify({
        success: false,
        message: "Unable to fetch donations."
      })
    };
  }
};
