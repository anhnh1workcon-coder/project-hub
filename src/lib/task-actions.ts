"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "./db";
import { getCurrentUser } from "./auth";
import { parseQuickAdd, normalize } from "./quick-add";
import { logActivity } from "./activity";
import { notifyUser } from "./notify";
import { statusLabel } from "./constants";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

function revalidateAll() {
  revalidatePath("/", "layout");
}

async function notifyAssigned(taskId: number, assigneeId: string, actorName: string, title: string) {
  await notifyUser(assigneeId, {
    title: `📋 Bạn được giao task #${taskId}`,
    body: `${title}\n(giao bởi ${actorName})`,
    url: `${APP_URL}/my-tasks`,
  });
}

export type ActionResult = { ok?: boolean; error?: string; taskId?: number };

/** Tạo task từ 1 dòng quick-add. defaultProjectId dùng khi đang đứng trong 1 dự án. */
export async function quickAddTask(
  input: string,
  defaultProjectId?: string
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { error: "Chưa đăng nhập." };

  const parsed = parseQuickAdd(input);
  if (!parsed.title) return { error: "Thiếu tiêu đề task." };

  // Xác định dự án: theo #CODE, nếu không có thì theo ngữ cảnh trang hiện tại
  let projectId = defaultProjectId;
  if (parsed.projectCode) {
    const projects = await prisma.project.findMany({
      select: { id: true, code: true },
    });
    const code = normalize(parsed.projectCode);
    const found = projects.find((p) => normalize(p.code) === code);
    if (!found) return { error: `Không tìm thấy dự án #${parsed.projectCode}.` };
    projectId = found.id;
  }
  if (!projectId) return { error: "Chưa rõ dự án — thêm #MÃDỰÁN (VD: #HIS)." };

  // Xác định người được giao theo tên/email không dấu
  let assigneeId: string | undefined;
  if (parsed.assigneeQuery) {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true },
    });
    const q = normalize(parsed.assigneeQuery);
    const found = users.find(
      (u) =>
        normalize(u.name).split(" ").includes(q) ||
        normalize(u.name).replace(/\s/g, "").includes(q) ||
        u.email.toLowerCase().startsWith(q)
    );
    if (!found) return { error: `Không tìm thấy thành viên "@${parsed.assigneeQuery}".` };
    assigneeId = found.id;
  }

  const max = await prisma.task.aggregate({
    where: { projectId, status: "todo" },
    _max: { sortOrder: true },
  });

  const task = await prisma.task.create({
    data: {
      projectId,
      title: parsed.title,
      priority: parsed.priority ?? "normal",
      dueDate: parsed.dueDate ?? null,
      assigneeId: assigneeId ?? null,
      creatorId: user.id,
      labels: parsed.labels.join(","),
      status: "todo",
      sortOrder: (max._max.sortOrder ?? 0) + 1,
    },
  });

  await logActivity({
    userId: user.id,
    action: "task_created",
    detail: parsed.title,
    projectId,
    taskId: task.id,
  });

  if (assigneeId && assigneeId !== user.id) {
    await notifyAssigned(task.id, assigneeId, user.name, parsed.title);
  }

  revalidateAll();
  return { ok: true, taskId: task.id };
}

/** Kéo-thả Kanban: đổi cột (status) + vị trí trong cột */
export async function moveTask(
  taskId: number,
  status: string,
  sortOrder: number
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { error: "Chưa đăng nhập." };

  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) return { error: "Task không tồn tại." };

  const statusChanged = task.status !== status;
  await prisma.task.update({
    where: { id: taskId },
    data: {
      status,
      sortOrder,
      completedAt: status === "done" ? task.completedAt ?? new Date() : null,
    },
  });

  if (statusChanged) {
    await logActivity({
      userId: user.id,
      action: "task_status",
      detail: `#${taskId} ${task.title} → ${statusLabel(status)}`,
      projectId: task.projectId,
      taskId,
    });
  }

  revalidateAll();
  return { ok: true };
}

export async function updateTask(
  taskId: number,
  data: {
    title?: string;
    description?: string;
    status?: string;
    priority?: string;
    assigneeId?: string | null;
    dueDate?: Date | null;
    labels?: string;
  }
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { error: "Chưa đăng nhập." };

  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) return { error: "Task không tồn tại." };

  await prisma.task.update({
    where: { id: taskId },
    data: {
      ...data,
      completedAt:
        data.status === undefined
          ? undefined
          : data.status === "done"
            ? task.completedAt ?? new Date()
            : null,
    },
  });

  if (data.status && data.status !== task.status) {
    await logActivity({
      userId: user.id,
      action: "task_status",
      detail: `#${taskId} ${task.title} → ${statusLabel(data.status)}`,
      projectId: task.projectId,
      taskId,
    });
  } else {
    await logActivity({
      userId: user.id,
      action: "task_updated",
      detail: `#${taskId} ${data.title ?? task.title}`,
      projectId: task.projectId,
      taskId,
    });
  }

  if (data.assigneeId && data.assigneeId !== task.assigneeId && data.assigneeId !== user.id) {
    await notifyAssigned(taskId, data.assigneeId, user.name, data.title ?? task.title);
    await logActivity({
      userId: user.id,
      action: "task_assigned",
      detail: `#${taskId} ${task.title}`,
      projectId: task.projectId,
      taskId,
    });
  }

  revalidateAll();
  return { ok: true };
}

/** One-tap: đánh dấu xong / mở lại */
export async function toggleTaskDone(taskId: number): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { error: "Chưa đăng nhập." };

  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) return { error: "Task không tồn tại." };

  const done = task.status !== "done";
  await prisma.task.update({
    where: { id: taskId },
    data: {
      status: done ? "done" : "todo",
      completedAt: done ? new Date() : null,
    },
  });

  await logActivity({
    userId: user.id,
    action: "task_status",
    detail: `#${taskId} ${task.title} → ${done ? "Xong" : "Cần làm"}`,
    projectId: task.projectId,
    taskId,
  });

  revalidateAll();
  return { ok: true };
}

export async function deleteTask(taskId: number): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { error: "Chưa đăng nhập." };

  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) return { error: "Task không tồn tại." };

  await prisma.task.delete({ where: { id: taskId } });
  await logActivity({
    userId: user.id,
    action: "task_deleted",
    detail: `#${taskId} ${task.title}`,
    projectId: task.projectId,
  });

  revalidateAll();
  return { ok: true };
}
