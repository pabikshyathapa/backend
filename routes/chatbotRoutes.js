const express = require("express");
const router = express.Router();
const { processChat,getChatHistory, clearChatHistory } = require("../controllers/chatbotcontroller");
const {authenticateUser}=require("../middlewares/authorizedUser")
const rateLimiter = require("../middlewares/rarelimit");



router.post("/chat",authenticateUser, processChat);
router.get("/history", authenticateUser, getChatHistory);
router.delete("/history", authenticateUser, clearChatHistory);
router.post("/chat", authenticateUser, rateLimiter, processChat);

module.exports = router;
