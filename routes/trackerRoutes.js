const express = require("express");
const router = express.Router();

const {
  addPeriod,
  getHistory,
  getCycleStatus,
  checkIrregularity,
  predictCycle,
} = require("../controllers/trackercontroller"); // correct file name

const { authenticateUser } = require("../middlewares/authorizedUser"); // correct middleware

router.post("/add", authenticateUser, addPeriod);
router.get("/history", authenticateUser, getHistory);
router.get("/status", authenticateUser, getCycleStatus);
router.get("/irregular", authenticateUser, checkIrregularity);
router.get("/predict", authenticateUser, predictCycle);

module.exports = router;
