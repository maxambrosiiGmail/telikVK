// Upstash Redis через REST. Переменные добавляет интеграция Vercel.
// Vercel может добавить к именам переменных свой префикс, поэтому ищем по окончанию
function env(endings) {
  for (var i = 0; i < endings.length; i++) {
    var key = Object.keys(process.env).find(function (k) { return k.endsWith(endings[i]); });
    if (key) return process.env[key];
  }
}

module.exports = async function (command) {
  var url = env(["KV_REST_API_URL", "REDIS_REST_URL"]);
  var token = env(["KV_REST_API_TOKEN", "REDIS_REST_TOKEN"]);
  if (!url || !token) throw new Error("Не подключён Redis");
  var r = await fetch(url, {
    method: "POST",
    headers: { Authorization: "Bearer " + token },
    body: JSON.stringify(command)
  });
  var data = await r.json();
  if (!r.ok || data.error) throw new Error("Redis: " + (data.error || r.status));
  return data.result;
};
