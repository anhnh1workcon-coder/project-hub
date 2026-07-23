"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { Modal, inputCls, btnPrimary, btnGhost } from "./modal";
import { updateTask, deleteTask } from "@/lib/task-actions";
import { TASK_STATUSES, TASK_PRIORITIES } from "@/lib/constants";

export interface TaskLike {
  id: number;
  title: string;
  description: string;
  status: string;
  priority: string;
  labels: string;
  assigneeId: string | null;
  dueDate: Date | null;
}

export function TaskDetailModal({
  task,
  users,
  open,
  onClose,
}: {
  task: TaskLike;
  users: { id: string; name: string }[];
  open: boolean;
  onClose: () => void;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const due = String(fd.get("dueDate") ?? "");
    startTransition(async () => {
      const result = await updateTask(task.id, {
        title: String(fd.get("title") ?? "").trim() || task.title,
        description: String(fd.get("description") ?? ""),
        status: String(fd.get("status")),
        priority: String(fd.get("priority")),
        assigneeId: String(fd.get("assigneeId")) || null,
        dueDate: due ? new Date(due + "T17:00:00") : null,
        labels: String(fd.get("labels") ?? ""),
      });
      if (result.error) setError(result.error);
      else onClose();
    });
  }

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteTask(task.id);
      if (result.error) setError(result.error);
      else onClose();
    });
  }

  const dueValue = task.dueDate
    ? new Date(task.dueDate).toLocaleDateString("sv-SE") // yyyy-mm-dd
    : "";

  return (
    <Modal open={open} onClose={onClose} title={`Task #${task.id}`} wide>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          name="title"
          defaultValue={task.title}
          className={`${inputCls} font-medium`}
          placeholder="Tiêu đề"
        />
        <textarea
          name="description"
          defaultValue={task.description}
          rows={3}
          placeholder="Mô tả (tùy chọn)"
          className={inputCls}
        />

        <div className="grid grid-cols-2 gap-3">
          <label className="block text-sm">
            <span className="mb-1 block text-xs font-medium text-zinc-500">Trạng thái</span>
            <select name="status" defaultValue={task.status} className={inputCls}>
              {TASK_STATUSES.map((s) => (
                <option key={s.key} value={s.key}>{s.label}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs font-medium text-zinc-500">Ưu tiên</span>
            <select name="priority" defaultValue={task.priority} className={inputCls}>
              {TASK_PRIORITIES.map((p) => (
                <option key={p.key} value={p.key}>{p.label}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs font-medium text-zinc-500">Giao cho</span>
            <select name="assigneeId" defaultValue={task.assigneeId ?? ""} className={inputCls}>
              <option value="">— Chưa giao —</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs font-medium text-zinc-500">Hạn</span>
            <input type="date" name="dueDate" defaultValue={dueValue} className={inputCls} />
          </label>
        </div>

        <label className="block text-sm">
          <span className="mb-1 block text-xs font-medium text-zinc-500">
            Nhãn (phân cách bằng dấu phẩy)
          </span>
          <input name="labels" defaultValue={task.labels} placeholder="bug, backend" className={inputCls} />
        </label>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <div className="flex items-center justify-between pt-1">
          {confirmDelete ? (
            <span className="flex items-center gap-2 text-sm">
              Xóa task này?
              <button type="button" onClick={handleDelete} disabled={pending}
                className="rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600">
                Xóa
              </button>
              <button type="button" onClick={() => setConfirmDelete(false)} className={btnGhost}>
                Hủy
              </button>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-red-500 hover:bg-red-500/10"
            >
              <Trash2 className="size-3.5" /> Xóa
            </button>
          )}
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className={btnGhost}>Đóng</button>
            <button type="submit" disabled={pending} className={btnPrimary}>
              {pending ? "Đang lưu…" : "Lưu"}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
