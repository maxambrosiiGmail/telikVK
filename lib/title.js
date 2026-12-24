// Название ролика со страницы VK. Если не получилось, вернёт пустую строку.
module.exports = async function (owner, id) {
  var urls = [
    "https://vk.com/video" + owner + "_" + id,
    "https://vkvideo.ru/video_ext.php?oid=" + owner + "&id=" + id
  ];
  for (var i = 0; i < urls.length; i++) {
    try {
      var r = await fetch(urls[i], {
        headers: { "User-Agent": "TelegramBot (like TwitterBot)", "Accept-Language": "ru" },
        signal: AbortSignal.timeout(4000)
      });
      if (!r.ok) continue;
      var buf = await r.arrayBuffer();
      var type = r.headers.get("content-type") || "";
      var html = new TextDecoder(/1251/.test(type) ? "windows-1251" : "utf-8").decode(buf);
      var m = html.match(/property="og:title"\s+content="([^"]+)"/) || html.match(/"md_title":("(?:[^"\\]|\\.)*")/);
      if (!m) continue;
      var t = m[1].charAt(0) === '"' ? JSON.parse(m[1]) : m[1];
      t = t.replace(/&#(\d+);/g, function (_, n) { return String.fromCodePoint(+n); })
        .replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")
        .replace(/\s*\|\s*VK\s*(Видео)?\s*$/i, "").replace(/\s+-\s+Видео от .*$/i, "")
        .trim().slice(0, 120);
      if (t && !/^(VK|ВКонтакте|VK Видео|Error|Ошибка)/i.test(t)) return t;
    } catch (e) {}
  }
  return "";
};
