// Открыть один раз после деплоя: привязывает бота к этому сайту.
var secret = require("../lib/secret");

module.exports = async function (req, res) {
  if (!process.env.BOT_TOKEN) return res.status(500).send("Не задан BOT_TOKEN");
  var r = await fetch("https://api.telegram.org/bot" + process.env.BOT_TOKEN + "/setWebhook", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: "https://" + req.headers.host + "/api/bot", secret_token: secret() })
  });
  var data = await r.json();
  res.status(data.ok ? 200 : 500).send(data.ok ? "Бот подключён" : data.description);
};
