
const { success } = require("../../utils/response");

exports.handler = async () => {
  return success(200, {
    success: true,
    message: "BlanketRun backend is running!",
    service: "AWS Lambda",
    timestamp: new Date().toISOString(),
  });
};
