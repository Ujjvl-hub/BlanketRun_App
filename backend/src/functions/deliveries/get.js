
const { ScanCommand } = require("@aws-sdk/lib-dynamodb");
const dynamoDB = require("../../utils/dynamodb");
const { success, error } = require("../../utils/response");

exports.handler = async () => {
  try {
    const [pickupsResult, pointsResult, sheltersResult] = await Promise.all([
      dynamoDB.send(new ScanCommand({
        TableName: process.env.PICKUPS_TABLE,
      })),
      dynamoDB.send(new ScanCommand({
        TableName: process.env.POINTS_TABLE,
      })),
      dynamoDB.send(new ScanCommand({
        TableName: process.env.SHELTERS_TABLE,
      })),
    ]);

    const points = pointsResult.Items || [];
    const shelters = sheltersResult.Items || [];

    const pickups = (pickupsResult.Items || []).map((pickup) => ({
      ...pickup,
      pointName: points.find((p) => p.id === pickup.pointId)?.name || "Unknown centre",
      shelterName: shelters.find((s) => s.id === pickup.shelterId)?.name || "Unknown shelter",
    }));

    return success(200, { items: pickups });
  } catch (err) {
    console.error("Get pickups error:", err);
    return error(500, "Unable to retrieve pickups.");
  }
};
