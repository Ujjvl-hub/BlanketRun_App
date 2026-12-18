
exports.handler = async (event) => {
  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*"
    },
    body: JSON.stringify({
      success: true,
      message: "BlanketRun backend is running!",
      service: "AWS Lambda",
      timestamp: new Date().toISOString()
    })
  };
};
