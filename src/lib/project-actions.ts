"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "./db";
import { getCurrentUser } from "./auth";
import { logActivity } from "./activity";
import { notifyUser } from "./notify";
import { ragInfo } from "./constants";

export type ProjectActionResult = { ok?: boolean; error?: string; projectId?: string };

function revalidateAll() {
  revalidatePath("/", "layout");
}

export async function createProject(data: {
  code: string;
  name: string;
  description?: string;
  color?: string;
  targetDate?: string; // yyyy-mm-dd từ input date
  memberIds?: string[];
}): Promise<ProjectActionResult> {
  const user = await getCurrentUser();
  if (!user) return { error: "Chưa đăng nhập." };

  const code = data.code.trim().toUpperCase();
  const name = data.name.trim();
  if (!code || !name) return { error: "Nhập mã và tên dự án." };
  if (!/^[A-Z0-9_-]{2,10}$/.test(code)) {
    return { error: "Mã dự án: 2-10 ký tự chữ/số (VD: HIS, APP2)." };
  }

  const dup = await prisma.project.findUnique({ where: { code } });
  if (dup) return { error: `Mã #${code} đã tồn tại.` };

  const memberIds = new Set(data.memberIds ?? []);
  memberIds.add(user.id); // người tạo luôn là thành viên

  const project = await prisma.project.create({
    data: {
      code,
      name,
      description: data.description?.trim() ?? "",
      color: data.color ?? "#6366f1",
      targetDate: data.targetDate ? new Date(data.targetDate) : null,
      startDate: new Date(),
      ownerId: user.id,
      members: {
        create: [...memberIds].map((id) => ({
          userId: id,
          role: id === user.id ? "manager" : "member",
        })),
      },
    },
  });

  await logActivity({
    userId: user.id,
    action: "project_created",
    detail: `${code} — ${name}`,
    projectId: project.id,
  });

  revalidateAll();
  return { ok: true, projectId: project.id };
}

export async function updateProject(
  projectId: string,
  data: {
    name?: string;
    description?: string;
    color?: string;
    status?: string;
    ragStatus?: string;
    targetDate?: string | null;
    memberIds?: string[];
  }
): Promise<ProjectActionResult> {
  const user = await getCurrentUser();
  if (!user) return { error: "Chưa đăng nhập." };

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { members: true },
  });
  if (!project) return { error: "Dự án không tồn tại." };

  await prisma.project.update({
    where: { id: projectId },
    data: {
      name: data.name?.trim(),
      description: data.description,
      color: data.color,
      status: data.status,
      ragStatus: data.ragStatus,
      targetDate:
        data.targetDate === undefined
          ? undefined
          : data.targetDate
            ? new Date(data.targetDate)
            : null,
    },
  });

  // Đồng bộ thành viên nếu có truyền lên
  if (data.memberIds) {
    const wanted = new Set(data.memberIds);
    wanted.add(project.ownerId);
    const current = new Set(project.members.map((m) => m.userId));

    const toAdd = [...wanted].filter((id) => !current.has(id));
    const toRemove = [...current].filter((id) => !wanted.has(id));

    if (toAdd.length) {
      await prisma.projectMember.createMany({
        data: toAdd.map((userId) => ({ projectId, userId })),
      });
    }
    if (toRemove.length) {
      await prisma.projectMember.deleteMany({
        where: { projectId, userId: { in: toRemove } },
      });
    }
  }

  await logActivity({
    userId: user.id,
    action: "project_updated",
    detail: project.name,
    projectId,
  });

  // Đổi RAG status → báo cho các thành viên khác
  if (data.ragStatus && data.ragStatus !== project.ragStatus) {
    const rag = ragInfo(data.ragStatus);
    const members = await prisma.projectMember.findMany({ where: { projectId } });
    await Promise.allSettled(
      members
        .filter((m) => m.userId !== user.id)
        .map((m) =>
          notifyUser(m.userId, {
            title: `🚦 [${project.code}] đổi trạng thái: ${rag.label}`,
            body: `${project.name} — cập nhật bởi ${user.name}`,
            url: `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/projects/${projectId}`,
          })
        )
    );
  }

  revalidateAll();
  return { ok: true };
}

export async function createMilestone(
  projectId: string,
  name: string,
  dueDate?: string
): Promise<ProjectActionResult> {
  const user = await getCurrentUser();
  if (!user) return { error: "Chưa đăng nhập." };
  if (!name.trim()) return { error: "Nhập tên milestone." };

  const max = await prisma.milestone.aggregate({
    where: { projectId },
    _max: { sortOrder: true },
  });
  await prisma.milestone.create({
    data: {
      projectId,
      name: name.trim(),
      dueDate: dueDate ? new Date(dueDate) : null,
      sortOrder: (max._max.sortOrder ?? 0) + 1,
    },
  });

  revalidateAll();
  return { ok: true };
}

export async function toggleMilestone(milestoneId: string): Promise<ProjectActionResult> {
  const user = await getCurrentUser();
  if (!user) return { error: "Chưa đăng nhập." };

  const ms = await prisma.milestone.findUnique({ where: { id: milestoneId } });
  if (!ms) return { error: "Milestone không tồn tại." };

  await prisma.milestone.update({
    where: { id: milestoneId },
    data: { done: !ms.done },
  });

  if (!ms.done) {
    await logActivity({
      userId: user.id,
      action: "milestone_done",
      detail: ms.name,
      projectId: ms.projectId,
    });
  }

  revalidateAll();
  return { ok: true };
}

export async function deleteMilestone(milestoneId: string): Promise<ProjectActionResult> {
  const user = await getCurrentUser();
  if (!user) return { error: "Chưa đăng nhập." };
  await prisma.milestone.delete({ where: { id: milestoneId } });
  revalidateAll();
  return { ok: true };
}
