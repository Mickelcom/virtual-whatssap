const express = require('express');
const { buyNumber } = require('../controllers/apiController');
const router = express.Router();

router.post('/buy', buyNumber);
module.exports = router;
