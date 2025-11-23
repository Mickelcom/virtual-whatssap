const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/authMiddleware");
const paymentController = require("../controllers/paymentController");
const { Transaction } = require("../models"); // for history route

// 🧾 User submits payment UTR (goes to manual_pending)
router.post("/submit-utr", verifyToken, paymentController.submitUtr);

// ✅ Admin verifies payment (manual verification + wallet credit)
router.post("/admin/verify-utr/:txId", verifyToken, paymentController.adminVerifyUtr);

// 📜 Fetch all transactions for the logged-in user
router.get("/history", verifyToken, async (req, res) => {
  try {
    const txns = await Transaction.findAll({
      where: { userId: req.user.id },
      order: [["createdAt", "DESC"]],
      attributes: ["id", "amount", "status", "utr", "createdAt"],
    });

    res.json({ success: true, transactions: txns });
  } catch (error) {
    console.error("Error fetching transaction history:", error);
    res
      .status(500)
      .json({ success: false, message: "Error fetching transaction history" });
  }
});

module.exports = router;
