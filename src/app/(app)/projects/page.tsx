import Link from "next/link";
import { AlertTriangle, Flag, Users } from "lucide-react";
import { getProjectsOverview, getAllUsers } from "@/lib/queries";
import { RagBadge, ProjectStatusBadge, ProgressBar } from "@/components/badges";
import { Avatar } from "@/components/avatar";
import { ProjectFormButton } from "@/components/project-form-modal";
import { QuickAddBar } from "@/components/quick-add-bar";
import { formatDateShort } from "@/lib/dates";

export const metadata = { title: "Dự án" };

export default async function ProjectsPage() {
  const [projects, users] = await Promise.all([getProjectsOverview(), getAllUsers()]);

  return (
    <main className="mx-auto w-full max-w-6xl p-4 md:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold">Dự án</h1>
        <ProjectFormButton users={users} />
      </div>

      <div className="mb-5">
        <QuickAddBar />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => (
          <Link
            key={p.id}
            href={`/projects/${p.id}`}
            className="group overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:border-indigo-300 hover:shadow dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="h-1.5" style={{ backgroundColor: p.color }} />
            <div className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold tracking-wide text-zinc-400">#{p.code}</p>
                  <h2 className="truncate text-sm font-semibold group-hover:text-indigo-500">
                    {p.name}
                  </h2>
                </div>
                <RagBadge rag={p.ragStatus} size="sm" />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between text-xs text-zinc-500">
                  <span>
                    {p.stats.done}/{p.stats.total} task
                  </span>
                  <span className="font-semibold">{p.stats.percent}%</span>
                </div>
                <ProgressBar percent={p.stats.percent} color={p.color} />
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                {p.status !== "active" && <ProjectStatusBadge status={p.status} />}
                {p.stats.overdue > 0 && (
                  <span className="flex items-center gap-1 font-semibold text-red-500">
                    <AlertTriangle className="size-3.5" /> {p.stats.overdue} quá hạn
                  </span>
                )}
                {p.nextMilestone && (
                  <span className="flex min-w-0 items-center gap-1">
                    <Flag className="size-3.5 shrink-0" />
                    <span className="truncate">
                      {p.nextMilestone.name}
                      {p.nextMilestone.dueDate && ` · ${formatDateShort(p.nextMilestone.dueDate)}`}
                    </span>
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between">
                <div className="flex -space-x-1.5">
                  {p.members.slice(0, 5).map((m) => (
                    <span key={m.id} className="rounded-full ring-2 ring-white dark:ring-zinc-900">
                      <Avatar name={m.user.name} size={24} />
                    </span>
                  ))}
                  {p.members.length > 5 && (
                    <span className="z-10 flex size-6 items-center justify-center rounded-full bg-zinc-200 text-[10px] font-semibold text-zinc-600 ring-2 ring-white dark:bg-zinc-700 dark:text-zinc-300 dark:ring-zinc-900">
                      +{p.members.length - 5}
                    </span>
                  )}
                </div>
                {p.targetDate && (
                  <span className="text-[11px] text-zinc-400">
                    Hạn: {formatDateShort(p.targetDate)}
                  </span>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>

      {projects.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-20 text-zinc-400">
          <Users className="size-10" />
          <p className="text-sm">Chưa có dự án nào — bấm “Dự án mới” để bắt đầu.</p>
        </div>
      )}
    </main>
  );
}
