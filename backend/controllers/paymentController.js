const { Transaction, User } = require('../models'); 

exports.submitUtr = async (req, res) => {
  try {
    const user = req.user; // from authMiddleware
    if (!user) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    let { amount, utr, notes } = req.body;
    amount = Number(amount);

    // ✅ Validation checks
    if (!amount || amount < 200) {
      return res
        .status(400)
        .json({ success: false, message: "Minimum amount is ₹200" });
    }
    if (!utr || String(utr).trim().length < 3) {
      return res
        .status(400)
        .json({ success: false, message: "UTR number is required" });
    }

    // ✅ Step 1: Check for duplicate UTR (ignore case and whitespace)
    const existing = await Transaction.findOne({
      where: { utr: String(utr).trim() },
    });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "UTR already submitted. Please wait for admin verification.",
      });
    }

    // ✅ Step 2: Create new transaction
    const tx = await Transaction.create({
      userId: user.id,
      amount: Math.round(amount * 100), // store in paise
      status: "manual_pending",
      utr: String(utr).trim(),
      notes: notes || { via: "manual_qr" },
    });

    console.log(`✅ New UTR submitted by ${user.username} → ${utr}`);

    return res.json({
      success: true,
      message: "UTR submitted successfully. Awaiting admin verification.",
      txId: tx.id,
    });
  } catch (err) {
    console.error("submitUtr err:", err);
    return res
      .status(500)
      .json({ success: false, message: "Could not submit UTR" });
  }
};

// Admin verifies payment manually and credits wallet
exports.adminVerifyUtr = async (req, res) => {
  try {
    const admin = req.user;

    if (!admin || !admin.isAdmin) {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }

    const txId = req.params.txId;
    const tx = await Transaction.findByPk(txId);

    if (!tx) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    if (tx.status === 'manual_verified') {
      return res.status(400).json({ success: false, message: 'Already verified' });
    }

    // Mark as verified
    tx.status = 'manual_verified';
    tx.adminVerifiedBy = admin.id;
    await tx.save();

    // Credit user's wallet
    const creditedRupee = tx.amount / 100;
    const user = await User.findByPk(tx.userId);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.balance = (user.balance || 0) + creditedRupee;
    await user.save();

    return res.json({
      success: true,
      message: 'UTR verified and wallet credited',
      coinsAdded: creditedRupee,
    });
  } catch (err) {
    console.error('adminVerifyUtr err:', err);
    return res.status(500).json({
      success: false,
      message: 'Verification failed',
    });
  }
};
