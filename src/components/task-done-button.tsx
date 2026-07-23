"use client";

import { useTransition } from "react";
import { CircleCheck, Circle } from "lucide-react";
import { toggleTaskDone } from "@/lib/task-actions";

/** Nút one-tap đánh dấu xong — dùng ở trang Việc của tôi */
export function TaskDoneButton({ taskId, done }: { taskId: number; done?: boolean }) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      onClick={() => startTransition(() => toggleTaskDone(taskId).then(() => {}))}
      disabled={pending}
      title={done ? "Mở lại" : "Đánh dấu xong"}
      className={`shrink-0 transition ${
        done
          ? "text-emerald-500"
          : "text-zinc-300 hover:text-emerald-500 dark:text-zinc-600"
      } ${pending ? "animate-pulse" : ""}`}
    >
      {done ? <CircleCheck className="size-5" /> : <Circle className="size-5" />}
    </button>
  );
}
