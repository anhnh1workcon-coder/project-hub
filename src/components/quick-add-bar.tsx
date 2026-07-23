"use client";

import { useRef, useState, useTransition } from "react";
import { Plus, CircleHelp } from "lucide-react";
import { quickAddTask } from "@/lib/task-actions";

export function QuickAddBar({
  defaultProjectId,
  placeholder,
}: {
  defaultProjectId?: string;
  placeholder?: string;
}) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  function submit() {
    const input = value.trim();
    if (!input || pending) return;
    setError(null);
    setSuccess(null);
    startTransition(async () => {
      const result = await quickAddTask(input, defaultProjectId);
      if (result.error) {
        setError(result.error);
      } else {
        setValue("");
        setSuccess(`Đã tạo task #${result.taskId}`);
        setTimeout(() => setSuccess(null), 2500);
        inputRef.current?.focus();
      }
    });
  }

  return (
    <div className="w-full">
      <div className="flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-3 py-1.5 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-900">
        <Plus className="size-4 shrink-0 text-zinc-400" />
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder={
            placeholder ??
            "Thêm task nhanh…  VD: Sửa lỗi in phiếu #HIS @tuan !gap :mai"
          }
          className="min-w-0 flex-1 bg-transparent py-1 text-sm outline-none placeholder:text-zinc-400"
          disabled={pending}
        />
        <button
          type="button"
          onClick={() => setShowHint((v) => !v)}
          className="shrink-0 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
          title="Cú pháp quick-add"
        >
          <CircleHelp className="size-4" />
        </button>
        <button
          type="button"
          onClick={submit}
          disabled={pending || !value.trim()}
          className="shrink-0 rounded-lg bg-indigo-500 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-600 disabled:opacity-50"
        >
          {pending ? "…" : "Tạo"}
        </button>
      </div>

      {showHint && (
        <div className="mt-2 rounded-lg bg-zinc-100 p-3 text-xs leading-relaxed text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
          <b>Cú pháp:</b> Tiêu đề{" "}
          <code className="text-indigo-500">#MÃDỰÁN</code>{" "}
          <code className="text-indigo-500">@người</code>{" "}
          <code className="text-indigo-500">!ưutiên</code>{" "}
          <code className="text-indigo-500">:hạn</code>{" "}
          <code className="text-indigo-500">+nhãn</code>
          <br />
          Ưu tiên: <code>!thap !thuong !cao !gap</code> · Hạn:{" "}
          <code>:homnay :mai :t2..:t7 :cn :+3 :25/07</code>
        </div>
      )}
      {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
      {success && <p className="mt-1.5 text-xs text-emerald-500">{success}</p>}
    </div>
  );
}
