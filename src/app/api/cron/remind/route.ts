// Nhắc việc đến hạn/quá hạn qua Telegram — gọi định kỳ (VD: 8h sáng hằng ngày)
// bằng Task Scheduler / cron / n8n:  GET /api/cron/remind?key=<CRON_SECRET>

import type { NextRequest } from "next/server";
import { sendDueReminders } from "@/lib/telegram-bot";

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret && request.nextUrl.searchParams.get("key") !== secret) {
    return new Response("forbidden", { status: 403 });
  }
  const result = await sendDueReminders();
  return Response.json(result);
}
