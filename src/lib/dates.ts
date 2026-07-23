// Helper ngày tháng — định dạng Việt Nam, không phụ thuộc thư viện ngoài

export function formatDate(d: Date | null | undefined) {
  if (!d) return "—";
  return d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function formatDateShort(d: Date | null | undefined) {
  if (!d) return "—";
  return d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });
}

export function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function endOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}

export function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export function isOverdue(due: Date | null | undefined, doneAt?: Date | null) {
  if (!due || doneAt) return false;
  return due.getTime() < startOfDay(new Date()).getTime();
}

export function daysUntil(due: Date) {
  const ms = startOfDay(due).getTime() - startOfDay(new Date()).getTime();
  return Math.round(ms / 86_400_000);
}

/** "vừa xong", "5 phút trước", "2 giờ trước", "3 ngày trước", "25/07" */
export function timeAgo(d: Date) {
  const s = Math.floor((Date.now() - d.getTime()) / 1000);
  if (s < 60) return "vừa xong";
  if (s < 3600) return `${Math.floor(s / 60)} phút trước`;
  if (s < 86400) return `${Math.floor(s / 3600)} giờ trước`;
  if (s < 7 * 86400) return `${Math.floor(s / 86400)} ngày trước`;
  return formatDateShort(d);
}

/** Nhãn tương đối: "Hôm nay", "Ngày mai", "Quá hạn 3 ngày", "25/07" */
export function relativeDueLabel(due: Date | null | undefined) {
  if (!due) return "";
  const d = daysUntil(due);
  if (d < 0) return `Quá hạn ${-d} ngày`;
  if (d === 0) return "Hôm nay";
  if (d === 1) return "Ngày mai";
  if (d <= 7) return `Còn ${d} ngày`;
  return formatDateShort(due);
}
