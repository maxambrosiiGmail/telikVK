var redis = require("../lib/redis");

module.exports = async function (req, res) {
  res.setHeader("Cache-Control", "no-store");
  try {
    var items = await redis(["LRANGE", "videos", "0", "29"]);
    res.status(200).json({ videos: items.map(function (s) { return JSON.parse(s); }) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
