const rateLimit = require("express-rate-limit");

module.exports = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 3, // 3 requests per minute per user
  message: {
    error: "Please wait a moment before sending another message."
  }
});
