"use client";

import { useRef, useState, useTransition } from "react";
import { Send, Link2Off, UserPlus, KeyRound } from "lucide-react";
import { inputCls, btnPrimary, btnGhost } from "./modal";
import {
  changePassword,
  generateTelegramLink,
  unlinkTelegram,
  createUser,
} from "@/lib/user-actions";

export function ChangePasswordForm() {
  const [msg, setMsg] = useState<{ ok?: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await changePassword(
        String(fd.get("current") ?? ""),
        String(fd.get("next") ?? "")
      );
      if (result.error) setMsg({ text: result.error });
      else {
        setMsg({ ok: true, text: "Đã đổi mật khẩu." });
        formRef.current?.reset();
      }
    });
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="max-w-sm space-y-3">
      <input
        name="current"
        type="password"
        placeholder="Mật khẩu hiện tại"
        autoComplete="current-password"
        required
        className={inputCls}
      />
      <input
        name="next"
        type="password"
        placeholder="Mật khẩu mới (≥ 6 ký tự)"
        autoComplete="new-password"
        required
        className={inputCls}
      />
      {msg && (
        <p className={`text-xs ${msg.ok ? "text-emerald-500" : "text-red-500"}`}>{msg.text}</p>
      )}
      <button type="submit" disabled={pending} className={`${btnPrimary} flex items-center gap-2`}>
        <KeyRound className="size-4" /> Đổi mật khẩu
      </button>
    </form>
  );
}

export function TelegramLink({ linked }: { linked: boolean }) {
  const [code, setCode] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (linked) {
    return (
      <div className="space-y-2">
        <p className="text-sm text-emerald-500">✅ Đã liên kết Telegram — bạn sẽ nhận thông báo qua bot.</p>
        <button
          onClick={() => startTransition(() => unlinkTelegram().then(() => {}))}
          disabled={pending}
          className={`${btnGhost} flex items-center gap-2 border border-zinc-300 dark:border-zinc-700`}
        >
          <Link2Off className="size-4" /> Hủy liên kết
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {code ? (
        <div className="space-y-1 rounded-lg bg-zinc-100 p-3 text-sm dark:bg-zinc-800">
          <p>
            Mở Telegram, tìm bot của team và gửi lệnh:{" "}
            <code className="rounded bg-zinc-200 px-1.5 py-0.5 font-semibold text-indigo-600 dark:bg-zinc-700 dark:text-indigo-400">
              /start {code}
            </code>
          </p>
          <p className="text-xs text-zinc-500">
            (Bot do quản trị viên tạo qua @BotFather — token cấu hình trong .env của server)
          </p>
        </div>
      ) : (
        <button
          onClick={() =>
            startTransition(async () => {
              const result = await generateTelegramLink();
              if (result.code) setCode(result.code);
            })
          }
          disabled={pending}
          className={`${btnPrimary} flex items-center gap-2`}
        >
          <Send className="size-4" /> Tạo mã liên kết Telegram
        </button>
      )}
    </div>
  );
}

export function AddUserForm() {
  const [msg, setMsg] = useState<{ ok?: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await createUser({
        name: String(fd.get("name") ?? ""),
        email: String(fd.get("email") ?? ""),
        password: String(fd.get("password") ?? ""),
      });
      if (result.error) setMsg({ text: result.error });
      else {
        setMsg({ ok: true, text: "Đã thêm thành viên." });
        formRef.current?.reset();
      }
    });
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="max-w-sm space-y-3">
      <input name="name" placeholder="Họ tên" required className={inputCls} />
      <input name="email" type="email" placeholder="Email đăng nhập" required className={inputCls} />
      <input
        name="password"
        type="text"
        placeholder="Mật khẩu ban đầu (≥ 6 ký tự)"
        required
        className={inputCls}
      />
      {msg && (
        <p className={`text-xs ${msg.ok ? "text-emerald-500" : "text-red-500"}`}>{msg.text}</p>
      )}
      <button type="submit" disabled={pending} className={`${btnPrimary} flex items-center gap-2`}>
        <UserPlus className="size-4" /> Thêm thành viên
      </button>
    </form>
  );
}
