
const { ScanCommand } = require("@aws-sdk/lib-dynamodb");
const dynamoDB = require("../../utils/dynamodb");
const { success, error } = require("../../utils/response");

exports.handler = async () => {
  try {
    const result = await dynamoDB.send(
      new ScanCommand({
        TableName: process.env.SHELTERS_TABLE,
      })
    );

    return success(200, { items: result.Items || [] });
  } catch (err) {
    console.error("Get shelters error:", err);
    return error(500, "Unable to retrieve shelters.");
  }
};
