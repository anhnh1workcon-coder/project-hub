"use server";

import { revalidatePath } from "next/cache";
import { randomBytes } from "node:crypto";
import { prisma } from "./db";
import { getCurrentUser, hashPassword, verifyPassword } from "./auth";

export type UserActionResult = { ok?: boolean; error?: string; code?: string };

export async function changePassword(
  current: string,
  next: string
): Promise<UserActionResult> {
  const user = await getCurrentUser();
  if (!user) return { error: "Chưa đăng nhập." };
  if (next.length < 6) return { error: "Mật khẩu mới tối thiểu 6 ký tự." };
  if (!(await verifyPassword(current, user.passwordHash))) {
    return { error: "Mật khẩu hiện tại không đúng." };
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(next) },
  });
  return { ok: true };
}

/** Sinh mã liên kết Telegram — người dùng gửi "/start <mã>" cho bot */
export async function generateTelegramLink(): Promise<UserActionResult> {
  const user = await getCurrentUser();
  if (!user) return { error: "Chưa đăng nhập." };
  const code = randomBytes(4).toString("hex");
  await prisma.user.update({
    where: { id: user.id },
    data: { telegramLinkCode: code },
  });
  return { ok: true, code };
}

export async function unlinkTelegram(): Promise<UserActionResult> {
  const user = await getCurrentUser();
  if (!user) return { error: "Chưa đăng nhập." };
  await prisma.user.update({
    where: { id: user.id },
    data: { telegramChatId: null, telegramLinkCode: null },
  });
  revalidatePath("/settings");
  return { ok: true };
}

/** Admin thêm thành viên mới */
export async function createUser(data: {
  name: string;
  email: string;
  password: string;
}): Promise<UserActionResult> {
  const user = await getCurrentUser();
  if (!user) return { error: "Chưa đăng nhập." };
  if (user.role !== "admin") return { error: "Chỉ admin được thêm thành viên." };

  const name = data.name.trim();
  const email = data.email.trim().toLowerCase();
  if (!name || !email) return { error: "Nhập tên và email." };
  if (data.password.length < 6) return { error: "Mật khẩu tối thiểu 6 ký tự." };

  const dup = await prisma.user.findUnique({ where: { email } });
  if (dup) return { error: "Email đã tồn tại." };

  await prisma.user.create({
    data: { name, email, passwordHash: await hashPassword(data.password) },
  });

  revalidatePath("/settings");
  return { ok: true };
}
