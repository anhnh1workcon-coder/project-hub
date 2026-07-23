// Xử lý update từ Telegram — dùng chung cho cả long-polling (dev) lẫn webhook (production)

import { prisma } from "./db";
import { sendTelegram } from "./notify";
import { relativeDueLabel } from "./dates";

interface TgUpdate {
  update_id: number;
  message?: {
    chat: { id: number };
    text?: string;
    from?: { first_name?: string };
  };
}

const HELP = [
  "<b>Project Hub bot</b> — lệnh hỗ trợ:",
  "/start &lt;mã&gt; — liên kết tài khoản (lấy mã ở trang Cài đặt)",
  "/tasks — danh sách việc của bạn",
  "/done &lt;số&gt; — đánh dấu task xong (VD: /done 12)",
].join("\n");

export async function handleTelegramUpdate(update: TgUpdate) {
  const msg = update.message;
  if (!msg?.text) return;
  const chatId = String(msg.chat.id);
  const [cmd, ...args] = msg.text.trim().split(/\s+/);

  switch (cmd.split("@")[0]) {
    case "/start": {
      const code = args[0];
      if (!code) {
        await sendTelegram(chatId, HELP);
        return;
      }
      const user = await prisma.user.findUnique({ where: { telegramLinkCode: code } });
      if (!user) {
        await sendTelegram(chatId, "❌ Mã liên kết không đúng hoặc đã hết hạn. Tạo mã mới ở trang Cài đặt.");
        return;
      }
      await prisma.user.update({
        where: { id: user.id },
        data: { telegramChatId: chatId, telegramLinkCode: null },
      });
      await sendTelegram(chatId, `✅ Đã liên kết với tài khoản <b>${user.name}</b>. Bạn sẽ nhận thông báo dự án tại đây.`);
      return;
    }

    case "/tasks": {
      const user = await prisma.user.findFirst({ where: { telegramChatId: chatId } });
      if (!user) {
        await sendTelegram(chatId, "Chưa liên kết tài khoản — gửi /start <mã> (lấy mã ở trang Cài đặt).");
        return;
      }
      const tasks = await prisma.task.findMany({
        where: { assigneeId: user.id, status: { not: "done" } },
        include: { project: { select: { code: true } } },
        orderBy: { dueDate: "asc" },
        take: 15,
      });
      if (!tasks.length) {
        await sendTelegram(chatId, "🎉 Bạn không có việc nào đang chờ.");
        return;
      }
      const lines = tasks.map((t) => {
        const due = t.dueDate ? ` — ${relativeDueLabel(t.dueDate)}` : "";
        return `#${t.id} [${t.project.code}] ${t.title}${due}`;
      });
      await sendTelegram(chatId, `<b>Việc của bạn (${tasks.length}):</b>\n${lines.join("\n")}\n\nĐánh dấu xong: /done &lt;số&gt;`);
      return;
    }

    case "/done": {
      const user = await prisma.user.findFirst({ where: { telegramChatId: chatId } });
      if (!user) {
        await sendTelegram(chatId, "Chưa liên kết tài khoản — gửi /start <mã> trước.");
        return;
      }
      const id = parseInt(args[0] ?? "", 10);
      if (!id) {
        await sendTelegram(chatId, "Cú pháp: /done <số task>. VD: /done 12");
        return;
      }
      const task = await prisma.task.findUnique({ where: { id } });
      if (!task) {
        await sendTelegram(chatId, `❌ Không tìm thấy task #${id}.`);
        return;
      }
      if (task.status === "done") {
        await sendTelegram(chatId, `Task #${id} đã xong từ trước.`);
        return;
      }
      await prisma.task.update({
        where: { id },
        data: { status: "done", completedAt: new Date() },
      });
      await prisma.activity.create({
        data: {
          userId: user.id,
          action: "task_status",
          detail: `#${id} ${task.title} → Xong (qua Telegram)`,
          projectId: task.projectId,
          taskId: id,
        },
      });
      await sendTelegram(chatId, `✅ Đã đánh dấu xong: #${id} ${task.title}`);
      return;
    }

    default:
      await sendTelegram(chatId, HELP);
  }
}

/** Nhắc việc đến hạn/quá hạn — gọi từ cron (route /api/cron/remind) */
export async function sendDueReminders() {
  const endToday = new Date();
  endToday.setHours(23, 59, 59, 999);

  const tasks = await prisma.task.findMany({
    where: {
      status: { not: "done" },
      assigneeId: { not: null },
      dueDate: { not: null, lte: endToday },
    },
    include: {
      project: { select: { code: true } },
      assignee: { select: { id: true, name: true, telegramChatId: true } },
    },
  });

  // Gom theo người để gửi 1 tin/người
  const byUser = new Map<string, typeof tasks>();
  for (const t of tasks) {
    if (!t.assignee?.telegramChatId) continue;
    const list = byUser.get(t.assignee.id) ?? [];
    list.push(t);
    byUser.set(t.assignee.id, list);
  }

  for (const list of byUser.values()) {
    const chatId = list[0].assignee!.telegramChatId!;
    const lines = list.map(
      (t) => `#${t.id} [${t.project.code}] ${t.title} — ${relativeDueLabel(t.dueDate!)}`
    );
    await sendTelegram(chatId, `⏰ <b>Việc đến hạn/quá hạn (${list.length}):</b>\n${lines.join("\n")}`);
  }

  return { notified: byUser.size, tasks: tasks.length };
}
