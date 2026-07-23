import { prisma } from "./db";

export async function logActivity(data: {
  userId: string;
  action: string;
  detail?: string;
  projectId?: string | null;
  taskId?: number | null;
}) {
  await prisma.activity.create({
    data: {
      userId: data.userId,
      action: data.action,
      detail: data.detail ?? "",
      projectId: data.projectId ?? null,
      taskId: data.taskId ?? null,
    },
  });
}

/** Diễn giải action sang tiếng Việt để hiển thị feed */
export function activityLabel(action: string) {
  const map: Record<string, string> = {
    task_created: "tạo task",
    task_status: "đổi trạng thái",
    task_assigned: "giao việc",
    task_updated: "cập nhật task",
    task_deleted: "xóa task",
    project_created: "tạo dự án",
    project_updated: "cập nhật dự án",
    milestone_done: "hoàn thành milestone",
  };
  return map[action] ?? action;
}
