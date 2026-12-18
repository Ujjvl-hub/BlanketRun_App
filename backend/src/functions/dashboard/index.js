
const { ScanCommand } = require("@aws-sdk/lib-dynamodb");
const dynamoDB = require("../../utils/dynamodb");
const { success, error } = require("../../utils/response");

async function scanAll(tableName) {
  let items = [];
  let lastKey;

  do {
    const result = await dynamoDB.send(
      new ScanCommand({
        TableName: tableName,
        ExclusiveStartKey: lastKey,
      })
    );

    items = items.concat(result.Items || []);
    lastKey = result.LastEvaluatedKey;
  } while (lastKey);

  return items;
}

exports.handler = async () => {
  try {
    const [stock, shelters, pickups] = await Promise.all([
      scanAll(process.env.STOCK_TABLE),
      scanAll(process.env.SHELTERS_TABLE),
      scanAll(process.env.PICKUPS_TABLE),
    ]);

    const totalStock = stock.reduce(
      (sum, item) => sum + Number(item.quantity || 0),
      0
    );

    const availableStock = stock.reduce(
      (sum, item) =>
        sum + Math.max(
          0,
          Number(item.quantity || 0) - Number(item.reserved || 0)
        ),
      0
    );

    const openPickups = pickups.filter(
      (p) => p.status === "open"
    ).length;

    const claimedPickups = pickups.filter(
      (p) => p.status === "claimed"
    ).length;

    const completedPickups = pickups.filter(
      (p) => p.status === "completed"
    ).length;

    const urgentNeeds = shelters.reduce(
      (sum, shelter) =>
        sum + (shelter.needs || []).filter(
          (need) =>
            need.urgency === "urgent" &&
            Number(need.quantity || 0) >
              Number(need.fulfilled || 0)
        ).length,
      0
    );

    const highlights = [];

    if (urgentNeeds > 0) {
      highlights.push({
        severity: "high",
        title: "Urgent shelter needs",
        detail: `${urgentNeeds} urgent needs still require attention.`,
      });
    }

    if (openPickups > 0) {
      highlights.push({
        severity: "medium",
        title: "Open pickups",
        detail: `${openPickups} pickups are waiting for volunteers.`,
      });
    }

    if (highlights.length === 0) {
      highlights.push({
        severity: "low",
        title: "Operations update",
        detail: "No outstanding urgent needs or open pickups.",
      });
    }

    return success(200, {
      generatedAt: new Date().toISOString(),
      summary: {
        totalStock,
        availableStock,
        totalShelters: shelters.length,
        totalPickups: pickups.length,
        openPickups,
        claimedPickups,
        completedPickups,
        urgentNeeds,
      },
      highlights,
    });
  } catch (err) {
    console.error("Dashboard insights error:", err);
    return error(500, "Unable to generate dashboard insights.");
  }
};
