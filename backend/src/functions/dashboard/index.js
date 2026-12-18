
const { ScanCommand } = require("@aws-sdk/lib-dynamodb");
const dynamoDB = require("../../utils/dynamodb");

exports.handler = async () => {
  try {
    const [donationsResult, requestsResult, volunteersResult] =
      await Promise.all([
        dynamoDB.send(
          new ScanCommand({
            TableName: process.env.DONATIONS_TABLE
          })
        ),
        dynamoDB.send(
          new ScanCommand({
            TableName: process.env.REQUESTS_TABLE
          })
        ),
        dynamoDB.send(
          new ScanCommand({
            TableName: process.env.VOLUNTEERS_TABLE
          })
        )
      ]);

    const donations = donationsResult.Items || [];
    const requests = requestsResult.Items || [];
    const volunteers = volunteersResult.Items || [];

    const totalDonatedItems = donations.reduce(
      (total, donation) => total + donation.quantity,
      0
    );

    const totalRequestedItems = requests.reduce(
      (total, request) => total + request.quantity,
      0
    );

    const availableDonations = donations.filter(
      donation => donation.status === "AVAILABLE"
    ).length;

    const openRequests = requests.filter(
      request => request.status === "OPEN"
    ).length;

    const availableVolunteers = volunteers.filter(
      volunteer => volunteer.status === "AVAILABLE"
    ).length;

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        dashboard: {
          totalDonations: donations.length,
          totalDonatedItems,
          totalShelterRequests: requests.length,
          totalRequestedItems,
          totalVolunteers: volunteers.length,
          availableVolunteers,
          availableDonations,
          openRequests
        }
      })
    };

  } catch (error) {
    console.error("Dashboard error:", error);

    return {
      statusCode: 500,
      body: JSON.stringify({
        success: false,
        message: "Unable to load dashboard data."
      })
    };
  }
};
