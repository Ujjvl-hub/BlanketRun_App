
const { PutCommand } = require("@aws-sdk/lib-dynamodb");
const { randomUUID } = require("crypto");
const dynamoDB = require("../../utils/dynamodb");

exports.handler = async (event) => {
  try {
    const data = JSON.parse(event.body || "{}");

    const { volunteerName, phone, location, availability } = data;

    if (!volunteerName || !phone || !location || !availability) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          success: false,
          message: "Please provide all volunteer details."
        })
      };
    }

    const volunteer = {
      volunteerId: randomUUID(),
      volunteerName,
      phone,
      location,
      availability,
      status: "AVAILABLE",
      createdAt: new Date().toISOString()
    };

    await dynamoDB.send(
      new PutCommand({
        TableName: process.env.VOLUNTEERS_TABLE,
        Item: volunteer
      })
    );

    return {
      statusCode: 201,
      body: JSON.stringify({
        success: true,
        message: "Volunteer registered successfully!",
        volunteer
      })
    };

  } catch (error) {
    console.error("Volunteer registration error:", error);

    return {
      statusCode: 500,
      body: JSON.stringify({
        success: false,
        message: "Unable to register volunteer."
      })
    };
  }
};
