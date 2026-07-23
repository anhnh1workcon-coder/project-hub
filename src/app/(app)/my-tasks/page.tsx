import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { getMyTasks, type MyTask } from "@/lib/queries";
import { QuickAddBar } from "@/components/quick-add-bar";
import { TaskDoneButton } from "@/components/task-done-button";
import { PriorityBadge, DueBadge, LabelChips } from "@/components/badges";
import { startOfDay, addDays } from "@/lib/dates";

export const metadata = { title: "Việc của tôi" };

function groupTasks(tasks: MyTask[]) {
  const today = startOfDay(new Date());
  const tomorrow = addDays(today, 1);
  const nextWeek = addDays(today, 7);

  const groups: { title: string; tone?: "danger" | "warn"; tasks: MyTask[] }[] = [
    { title: "Quá hạn", tone: "danger", tasks: [] },
    { title: "Hôm nay", tone: "warn", tasks: [] },
    { title: "Tuần này", tasks: [] },
    { title: "Sau này", tasks: [] },
    { title: "Chưa có hạn", tasks: [] },
  ];

  for (const t of tasks) {
    if (!t.dueDate) groups[4].tasks.push(t);
    else if (t.dueDate < today) groups[0].tasks.push(t);
    else if (t.dueDate < tomorrow) groups[1].tasks.push(t);
    else if (t.dueDate < nextWeek) groups[2].tasks.push(t);
    else groups[3].tasks.push(t);
  }
  return groups.filter((g) => g.tasks.length > 0);
}

export default async function MyTasksPage() {
  const user = await getCurrentUser();
  const tasks = await getMyTasks(user!.id);
  const groups = groupTasks(tasks);

  return (
    <main className="mx-auto w-full max-w-3xl p-4 md:p-6">
      <h1 className="mb-4 text-xl font-bold">Việc của tôi</h1>

      <div className="mb-5">
        <QuickAddBar placeholder="Thêm task nhanh…  VD: Viết báo cáo #HIS !cao :t6" />
      </div>

      {groups.map((g) => (
        <section key={g.title} className="mb-5">
          <h2
            className={`mb-2 text-xs font-semibold uppercase tracking-wide ${
              g.tone === "danger"
                ? "text-red-500"
                : g.tone === "warn"
                  ? "text-amber-500"
                  : "text-zinc-500"
            }`}
          >
            {g.title} · {g.tasks.length}
          </h2>
          <div className="divide-y divide-zinc-100 overflow-hidden rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
            {g.tasks.map((t) => (
              <div key={t.id} className="flex items-center gap-3 px-3 py-2.5">
                <TaskDoneButton taskId={t.id} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{t.title}</p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                    <Link
                      href={`/projects/${t.project.id}`}
                      className="rounded px-1.5 py-0.5 text-[10px] font-bold text-white"
                      style={{ backgroundColor: t.project.color }}
                    >
                      #{t.project.code}
                    </Link>
                    <PriorityBadge priority={t.priority} />
                    <DueBadge dueDate={t.dueDate} />
                    <LabelChips labels={t.labels} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}

      {tasks.length === 0 && (
        <p className="py-16 text-center text-sm text-zinc-400">
          🎉 Không có việc nào đang chờ — thảnh thơi!
        </p>
      )}
    </main>
  );
}
