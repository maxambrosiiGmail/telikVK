// Upstash Redis через REST. Переменные добавляет интеграция Vercel.
module.exports = async function (command) {
  var url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  var token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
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
