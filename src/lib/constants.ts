// Hằng số trạng thái dùng chung — lưu DB dưới dạng String để tương thích SQLite/PostgreSQL

export const TASK_STATUSES = [
  { key: "backlog", label: "Backlog", color: "#94a3b8" },
  { key: "todo", label: "Cần làm", color: "#3b82f6" },
  { key: "in_progress", label: "Đang làm", color: "#f59e0b" },
  { key: "review", label: "Review", color: "#a855f7" },
  { key: "done", label: "Xong", color: "#22c55e" },
] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number]["key"];

export const TASK_PRIORITIES = [
  { key: "low", label: "Thấp", color: "#94a3b8", aliases: ["thap", "low"] },
  { key: "normal", label: "Thường", color: "#3b82f6", aliases: ["thuong", "normal", "tb"] },
  { key: "high", label: "Cao", color: "#f59e0b", aliases: ["cao", "high"] },
  { key: "urgent", label: "Gấp", color: "#ef4444", aliases: ["gap", "urgent", "p1"] },
] as const;

export type TaskPriority = (typeof TASK_PRIORITIES)[number]["key"];

export const RAG_STATUSES = [
  { key: "green", label: "Ổn định", color: "#22c55e" },
  { key: "amber", label: "Cần chú ý", color: "#f59e0b" },
  { key: "red", label: "Rủi ro", color: "#ef4444" },
] as const;

export const PROJECT_STATUSES = [
  { key: "active", label: "Đang chạy", color: "#22c55e" },
  { key: "paused", label: "Tạm dừng", color: "#94a3b8" },
  { key: "done", label: "Hoàn thành", color: "#3b82f6" },
] as const;

export const PROJECT_COLORS = [
  "#6366f1", "#0ea5e9", "#14b8a6", "#22c55e", "#f59e0b",
  "#ef4444", "#ec4899", "#a855f7", "#64748b", "#84cc16",
];

export function statusLabel(key: string) {
  return TASK_STATUSES.find((s) => s.key === key)?.label ?? key;
}

export function priorityInfo(key: string) {
  return TASK_PRIORITIES.find((p) => p.key === key) ?? TASK_PRIORITIES[1];
}

export function ragInfo(key: string) {
  return RAG_STATUSES.find((r) => r.key === key) ?? RAG_STATUSES[0];
}
