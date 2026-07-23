"use client";

import { useRef, useTransition } from "react";
import { CircleCheck, Circle, Trash2, Plus } from "lucide-react";
import { createMilestone, toggleMilestone, deleteMilestone } from "@/lib/project-actions";
import { formatDate, isOverdue } from "@/lib/dates";
import { inputCls } from "./modal";

interface Milestone {
  id: string;
  name: string;
  dueDate: Date | null;
  done: boolean;
}

export function Milestones({
  projectId,
  milestones,
}: {
  projectId: string;
  milestones: Milestone[];
}) {
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") ?? "").trim();
    if (!name) return;
    startTransition(async () => {
      await createMilestone(projectId, name, String(fd.get("dueDate") ?? "") || undefined);
      formRef.current?.reset();
    });
  }

  return (
    <div className="max-w-2xl space-y-2">
      {milestones.map((m) => (
        <div
          key={m.id}
          className="group flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <button
            onClick={() => startTransition(() => toggleMilestone(m.id).then(() => {}))}
            disabled={pending}
            className={m.done ? "text-emerald-500" : "text-zinc-300 hover:text-emerald-500 dark:text-zinc-600"}
            title={m.done ? "Mở lại" : "Đánh dấu hoàn thành"}
          >
            {m.done ? <CircleCheck className="size-5" /> : <Circle className="size-5" />}
          </button>
          <span className={`flex-1 text-sm ${m.done ? "text-zinc-400 line-through" : "font-medium"}`}>
            {m.name}
          </span>
          {m.dueDate && (
            <span
              className={`text-xs ${
                !m.done && isOverdue(m.dueDate) ? "font-semibold text-red-500" : "text-zinc-400"
              }`}
            >
              {formatDate(m.dueDate)}
            </span>
          )}
          <button
            onClick={() => startTransition(() => deleteMilestone(m.id).then(() => {}))}
            disabled={pending}
            className="text-zinc-300 opacity-0 transition group-hover:opacity-100 hover:text-red-500 dark:text-zinc-600"
            title="Xóa"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      ))}

      {milestones.length === 0 && (
        <p className="py-6 text-center text-sm text-zinc-400">Chưa có milestone.</p>
      )}

      <form ref={formRef} onSubmit={handleAdd} className="flex gap-2 pt-2">
        <input name="name" placeholder="Thêm milestone…" className={inputCls} />
        <input type="date" name="dueDate" className={`${inputCls} w-40 shrink-0`} />
        <button
          type="submit"
          disabled={pending}
          className="flex shrink-0 items-center gap-1 rounded-lg bg-indigo-500 px-3 text-sm font-semibold text-white hover:bg-indigo-600 disabled:opacity-60"
        >
          <Plus className="size-4" />
        </button>
      </form>
    </div>
  );
}
