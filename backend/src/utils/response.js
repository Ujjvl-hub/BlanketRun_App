
const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type,Authorization",
  "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,OPTIONS",
};

exports.success = (statusCode, data) => ({
  statusCode,
  headers,
  body: JSON.stringify(data),
});

exports.error = (statusCode, message) => ({
  statusCode,
  headers,
  body: JSON.stringify({ message }),
});
