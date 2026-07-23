import Link from "next/link";
import {
  FolderKanban,
  AlertTriangle,
  CircleCheckBig,
  Loader,
} from "lucide-react";
import {
  getProjectsOverview,
  getDashboardStats,
  getAttentionTasks,
} from "@/lib/queries";
import { getCurrentUser } from "@/lib/auth";
import { RagBadge, ProgressBar, PriorityBadge, DueBadge } from "@/components/badges";
import { Avatar } from "@/components/avatar";
import { QuickAddBar } from "@/components/quick-add-bar";
import { formatDateShort } from "@/lib/dates";

export const metadata = { title: "Dashboard" };

function StatTile({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  tone?: "danger" | "ok" | "warn";
}) {
  const toneCls =
    tone === "danger" && value > 0
      ? "text-red-500"
      : tone === "ok"
        ? "text-emerald-500"
        : tone === "warn"
          ? "text-amber-500"
          : "text-indigo-500";
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className={`rounded-xl bg-current/10 p-2.5 ${toneCls}`}>
        <Icon className="size-5" />
      </div>
      <div>
        <p className="text-2xl font-bold leading-tight">{value}</p>
        <p className="text-xs text-zinc-500">{label}</p>
      </div>
    </div>
  );
}

export default async function DashboardPage() {
  const user = await getCurrentUser();
  const [projects, stats, attention] = await Promise.all([
    getProjectsOverview(),
    getDashboardStats(),
    getAttentionTasks(),
  ]);
  const active = projects.filter((p) => p.status === "active");

  return (
    <main className="mx-auto w-full max-w-6xl p-4 md:p-6">
      <div className="mb-1 text-sm text-zinc-500">Xin chào, {user!.name} 👋</div>
      <h1 className="mb-4 text-xl font-bold">Tổng quan dự án</h1>

      <div className="mb-5">
        <QuickAddBar />
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile icon={FolderKanban} label="Dự án đang chạy" value={stats.activeProjects} />
        <StatTile icon={AlertTriangle} label="Task quá hạn" value={stats.overdueTasks} tone="danger" />
        <StatTile icon={Loader} label="Đang thực hiện" value={stats.inProgress} tone="warn" />
        <StatTile icon={CircleCheckBig} label="Xong trong 7 ngày" value={stats.doneThisWeek} tone="ok" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Sức khỏe các dự án */}
        <section className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
              Sức khỏe dự án
            </h2>
            <Link href="/projects" className="text-xs font-medium text-indigo-500 hover:underline">
              Xem tất cả →
            </Link>
          </div>
          <div className="divide-y divide-zinc-100 overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
            {active.map((p) => (
              <Link
                key={p.id}
                href={`/projects/${p.id}`}
                className="flex items-center gap-3 px-4 py-3 transition hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
              >
                <span
                  className="w-14 shrink-0 rounded-md px-1.5 py-0.5 text-center text-[11px] font-bold text-white"
                  style={{ backgroundColor: p.color }}
                >
                  {p.code}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium">{p.name}</p>
                    <span className="shrink-0 text-xs font-semibold text-zinc-500">
                      {p.stats.percent}%
                    </span>
                  </div>
                  <div className="mt-1.5">
                    <ProgressBar percent={p.stats.percent} color={p.color} />
                  </div>
                </div>
                <div className="hidden shrink-0 flex-col items-end gap-1 sm:flex">
                  <RagBadge rag={p.ragStatus} size="sm" />
                  {p.stats.overdue > 0 ? (
                    <span className="text-[11px] font-semibold text-red-500">
                      {p.stats.overdue} quá hạn
                    </span>
                  ) : p.targetDate ? (
                    <span className="text-[11px] text-zinc-400">
                      Hạn {formatDateShort(p.targetDate)}
                    </span>
                  ) : null}
                </div>
              </Link>
            ))}
            {active.length === 0 && (
              <p className="px-4 py-10 text-center text-sm text-zinc-400">
                Chưa có dự án đang chạy.
              </p>
            )}
          </div>
        </section>

        {/* Cần chú ý */}
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">
            Cần chú ý
          </h2>
          <div className="space-y-2">
            {attention.map((t) => (
              <Link
                key={t.id}
                href={`/projects/${t.project.id}`}
                className="block rounded-xl border border-zinc-200 bg-white p-3 transition hover:border-indigo-300 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <p className="mb-1.5 line-clamp-2 text-sm font-medium">{t.title}</p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className="rounded px-1.5 py-0.5 text-[10px] font-bold text-white"
                    style={{ backgroundColor: t.project.color }}
                  >
                    #{t.project.code}
                  </span>
                  <PriorityBadge priority={t.priority} />
                  <DueBadge dueDate={t.dueDate} />
                  {t.assignee && (
                    <span className="ml-auto">
                      <Avatar name={t.assignee.name} size={20} />
                    </span>
                  )}
                </div>
              </Link>
            ))}
            {attention.length === 0 && (
              <p className="rounded-xl border border-dashed border-zinc-300 py-8 text-center text-sm text-zinc-400 dark:border-zinc-700">
                Không có task nào quá hạn / sắp đến hạn 👌
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
