// Webhook Telegram cho production (có public URL + HTTPS).
// Đăng ký: https://api.telegram.org/bot<TOKEN>/setWebhook?url=<APP_URL>/api/telegram&secret_token=<TELEGRAM_WEBHOOK_SECRET>

import type { NextRequest } from "next/server";
import { handleTelegramUpdate } from "@/lib/telegram-bot";

export async function POST(request: NextRequest) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (secret) {
    const header = request.headers.get("x-telegram-bot-api-secret-token");
    if (header !== secret) return new Response("forbidden", { status: 403 });
  }

  try {
    const update = await request.json();
    await handleTelegramUpdate(update);
  } catch (e) {
    console.error("Telegram webhook error:", e);
  }
  // Luôn 200 để Telegram không retry dồn dập
  return Response.json({ ok: true });
}
