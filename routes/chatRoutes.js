const express = require("express");
const router = express.Router();
const { postChat, getChatHistory } = require("../controllers/chatController");

router.post("/ask", postChat);
router.get("/history", getChatHistory);

module.exports = router;
