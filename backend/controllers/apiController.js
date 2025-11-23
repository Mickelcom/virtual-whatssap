const axios = require('axios');
exports.buyNumber = async (req, res) => {
  try {
    const { service } = req.body;
    const { NONVOIP_USER, NONVOIP_KEY, NONVOIP_BASEURL } = process.env;
    const { data } = await axios.post(NONVOIP_BASEURL, {
      cmd: 'request',
      user: NONVOIP_USER,
      api_key: NONVOIP_KEY,
      service,
      mdn
    });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: "NonVoip API Error", details: error.message });
  }
};
