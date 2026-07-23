import { prisma } from "./db";
import { startOfDay } from "./dates";

export async function getAllUsers() {
  return prisma.user.findMany({
    select: { id: true, name: true, email: true },
    orderBy: { name: "asc" },
  });
}

/** Danh sách dự án kèm số liệu cho trang /projects và dashboard */
export async function getProjectsOverview() {
  const projects = await prisma.project.findMany({
    include: {
      members: { include: { user: { select: { id: true, name: true } } } },
      milestones: { orderBy: { sortOrder: "asc" } },
      tasks: { select: { id: true, status: true, dueDate: true, completedAt: true } },
    },
    orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
  });

  const today = startOfDay(new Date());

  return projects.map((p) => {
    const total = p.tasks.length;
    const done = p.tasks.filter((t) => t.status === "done").length;
    const overdue = p.tasks.filter(
      (t) => t.status !== "done" && t.dueDate && t.dueDate < today
    ).length;
    const nextMilestone = p.milestones.find((m) => !m.done) ?? null;
    return {
      ...p,
      stats: {
        total,
        done,
        overdue,
        percent: total > 0 ? Math.round((done / total) * 100) : 0,
      },
      nextMilestone,
    };
  });
}

export type ProjectOverview = Awaited<ReturnType<typeof getProjectsOverview>>[number];

export async function getProjectDetail(id: string) {
  return prisma.project.findUnique({
    where: { id },
    include: {
      owner: { select: { id: true, name: true } },
      members: { include: { user: { select: { id: true, name: true, email: true } } } },
      milestones: { orderBy: { sortOrder: "asc" } },
      tasks: {
        include: { assignee: { select: { id: true, name: true } } },
        orderBy: { sortOrder: "asc" },
      },
    },
  });
}

export type ProjectDetail = NonNullable<Awaited<ReturnType<typeof getProjectDetail>>>;
export type TaskWithAssignee = ProjectDetail["tasks"][number];

export async function getProjectActivities(projectId: string, limit = 50) {
  return prisma.activity.findMany({
    where: { projectId },
    include: { user: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function getMyTasks(userId: string) {
  return prisma.task.findMany({
    where: { assigneeId: userId, status: { not: "done" } },
    include: { project: { select: { id: true, code: true, name: true, color: true } } },
    orderBy: [{ dueDate: "asc" }, { priority: "desc" }],
  });
}

export type MyTask = Awaited<ReturnType<typeof getMyTasks>>[number];

/** Task cần chú ý toàn portfolio: quá hạn hoặc đến hạn trong 3 ngày tới */
export async function getAttentionTasks() {
  const soon = new Date();
  soon.setDate(soon.getDate() + 3);
  soon.setHours(23, 59, 59, 999);

  return prisma.task.findMany({
    where: { status: { not: "done" }, dueDate: { not: null, lte: soon } },
    include: {
      project: { select: { id: true, code: true, color: true } },
      assignee: { select: { id: true, name: true } },
    },
    orderBy: { dueDate: "asc" },
    take: 20,
  });
}

export async function getDashboardStats() {
  const today = startOfDay(new Date());
  const weekAgo = new Date(today);
  weekAgo.setDate(weekAgo.getDate() - 7);

  const [activeProjects, overdueTasks, doneThisWeek, inProgress] = await Promise.all([
    prisma.project.count({ where: { status: "active" } }),
    prisma.task.count({
      where: { status: { not: "done" }, dueDate: { not: null, lt: today } },
    }),
    prisma.task.count({ where: { status: "done", completedAt: { gte: weekAgo } } }),
    prisma.task.count({ where: { status: "in_progress" } }),
  ]);

  return { activeProjects, overdueTasks, doneThisWeek, inProgress };
}
