// Vercel function: поиск роликов VK Видео через Serper. Ключ в переменной SERPER_API_KEY.
module.exports = async function (req, res) {
  var q = String((req.query && req.query.q) || "").trim().slice(0, 100);
  if (!q) return res.status(400).json({ error: "Пустой запрос" });
  if (!process.env.SERPER_API_KEY) return res.status(500).json({ error: "Не задан SERPER_API_KEY" });
  try {
    var r = await fetch("https://google.serper.dev/videos", {
      method: "POST",
      headers: { "X-API-KEY": process.env.SERPER_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ q: q + " site:vkvideo.ru OR site:vk.com", hl: "ru" })
    });
    if (!r.ok) return res.status(502).json({ error: "Serper: " + r.status });
    var data = await r.json();
    var videos = (data.videos || []).filter(function (v) {
      return /^https:\/\/(m\.)?(vk\.com|vk\.ru|vkvideo\.ru)\/.*(video|clip)-?\d+_\d+/.test(v.link || "");
    }).map(function (v) {
      return { title: v.title, link: v.link, image: v.imageUrl, duration: v.duration };
    });
    res.setHeader("Cache-Control", "s-maxage=3600");
    res.status(200).json({ videos: videos });
  } catch (e) {
    res.status(502).json({ error: "Поиск не ответил" });
  }
};
