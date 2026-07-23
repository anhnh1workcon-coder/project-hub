"use client";

import { useEffect, useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  useDroppable,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { TASK_STATUSES } from "@/lib/constants";
import { moveTask } from "@/lib/task-actions";
import { PriorityBadge, DueBadge, LabelChips } from "./badges";
import { Avatar } from "./avatar";
import { TaskDetailModal, type TaskLike } from "./task-detail-modal";

export interface KanbanTask extends TaskLike {
  sortOrder: number;
  assignee: { id: string; name: string } | null;
}

type User = { id: string; name: string };

function TaskCard({
  task,
  onOpen,
  overlay,
}: {
  task: KanbanTask;
  onOpen?: (t: KanbanTask) => void;
  overlay?: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: task.id, disabled: overlay });

  return (
    <div
      ref={overlay ? undefined : setNodeRef}
      style={
        overlay
          ? undefined
          : { transform: CSS.Transform.toString(transform), transition }
      }
      {...(overlay ? {} : attributes)}
      {...(overlay ? {} : listeners)}
      onClick={() => onOpen?.(task)}
      className={`cursor-grab rounded-xl border border-zinc-200 bg-white p-3 shadow-sm transition hover:border-indigo-300 active:cursor-grabbing dark:border-zinc-800 dark:bg-zinc-900 ${
        isDragging ? "opacity-40" : ""
      } ${overlay ? "rotate-2 shadow-lg" : ""}`}
    >
      <div className="mb-1.5 flex items-start justify-between gap-2">
        <p className="text-sm font-medium leading-snug">{task.title}</p>
        {task.assignee && <Avatar name={task.assignee.name} size={22} />}
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[10px] font-medium text-zinc-400">#{task.id}</span>
        <PriorityBadge priority={task.priority} />
        <DueBadge dueDate={task.dueDate} done={task.status === "done"} />
        <LabelChips labels={task.labels} />
      </div>
    </div>
  );
}

function Column({
  status,
  label,
  color,
  tasks,
  onOpen,
}: {
  status: string;
  label: string;
  color: string;
  tasks: KanbanTask[];
  onOpen: (t: KanbanTask) => void;
}) {
  const { setNodeRef } = useDroppable({ id: `col:${status}` });

  return (
    <div className="flex w-64 shrink-0 flex-col rounded-xl bg-zinc-100/70 dark:bg-zinc-900/50">
      <div className="flex items-center gap-2 px-3 py-2.5">
        <span className="size-2 rounded-full" style={{ backgroundColor: color }} />
        <span className="text-xs font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
          {label}
        </span>
        <span className="ml-auto rounded-full bg-zinc-200 px-1.5 text-[11px] font-medium text-zinc-500 dark:bg-zinc-800">
          {tasks.length}
        </span>
      </div>
      <SortableContext
        items={tasks.map((t) => t.id)}
        strategy={verticalListSortingStrategy}
      >
        <div ref={setNodeRef} className="flex min-h-24 flex-1 flex-col gap-2 p-2 pt-0">
          {tasks.map((t) => (
            <TaskCard key={t.id} task={t} onOpen={onOpen} />
          ))}
        </div>
      </SortableContext>
    </div>
  );
}

export function KanbanBoard({
  tasks: serverTasks,
  users,
}: {
  tasks: KanbanTask[];
  users: User[];
}) {
  const [tasks, setTasks] = useState(serverTasks);
  const [activeTask, setActiveTask] = useState<KanbanTask | null>(null);
  const [openTask, setOpenTask] = useState<KanbanTask | null>(null);

  // Đồng bộ khi server revalidate
  useEffect(() => setTasks(serverTasks), [serverTasks]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } })
  );

  const byColumn = useMemo(() => {
    const map = new Map<string, KanbanTask[]>();
    for (const s of TASK_STATUSES) map.set(s.key, []);
    for (const t of [...tasks].sort((a, b) => a.sortOrder - b.sortOrder)) {
      map.get(t.status)?.push(t);
    }
    return map;
  }, [tasks]);

  function findColumn(id: number | string): string | undefined {
    if (typeof id === "string" && id.startsWith("col:")) return id.slice(4);
    return tasks.find((t) => t.id === id)?.status;
  }

  function handleDragStart(e: DragStartEvent) {
    setActiveTask(tasks.find((t) => t.id === e.active.id) ?? null);
  }

  function handleDragOver(e: DragOverEvent) {
    const { active, over } = e;
    if (!over) return;
    const from = findColumn(active.id);
    const to = findColumn(over.id);
    if (!from || !to || from === to) return;
    // Chuyển cột ngay khi kéo qua (optimistic)
    setTasks((prev) =>
      prev.map((t) => (t.id === active.id ? { ...t, status: to } : t))
    );
  }

  function handleDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    setActiveTask(null);
    if (!over) return;

    const column = findColumn(over.id) ?? findColumn(active.id);
    if (!column) return;

    const colTasks = byColumn.get(column) ?? [];
    const oldIndex = colTasks.findIndex((t) => t.id === active.id);
    const newIndex =
      typeof over.id === "number"
        ? colTasks.findIndex((t) => t.id === over.id)
        : colTasks.length - 1;

    const reordered =
      oldIndex >= 0 && newIndex >= 0
        ? arrayMove(colTasks, oldIndex, Math.max(newIndex, 0))
        : colTasks;

    const idx = reordered.findIndex((t) => t.id === active.id);
    if (idx < 0) return;
    const prev = reordered[idx - 1]?.sortOrder;
    const next = reordered[idx + 1]?.sortOrder;
    const sortOrder =
      prev !== undefined && next !== undefined
        ? (prev + next) / 2
        : prev !== undefined
          ? prev + 1
          : next !== undefined
            ? next - 1
            : 1;

    setTasks((ts) =>
      ts.map((t) =>
        t.id === active.id ? { ...t, status: column, sortOrder } : t
      )
    );
    void moveTask(Number(active.id), column, sortOrder);
  }

  return (
    <>
      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-3 overflow-x-auto pb-4">
          {TASK_STATUSES.map((s) => (
            <Column
              key={s.key}
              status={s.key}
              label={s.label}
              color={s.color}
              tasks={byColumn.get(s.key) ?? []}
              onOpen={setOpenTask}
            />
          ))}
        </div>
        <DragOverlay>
          {activeTask && <TaskCard task={activeTask} overlay />}
        </DragOverlay>
      </DndContext>

      {openTask && (
        <TaskDetailModal
          task={openTask}
          users={users}
          open
          onClose={() => setOpenTask(null)}
        />
      )}
    </>
  );
}
