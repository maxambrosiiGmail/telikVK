var redis = require("../lib/redis");
var secret = require("../lib/secret");
var getTitle = require("../lib/title");

async function reply(chat, text) {
  await fetch("https://api.telegram.org/bot" + process.env.BOT_TOKEN + "/sendMessage", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chat, text: text })
  });
}

module.exports = async function (req, res) {
  if (!process.env.BOT_TOKEN || req.headers["x-telegram-bot-api-secret-token"] !== secret()) {
    return res.status(401).end();
  }
  var msg = req.body && req.body.message;
  if (!msg) return res.status(200).end();
  var chat = msg.chat.id;
  var text = msg.text || msg.caption || "";
  try {
    if (!String(process.env.CHAT_ID || "").split(",").map(function (s) { return s.trim(); }).includes(String(chat))) {
      await reply(chat, "Твой chat id: " + chat + ". Добавь его в CHAT_ID на Vercel и сделай Redeploy.");
    } else if (text === "/clear") {
      await redis(["DEL", "videos"]);
      await reply(chat, "Список очищен.");
    } else {
      var m = text.match(/https?:\/\/(?:m\.)?(?:vk\.com|vk\.ru|vkvideo\.ru)\/\S*?(?:video|clip)(-?\d+)_(\d+)\S*/);
      if (!m) {
        await reply(chat, "Пришли ссылку на видео из VK. /clear очищает список.");
      } else {
        var name = text.replace(/https?:\/\/\S+/g, "").trim().slice(0, 120) || await getTitle(m[1], m[2]);
        var date = new Date().toLocaleDateString("ru-RU", { timeZone: "Europe/Chisinau" });
        var title = "Видео(" + date + ")" + (name ? " - " + name : "");
        var link = "https://vkvideo.ru/video" + m[1] + "_" + m[2];
        await redis(["LPUSH", "videos", JSON.stringify({ title: title, link: link })]);
        await redis(["LTRIM", "videos", "0", "29"]);
        await reply(chat, "Добавил на телик: " + title);
      }
    }
  } catch (e) {
    await reply(chat, "Ошибка: " + e.message);
  }
  res.status(200).end();
};
