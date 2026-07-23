// Telegram bot long-polling — dùng cho dev/máy nội bộ không có public URL.
// Chạy: npm run bot   (cần TELEGRAM_BOT_TOKEN trong .env)
// Production có domain: dùng webhook /api/telegram thay vì script này.

try {
  process.loadEnvFile();
} catch {}

import { handleTelegramUpdate } from "../src/lib/telegram-bot";

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
if (!TOKEN) {
  console.error("Thiếu TELEGRAM_BOT_TOKEN trong .env — tạo bot qua @BotFather rồi điền token.");
  process.exit(1);
}

const API = `https://api.telegram.org/bot${TOKEN}`;

async function main() {
  const me = await fetch(`${API}/getMe`).then((r) => r.json());
  if (!me.ok) {
    console.error("Token không hợp lệ:", me.description);
    process.exit(1);
  }
  console.log(`🤖 Bot @${me.result.username} đang chạy (long-polling). Ctrl+C để dừng.`);

  // Xóa webhook nếu có (webhook và polling loại trừ nhau)
  await fetch(`${API}/deleteWebhook`);

  let offset = 0;
  for (;;) {
    try {
      const res = await fetch(`${API}/getUpdates?timeout=50&offset=${offset}`, {
        signal: AbortSignal.timeout(60_000),
      }).then((r) => r.json());

      if (res.ok) {
        for (const update of res.result) {
          offset = update.update_id + 1;
          try {
            await handleTelegramUpdate(update);
          } catch (e) {
            console.error("Lỗi xử lý update:", e);
          }
        }
      }
    } catch (e) {
      const name = (e as Error).name;
      if (name !== "TimeoutError" && name !== "AbortError") {
        console.error("Lỗi polling:", e);
        await new Promise((r) => setTimeout(r, 3000));
      }
    }
  }
}

main();
