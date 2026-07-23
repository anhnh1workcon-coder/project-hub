import { priorityInfo, ragInfo, PROJECT_STATUSES } from "@/lib/constants";
import { isOverdue, relativeDueLabel, daysUntil } from "@/lib/dates";

export function RagBadge({ rag, size = "md" }: { rag: string; size?: "sm" | "md" }) {
  const info = ragInfo(rag);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ${
        size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs"
      }`}
      style={{ backgroundColor: `${info.color}1a`, color: info.color }}
    >
      <span className="size-1.5 rounded-full" style={{ backgroundColor: info.color }} />
      {info.label}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: string }) {
  const info = priorityInfo(priority);
  return (
    <span
      className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-semibold"
      style={{ backgroundColor: `${info.color}1a`, color: info.color }}
    >
      {info.label}
    </span>
  );
}

export function ProjectStatusBadge({ status }: { status: string }) {
  const info = PROJECT_STATUSES.find((s) => s.key === status) ?? PROJECT_STATUSES[0];
  return (
    <span
      className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium"
      style={{ backgroundColor: `${info.color}1a`, color: info.color }}
    >
      {info.label}
    </span>
  );
}

export function DueBadge({
  dueDate,
  done,
}: {
  dueDate: Date | null;
  done?: boolean;
}) {
  if (!dueDate) return null;
  const overdue = isOverdue(dueDate, done ? new Date() : null);
  const soon = !overdue && !done && daysUntil(dueDate) <= 2;
  return (
    <span
      className={`inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-medium ${
        overdue
          ? "bg-red-500/10 text-red-500"
          : soon
            ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
            : "bg-zinc-500/10 text-zinc-500"
      }`}
    >
      {relativeDueLabel(dueDate)}
    </span>
  );
}

export function LabelChips({ labels }: { labels: string }) {
  const items = labels.split(",").map((l) => l.trim()).filter(Boolean);
  if (!items.length) return null;
  return (
    <span className="flex flex-wrap gap-1">
      {items.map((l) => (
        <span
          key={l}
          className="rounded bg-zinc-500/10 px-1.5 py-0.5 text-[10px] text-zinc-500 dark:text-zinc-400"
        >
          {l}
        </span>
      ))}
    </span>
  );
}

export function ProgressBar({ percent, color }: { percent: number; color?: string }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
      <div
        className="h-full rounded-full transition-all"
        style={{ width: `${percent}%`, backgroundColor: color ?? "#6366f1" }}
      />
    </div>
  );
}
