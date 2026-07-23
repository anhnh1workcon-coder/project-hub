"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil } from "lucide-react";
import { Modal, inputCls, btnPrimary, btnGhost } from "./modal";
import { createProject, updateProject } from "@/lib/project-actions";
import { PROJECT_COLORS, PROJECT_STATUSES, RAG_STATUSES } from "@/lib/constants";

type User = { id: string; name: string };

interface ProjectData {
  id: string;
  code: string;
  name: string;
  description: string;
  color: string;
  status: string;
  ragStatus: string;
  targetDate: Date | null;
  memberIds: string[];
}

export function ProjectFormButton({
  users,
  project,
}: {
  users: User[];
  project?: ProjectData; // có → chế độ sửa
}) {
  const [open, setOpen] = useState(false);
  const [color, setColor] = useState(project?.color ?? PROJECT_COLORS[0]);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const memberIds = fd.getAll("members").map(String);
    const base = {
      name: String(fd.get("name") ?? ""),
      description: String(fd.get("description") ?? ""),
      color,
      targetDate: String(fd.get("targetDate") ?? "") || null,
      memberIds,
    };

    startTransition(async () => {
      const result = project
        ? await updateProject(project.id, {
            ...base,
            status: String(fd.get("status")),
            ragStatus: String(fd.get("ragStatus")),
          })
        : await createProject({ ...base, targetDate: base.targetDate ?? undefined, code: String(fd.get("code") ?? "") });
      if (result.error) {
        setError(result.error);
        return;
      }
      setOpen(false);
      if (!project && result.projectId) router.push(`/projects/${result.projectId}`);
    });
  }

  const targetValue = project?.targetDate
    ? new Date(project.targetDate).toLocaleDateString("sv-SE")
    : "";

  return (
    <>
      {project ? (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-1.5 rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          <Pencil className="size-3.5" /> Sửa dự án
        </button>
      ) : (
        <button onClick={() => setOpen(true)} className={`${btnPrimary} flex items-center gap-1.5`}>
          <Plus className="size-4" /> Dự án mới
        </button>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={project ? `Sửa dự án ${project.code}` : "Tạo dự án mới"}
        wide
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <label className="block text-sm">
              <span className="mb-1 block text-xs font-medium text-zinc-500">Mã *</span>
              <input
                name="code"
                defaultValue={project?.code}
                disabled={!!project}
                placeholder="HIS"
                className={`${inputCls} uppercase disabled:opacity-50`}
                maxLength={10}
              />
            </label>
            <label className="col-span-2 block text-sm">
              <span className="mb-1 block text-xs font-medium text-zinc-500">Tên dự án *</span>
              <input name="name" defaultValue={project?.name} required className={inputCls} />
            </label>
          </div>

          <label className="block text-sm">
            <span className="mb-1 block text-xs font-medium text-zinc-500">Mô tả</span>
            <textarea name="description" defaultValue={project?.description} rows={2} className={inputCls} />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm">
              <span className="mb-1 block text-xs font-medium text-zinc-500">Hạn chót</span>
              <input type="date" name="targetDate" defaultValue={targetValue} className={inputCls} />
            </label>
            <div className="block text-sm">
              <span className="mb-1 block text-xs font-medium text-zinc-500">Màu</span>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {PROJECT_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`size-6 rounded-full transition ${
                      color === c ? "ring-2 ring-offset-2 ring-indigo-500 dark:ring-offset-zinc-900" : ""
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          </div>

          {project && (
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm">
                <span className="mb-1 block text-xs font-medium text-zinc-500">Trạng thái</span>
                <select name="status" defaultValue={project.status} className={inputCls}>
                  {PROJECT_STATUSES.map((s) => (
                    <option key={s.key} value={s.key}>{s.label}</option>
                  ))}
                </select>
              </label>
              <label className="block text-sm">
                <span className="mb-1 block text-xs font-medium text-zinc-500">Sức khỏe (RAG)</span>
                <select name="ragStatus" defaultValue={project.ragStatus} className={inputCls}>
                  {RAG_STATUSES.map((r) => (
                    <option key={r.key} value={r.key}>{r.label}</option>
                  ))}
                </select>
              </label>
            </div>
          )}

          <div className="block text-sm">
            <span className="mb-1 block text-xs font-medium text-zinc-500">Thành viên</span>
            <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
              {users.map((u) => (
                <label key={u.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    name="members"
                    value={u.id}
                    defaultChecked={project?.memberIds.includes(u.id)}
                    className="size-4 accent-indigo-500"
                  />
                  {u.name}
                </label>
              ))}
            </div>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className={btnGhost}>Hủy</button>
            <button type="submit" disabled={pending} className={btnPrimary}>
              {pending ? "Đang lưu…" : project ? "Lưu" : "Tạo dự án"}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
