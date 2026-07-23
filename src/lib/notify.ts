// Gửi thông báo cho user qua Telegram + Web Push.
// Không cấu hình token/keys → tự bỏ qua, không lỗi.

import webpush from "web-push";
import { prisma } from "./db";

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;

let vapidReady = false;
function ensureVapid() {
  if (vapidReady) return true;
  const pub = process.env.VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) return false;
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT ?? "mailto:admin@example.com",
    pub,
    priv
  );
  vapidReady = true;
  return true;
}

export async function sendTelegram(chatId: string, text: string) {
  if (!BOT_TOKEN) return;
  try {
    await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML" }),
    });
  } catch (e) {
    console.error("Telegram send failed:", e);
  }
}

async function sendWebPush(userId: string, payload: { title: string; body: string; url?: string }) {
  if (!ensureVapid()) return;
  const subs = await prisma.pushSubscription.findMany({ where: { userId } });
  await Promise.allSettled(
    subs.map(async (sub) => {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          JSON.stringify(payload)
        );
      } catch (e: unknown) {
        // Subscription hết hạn → dọn
        const status = (e as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) {
          await prisma.pushSubscription.delete({ where: { id: sub.id } }).catch(() => {});
        }
      }
    })
  );
}

/** Gửi cả Telegram lẫn Web Push (kênh nào có thì gửi kênh đó). */
export async function notifyUser(
  userId: string,
  message: { title: string; body: string; url?: string }
) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return;

  const jobs: Promise<void>[] = [sendWebPush(userId, message)];
  if (user.telegramChatId) {
    jobs.push(
      sendTelegram(
        user.telegramChatId,
        `<b>${message.title}</b>\n${message.body}${message.url ? `\n${message.url}` : ""}`
      )
    );
  }
  await Promise.allSettled(jobs);
}
