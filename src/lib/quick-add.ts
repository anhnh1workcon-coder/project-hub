// Quick-add parser — tạo task từ 1 dòng, tối thiểu gõ phím.
// Cú pháp: Tiêu đề task #MÃDỰÁN @tênngười !độưutiên :hạn +nhãn
// Ví dụ:   "Sửa lỗi in phiếu thu #HIS @tuan !gap :mai +bug"
//   #HIS   → dự án có code HIS
//   @tuan  → người được giao (tìm theo tên/email, không dấu)
//   !gap   → priority (thap|thuong|cao|gap hoặc low|normal|high|urgent)
//   :mai   → hạn (homnay|mai|t2..t7|cn|+N|dd/mm|dd/mm/yyyy)
//   +bug   → nhãn (nhiều nhãn được)

import { TASK_PRIORITIES, type TaskPriority } from "./constants";

export interface QuickAddParse {
  title: string;
  projectCode?: string;
  assigneeQuery?: string;
  priority?: TaskPriority;
  dueDate?: Date;
  labels: string[];
}

/** Bỏ dấu tiếng Việt + lowercase để so khớp dễ dãi */
export function normalize(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();
}

const WEEKDAYS: Record<string, number> = {
  cn: 0, t2: 1, t3: 2, t4: 3, t5: 4, t6: 5, t7: 6,
};

function parseDueToken(raw: string, now: Date): Date | undefined {
  const token = normalize(raw);
  const base = new Date(now);
  base.setHours(17, 0, 0, 0);

  const plusDays = (n: number) => {
    const d = new Date(base);
    d.setDate(d.getDate() + n);
    return d;
  };

  if (token === "homnay" || token === "today") return plusDays(0);
  if (token === "mai" || token === "ngaymai" || token === "tomorrow") return plusDays(1);

  if (token in WEEKDAYS) {
    // Ngày trong tuần kế tiếp (nếu hôm nay đúng thứ đó thì lấy hôm nay)
    const target = WEEKDAYS[token];
    const diff = (target - now.getDay() + 7) % 7;
    return plusDays(diff);
  }

  const plus = token.match(/^\+(\d{1,3})$/);
  if (plus) return plusDays(parseInt(plus[1], 10));

  const dm = token.match(/^(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))?$/);
  if (dm) {
    const day = parseInt(dm[1], 10);
    const month = parseInt(dm[2], 10) - 1;
    let year = dm[3] ? parseInt(dm[3], 10) : now.getFullYear();
    if (year < 100) year += 2000;
    const d = new Date(year, month, day, 17, 0, 0, 0);
    if (d.getDate() !== day || d.getMonth() !== month) return undefined; // ngày không hợp lệ
    // Không có năm và ngày đã qua → hiểu là năm sau
    if (!dm[3] && d.getTime() < new Date(now).setHours(0, 0, 0, 0)) {
      d.setFullYear(year + 1);
    }
    return d;
  }

  return undefined;
}

function parsePriorityToken(raw: string): TaskPriority | undefined {
  const token = normalize(raw);
  for (const p of TASK_PRIORITIES) {
    if (p.key === token || (p.aliases as readonly string[]).includes(token)) {
      return p.key;
    }
  }
  return undefined;
}

export function parseQuickAdd(input: string, now = new Date()): QuickAddParse {
  const result: QuickAddParse = { title: "", labels: [] };
  const titleParts: string[] = [];

  for (const token of input.trim().split(/\s+/)) {
    if (token.length > 1 && token.startsWith("#")) {
      result.projectCode = token.slice(1);
    } else if (token.length > 1 && token.startsWith("@")) {
      result.assigneeQuery = token.slice(1);
    } else if (token.length > 1 && token.startsWith("!")) {
      const p = parsePriorityToken(token.slice(1));
      if (p) result.priority = p;
      else titleParts.push(token);
    } else if (token.length > 1 && token.startsWith(":")) {
      const d = parseDueToken(token.slice(1), now);
      if (d) result.dueDate = d;
      else titleParts.push(token);
    } else if (token.length > 1 && token.startsWith("+")) {
      result.labels.push(token.slice(1));
    } else {
      titleParts.push(token);
    }
  }

  result.title = titleParts.join(" ").trim();
  return result;
}
