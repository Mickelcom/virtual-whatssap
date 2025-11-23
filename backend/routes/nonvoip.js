const express = require('express');
const router = express.Router();
const nonvoip = require('../controllers/nonvoipController');
const verifyToken = require('../middleware/authMiddleware');

router.post('/buy',verifyToken, nonvoip.buyNumber);

module.exports = router;
