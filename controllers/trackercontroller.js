const Period = require("../models/tracker");
const User = require("../models/tracker");

// Add a period entry
exports.addPeriod = async (req, res) => {
  try {
    const { startDate, endDate, notes, flowLevel } = req.body;
    if (!startDate) return res.status(400).json({ success: false, message: "Start date required" });

    const period = new Period({
      userId: req.user._id,
      startDate,
      endDate,
      notes,
      flowLevel
    });

    await period.save();
    return res.status(201).json({ success: true, data: period });
  } catch (err) {
    console.error("addPeriod error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get full history
exports.getHistory = async (req, res) => {
  try {
    const history = await Period.find({ userId: req.user._id }).sort({ startDate: -1 });
    return res.status(200).json({ success: true, data: history });
  } catch (err) {
    console.error("getHistory error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

// Status between last two cycles
exports.getCycleStatus = async (req, res) => {
  try {
    const periods = await Period.find({ userId: req.user._id }).sort({ startDate: -1 }).limit(10);
    if (!periods || periods.length < 2) {
      return res.status(200).json({ success: true, status: "not enough data" });
    }

    const last = periods[0];
    const previous = periods[1];

    const actualGap = Math.round((new Date(last.startDate) - new Date(previous.startDate)) / (1000*60*60*24));
    const expected = (req.user && req.user.cycleLength) ? req.user.cycleLength : 28;
    const difference = actualGap - expected;

    let status = "normal";
    if (difference > 3) status = "late";
    if (difference < -3) status = "early";

    return res.status(200).json({
      success: true,
      status,
      expected,
      actualGap,
      difference
    });
  } catch (err) {
    console.error("getCycleStatus error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

// Check irregular cycles
exports.checkIrregularity = async (req, res) => {
  try {
    const periods = await Period.find({ userId: req.user._id }).sort({ startDate: -1 }).limit(12);
    if (!periods || periods.length < 4) {
      return res.status(200).json({ success: true, irregular: false, message: "Not enough history" });
    }

    const expected = (req.user && req.user.cycleLength) ? req.user.cycleLength : 28;
    let irregularCount = 0;
    for (let i = 0; i < periods.length - 1; i++) {
      const diff = Math.round((new Date(periods[i].startDate) - new Date(periods[i+1].startDate)) / (1000*60*60*24));
      if (Math.abs(diff - expected) > 3) irregularCount++;
    }

    if (irregularCount >= 3) {
      return res.status(200).json({
        success: true,
        irregular: true,
        message: "Frequent irregular cycles detected",
        riskFactors: [
          "Hormonal imbalance",
          "Stress / lifestyle change",
          "PCOS",
          "Thyroid disorder",
          "Very low / high body weight",
          "Intense exercise or dieting"
        ],
        advice: "Consider consulting with a doctor for tests and guidance."
      });
    } else {
      return res.status(200).json({ success: true, irregular: false, message: "Cycle is mostly stable" });
    }
  } catch (err) {
    console.error("checkIrregularity error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

// Predict next period & fertile window
exports.predictCycle = async (req, res) => {
  try {
    const periods = await Period.find({ userId: req.user._id }).sort({ startDate: -1 }).limit(8);

    if (!periods || periods.length < 2) {
      return res.status(200).json({ success: false, message: "Not enough data to predict" });
    }

    const gaps = [];
    for (let i = 0; i < periods.length - 1; i++) {
      const gap = Math.round((new Date(periods[i].startDate) - new Date(periods[i+1].startDate)) / (1000*60*60*24));
      if (gap > 15 && gap < 60) gaps.push(gap);
    }

    if (gaps.length === 0) return res.status(200).json({ success: false, message: "Not enough valid cycle gaps" });

    const avgCycle = Math.round(gaps.reduce((a,b) => a+b, 0) / gaps.length);
    const lastStart = new Date(periods[0].startDate);
    const nextStart = new Date(lastStart);
    nextStart.setDate(nextStart.getDate() + avgCycle);

    const ovulation = new Date(nextStart);
    ovulation.setDate(ovulation.getDate() - 14);

    const fertileStart = new Date(ovulation);
    fertileStart.setDate(fertileStart.getDate() - 5);
    const fertileEnd = new Date(ovulation);
    fertileEnd.setDate(fertileEnd.getDate() + 1);

    return res.status(200).json({
      success: true,
      data: {
        avgCycle,
        lastStart: lastStart.toISOString(),
        nextStart: nextStart.toISOString(),
        ovulation: ovulation.toISOString(),
        fertileWindow: {
          start: fertileStart.toISOString(),
          end: fertileEnd.toISOString()
        },
        usedGaps: gaps
      }
    });

  } catch (err) {
    console.error("predictCycle error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};
