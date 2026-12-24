// Секрет вебхука выводится из токена бота, отдельная переменная не нужна.
module.exports = function () {
  return require("crypto").createHash("sha256").update(String(process.env.BOT_TOKEN)).digest("hex");
};
