const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../models/user');

// Temporary OTP store (for demo)
const otpUserStore = {};

// ========================== REGISTER INITIATE ==========================
exports.registerInitiate = (req, res) => {
  try {
    const { firstName, lastName, email, phone, password } = req.body;

    if (!firstName || !lastName || !email || !phone || !password) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    console.log(`OTP for ${email} is: ${otp}`);

    otpUserStore[otp] = { firstName, lastName, email, phone, password };

    res.json({
      success: true,
      message: 'OTP sent successfully!',
      otpSentTo: email,
    });
  } catch (err) {
    console.error('Register Initiate Error:', err);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// ========================== VERIFY OTP ==========================
exports.verifyOtp = async (req, res) => {
  const { otp } = req.body;

  if (!otp || !otpUserStore[otp]) {
    return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
  }

  try {
    const userData = otpUserStore[otp];
    const hashedPassword = await bcrypt.hash(userData.password, 10);

    const userExists = await User.findOne({ where: { username: userData.email } });
    if (userExists) {
      delete otpUserStore[otp];
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    await User.create({
      username: userData.email,
      password: hashedPassword,
      firstName: userData.firstName,
      lastName: userData.lastName,
      phone: userData.phone,
      balance: 0,
    });

    delete otpUserStore[otp];
    res.json({ success: true, message: 'Registration successful! You can now login.' });
  } catch (error) {
    console.error('OTP verification error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ========================== RESEND OTP ==========================
exports.resendOtp = (req, res) => {
  try {
    const otpList = Object.keys(otpUserStore);
    if (otpList.length === 0) {
      return res.status(400).json({ success: false, message: 'No pending registration found to resend OTP.' });
    }

    const lastOtp = otpList[otpList.length - 1];
    const userData = otpUserStore[lastOtp];
    delete otpUserStore[lastOtp];

    const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
    otpUserStore[newOtp] = userData;

    console.log(`Resent OTP: ${newOtp} for ${userData.email}`);

    res.json({ success: true, message: 'OTP resent successfully!' });
  } catch (err) {
    console.error('Resend OTP Error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ========================== LOGIN ==========================
exports.login = async (req, res) => {
  const { username, password } = req.body;
  const JWT_SECRET = process.env.JWT_SECRET || 'your_strong_secret_key';

  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Username and password are required' });
  }

  try {
    const user = await User.findOne({ where: { username } });
    if (!user) return res.status(400).json({ success: false, message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ success: false, message: 'Invalid credentials' });

    const payload = { id: user.id, username: user.username };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone,
          balance: user.balance,
        },
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
