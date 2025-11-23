const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/authMiddleware");
const { PurchasedNumber } = require("../models");

// GET /api/history/numbers
router.get("/numbers", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const history = await PurchasedNumber.findAll({
      where: { userId },
      order: [["purchasedAt", "DESC"]],
    });
    res.json({ success: true, history });
  } catch (err) {
    console.error("Error fetching number history:", err);
    res.status(500).json({ success: false, message: "Failed to fetch history" });
  }
});

module.exports = router;
