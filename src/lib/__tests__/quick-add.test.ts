import { describe, it, expect } from "vitest";
import { parseQuickAdd, normalize } from "../quick-add";

// Thứ Tư 22/07/2026, 10:00 sáng
const NOW = new Date(2026, 6, 22, 10, 0, 0);

describe("normalize", () => {
  it("bỏ dấu tiếng Việt", () => {
    expect(normalize("Tuấn")).toBe("tuan");
    expect(normalize("GẤP")).toBe("gap");
    expect(normalize("Đào tạo Điều dưỡng")).toBe("dao tao dieu duong");
  });
});

describe("parseQuickAdd", () => {
  it("chỉ có tiêu đề", () => {
    const r = parseQuickAdd("Viết tài liệu HDSD", NOW);
    expect(r.title).toBe("Viết tài liệu HDSD");
    expect(r.projectCode).toBeUndefined();
    expect(r.labels).toEqual([]);
  });

  it("cú pháp đầy đủ", () => {
    const r = parseQuickAdd("Sửa lỗi in phiếu #HIS @tuan !gap :mai +bug +vienphi", NOW);
    expect(r.title).toBe("Sửa lỗi in phiếu");
    expect(r.projectCode).toBe("HIS");
    expect(r.assigneeQuery).toBe("tuan");
    expect(r.priority).toBe("urgent");
    expect(r.dueDate?.getDate()).toBe(23);
    expect(r.labels).toEqual(["bug", "vienphi"]);
  });

  it("thứ tự token bất kỳ", () => {
    const r = parseQuickAdd("#LIS :t6 Cấu hình driver !cao", NOW);
    expect(r.title).toBe("Cấu hình driver");
    expect(r.projectCode).toBe("LIS");
    expect(r.priority).toBe("high");
    // t6 = thứ Sáu tuần này (NOW là thứ Tư 22/07) → 24/07
    expect(r.dueDate?.getDate()).toBe(24);
  });

  it("priority tiếng Việt có dấu và không dấu", () => {
    expect(parseQuickAdd("A !gấp", NOW).priority).toBe("urgent");
    expect(parseQuickAdd("A !cao", NOW).priority).toBe("high");
    expect(parseQuickAdd("A !thấp", NOW).priority).toBe("low");
    expect(parseQuickAdd("A !urgent", NOW).priority).toBe("urgent");
  });

  it("hạn dd/mm và dd/mm/yyyy", () => {
    const r1 = parseQuickAdd("A :25/07", NOW);
    expect(r1.dueDate?.getDate()).toBe(25);
    expect(r1.dueDate?.getMonth()).toBe(6);
    expect(r1.dueDate?.getFullYear()).toBe(2026);

    const r2 = parseQuickAdd("A :01/03/2027", NOW);
    expect(r2.dueDate?.getFullYear()).toBe(2027);
    expect(r2.dueDate?.getMonth()).toBe(2);
  });

  it("dd/mm đã qua trong năm → hiểu là năm sau", () => {
    const r = parseQuickAdd("A :05/01", NOW);
    expect(r.dueDate?.getFullYear()).toBe(2027);
  });

  it("hạn +N ngày và homnay", () => {
    expect(parseQuickAdd("A :+3", NOW).dueDate?.getDate()).toBe(25);
    expect(parseQuickAdd("A :homnay", NOW).dueDate?.getDate()).toBe(22);
  });

  it("chủ nhật (cn)", () => {
    // NOW thứ Tư 22/07 → CN kế tiếp là 26/07
    expect(parseQuickAdd("A :cn", NOW).dueDate?.getDate()).toBe(26);
  });

  it("token không hợp lệ giữ lại trong tiêu đề", () => {
    const r = parseQuickAdd("Họp lúc :99/99 với !ai_do", NOW);
    expect(r.title).toBe("Họp lúc :99/99 với !ai_do");
    expect(r.dueDate).toBeUndefined();
    expect(r.priority).toBeUndefined();
  });

  it("ngày không hợp lệ (31/02) bị từ chối", () => {
    expect(parseQuickAdd("A :31/02", NOW).dueDate).toBeUndefined();
  });
});
