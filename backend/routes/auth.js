const express = require('express');
const router = express.Router();
const auth = require('../controllers/authController');

router.post('/register/initiate', auth.registerInitiate);
router.post('/register/verify-otp', auth.verifyOtp);
router.post('/register/resend-otp', auth.resendOtp);
router.post('/login', auth.login);

module.exports = router;
