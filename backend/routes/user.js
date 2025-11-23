// backend/routes/user.js
const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/authMiddleware");
const { User } = require("../models/user");

// ✅ Get current logged-in user
router.get("/me", verifyToken, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: ["id", "username", "firstName", "lastName", "phone"],
    });

    if (!user)
      return res.status(404).json({ success: false, message: "User not found" });

    res.json({ success: true, user });
  } catch (err) {
    console.error("Error fetching user:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
