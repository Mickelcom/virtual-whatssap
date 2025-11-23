const axios = require('axios');
const { PurchasedNumber } = require('../models');

exports.buyNumber = async (req, res) => {
  try {
    const { service } = req.body;
    const { NONVOIP_USER, NONVOIP_KEY, NONVOIP_BASEURL } = process.env;
    // Form data format, not nested JSON!
    const params = new URLSearchParams();
    params.append('cmd', 'request');
    params.append('user', NONVOIP_USER);
    params.append('api_key', NONVOIP_KEY);
    params.append('service', service || "whatsapp");

    const apiRes = await axios.post(NONVOIP_BASEURL, params, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" }
    });

    console.log('NonVoip Response:', apiRes.data);  // Debug response
    res.json(apiRes.data);
  } catch (error) {
    console.error('NonVoip API Error:', error.response?.data || error.message);
    res.status(500).json({ error: "NonVoip API Error", details: error.message });
  }
};
