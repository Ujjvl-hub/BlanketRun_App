
const { ScanCommand } = require("@aws-sdk/lib-dynamodb");
const dynamoDB = require("../../utils/dynamodb");
const { success, error } = require("../../utils/response");

exports.handler = async () => {
  try {
    const [stockResult, pointsResult] = await Promise.all([
      dynamoDB.send(new ScanCommand({
        TableName: process.env.STOCK_TABLE,
      })),
      dynamoDB.send(new ScanCommand({
        TableName: process.env.POINTS_TABLE,
      })),
    ]);

    const points = pointsResult.Items || [];
    const stock = (stockResult.Items || []).map((item) => ({
      ...item,
      pointName: points.find((p) => p.id === item.pointId)?.name || "Unknown centre",
    }));

    return success(200, { items: stock });
  } catch (err) {
    console.error("Get stock error:", err);
    return error(500, "Unable to retrieve stock.");
  }
};
