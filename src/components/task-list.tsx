"use client";

import { useState } from "react";
import { TASK_STATUSES } from "@/lib/constants";
import { PriorityBadge, DueBadge, LabelChips } from "./badges";
import { Avatar } from "./avatar";
import { TaskDetailModal } from "./task-detail-modal";
import type { KanbanTask } from "./kanban-board";

export function TaskList({
  tasks,
  users,
}: {
  tasks: KanbanTask[];
  users: { id: string; name: string }[];
}) {
  const [openTask, setOpenTask] = useState<KanbanTask | null>(null);

  return (
    <div className="space-y-5">
      {TASK_STATUSES.map((s) => {
        const group = tasks
          .filter((t) => t.status === s.key)
          .sort((a, b) => a.sortOrder - b.sortOrder);
        if (!group.length) return null;
        return (
          <div key={s.key}>
            <div className="mb-2 flex items-center gap-2">
              <span className="size-2 rounded-full" style={{ backgroundColor: s.color }} />
              <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                {s.label} · {group.length}
              </span>
            </div>
            <div className="divide-y divide-zinc-100 overflow-hidden rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
              {group.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setOpenTask(t)}
                  className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                >
                  <span className="w-10 shrink-0 text-xs font-medium text-zinc-400">#{t.id}</span>
                  <span className={`min-w-0 flex-1 truncate text-sm ${t.status === "done" ? "text-zinc-400 line-through" : "font-medium"}`}>
                    {t.title}
                  </span>
                  <LabelChips labels={t.labels} />
                  <PriorityBadge priority={t.priority} />
                  <DueBadge dueDate={t.dueDate} done={t.status === "done"} />
                  {t.assignee ? (
                    <Avatar name={t.assignee.name} size={24} />
                  ) : (
                    <span className="size-6 shrink-0 rounded-full border border-dashed border-zinc-300 dark:border-zinc-700" />
                  )}
                </button>
              ))}
            </div>
          </div>
        );
      })}
      {tasks.length === 0 && (
        <p className="py-10 text-center text-sm text-zinc-400">
          Chưa có task nào — thêm bằng ô quick-add phía trên.
        </p>
      )}

      {openTask && (
        <TaskDetailModal task={openTask} users={users} open onClose={() => setOpenTask(null)} />
      )}
    </div>
  );
}
