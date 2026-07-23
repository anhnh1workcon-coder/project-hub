import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getProjectDetail, getProjectActivities, getAllUsers } from "@/lib/queries";
import { RagBadge, ProjectStatusBadge, ProgressBar } from "@/components/badges";
import { Avatar } from "@/components/avatar";
import { QuickAddBar } from "@/components/quick-add-bar";
import { KanbanBoard } from "@/components/kanban-board";
import { TaskList } from "@/components/task-list";
import { Milestones } from "@/components/milestones";
import { ProjectFormButton } from "@/components/project-form-modal";
import { activityLabel } from "@/lib/activity";
import { timeAgo, formatDate } from "@/lib/dates";

const TABS = [
  { key: "kanban", label: "Kanban" },
  { key: "list", label: "Danh sách" },
  { key: "milestones", label: "Milestones" },
  { key: "activity", label: "Hoạt động" },
] as const;

export default async function ProjectPage(props: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await props.params;
  const sp = await props.searchParams;
  const tab = typeof sp.tab === "string" ? sp.tab : "kanban";

  const [project, users] = await Promise.all([getProjectDetail(id), getAllUsers()]);
  if (!project) notFound();

  const activities = tab === "activity" ? await getProjectActivities(id) : [];
  const done = project.tasks.filter((t) => t.status === "done").length;
  const percent = project.tasks.length
    ? Math.round((done / project.tasks.length) * 100)
    : 0;

  return (
    <main className="mx-auto w-full max-w-6xl p-4 md:p-6">
      <Link
        href="/projects"
        className="mb-3 inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-indigo-500"
      >
        <ArrowLeft className="size-3.5" /> Tất cả dự án
      </Link>

      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded-md px-2 py-0.5 text-xs font-bold text-white"
              style={{ backgroundColor: project.color }}
            >
              #{project.code}
            </span>
            <h1 className="text-xl font-bold">{project.name}</h1>
            <RagBadge rag={project.ragStatus} />
            {project.status !== "active" && <ProjectStatusBadge status={project.status} />}
          </div>
          {project.description && (
            <p className="mt-1 text-sm text-zinc-500">{project.description}</p>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-zinc-500">
            <div className="flex -space-x-1.5">
              {project.members.map((m) => (
                <span key={m.id} className="rounded-full ring-2 ring-white dark:ring-zinc-950">
                  <Avatar name={m.user.name} size={24} />
                </span>
              ))}
            </div>
            {project.targetDate && <span>Hạn chót: {formatDate(project.targetDate)}</span>}
            <span className="flex items-center gap-2">
              <span className="w-24">
                <ProgressBar percent={percent} color={project.color} />
              </span>
              {percent}%
            </span>
          </div>
        </div>
        <ProjectFormButton
          users={users}
          project={{
            id: project.id,
            code: project.code,
            name: project.name,
            description: project.description,
            color: project.color,
            status: project.status,
            ragStatus: project.ragStatus,
            targetDate: project.targetDate,
            memberIds: project.members.map((m) => m.userId),
          }}
        />
      </div>

      <div className="mb-4">
        <QuickAddBar
          defaultProjectId={project.id}
          placeholder={`Thêm task vào ${project.code}…  VD: Kiểm thử API @tuan !cao :t6`}
        />
      </div>

      <nav className="mb-4 flex gap-1 border-b border-zinc-200 dark:border-zinc-800">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/projects/${id}?tab=${t.key}`}
            className={`border-b-2 px-3 py-2 text-sm font-medium transition ${
              tab === t.key
                ? "border-indigo-500 text-indigo-600 dark:text-indigo-400"
                : "border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {tab === "kanban" && <KanbanBoard tasks={project.tasks} users={users} />}
      {tab === "list" && <TaskList tasks={project.tasks} users={users} />}
      {tab === "milestones" && (
        <Milestones projectId={project.id} milestones={project.milestones} />
      )}
      {tab === "activity" && (
        <div className="max-w-2xl space-y-1">
          {activities.map((a) => (
            <div key={a.id} className="flex items-center gap-3 rounded-lg px-2 py-2">
              <Avatar name={a.user.name} size={26} />
              <p className="min-w-0 flex-1 text-sm">
                <span className="font-semibold">{a.user.name}</span>{" "}
                <span className="text-zinc-500">{activityLabel(a.action)}</span>{" "}
                <span className="text-zinc-700 dark:text-zinc-300">{a.detail}</span>
              </p>
              <span className="shrink-0 text-xs text-zinc-400">{timeAgo(a.createdAt)}</span>
            </div>
          ))}
          {activities.length === 0 && (
            <p className="py-10 text-center text-sm text-zinc-400">Chưa có hoạt động.</p>
          )}
        </div>
      )}
    </main>
  );
}
