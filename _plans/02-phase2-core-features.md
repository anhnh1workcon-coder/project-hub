# Phase 2 — Tính năng lõi (Projects, Tasks, Quick-add, Kanban)

> Trạng thái: ĐÃ THÔNG QUA — thực thi tự động sau Phase 1

## Các bước

1. **Danh sách & chi tiết Dự án** → verify: CRUD project qua UI
   - Trang `/projects`: card grid, mỗi card hiện RAG status, % done, deadline, thành viên
   - Trang `/projects/[id]`: tabs Kanban / Danh sách / Milestones / Hoạt động
   - Tạo/sửa dự án bằng dialog — chọn bằng dropdown/màu, tối thiểu gõ phím
2. **Task CRUD + Quick-add parser** → verify: unit test parser pass
   - `lib/quick-add.ts`: parse `Tiêu đề #projectCode @assignee !priority :due labels…`
     - `#HIS` → project theo code; `@tuan` → assignee theo tên/email prefix
     - `!thap|!cao|!gap|!thuong` (và low/high/urgent/normal) → priority
     - `:25/07`, `:mai`, `:t6` → dueDate
   - Ô quick-add đặt cố định trên header — gõ 1 dòng, Enter là xong
   - Task detail: sheet/dialog chỉnh sửa bằng select/tap
3. **Kanban kéo-thả** → verify: kéo card đổi cột → status lưu DB
   - 5 cột: Backlog / Cần làm / Đang làm / Review / Xong
   - dnd-kit, optimistic update, thứ tự (sortOrder) lưu lại
4. **Việc của tôi (`/my-tasks`)** → verify: hiện đúng task được giao, nhóm theo hạn
   - Nhóm: Quá hạn / Hôm nay / Tuần này / Sau này; 1 tap đánh dấu xong
5. **Activity feed** → verify: mọi thay đổi task/project ghi log, hiển thị ở tab Hoạt động

## Tiêu chí nghiệm thu Phase 2 — ✅ ĐẠT (2026-07-24)
- [x] Test parser quick-add pass (`npm test` — 11/11 tests)
- [x] Kéo-thả Kanban lưu đúng trạng thái (dnd-kit, optimistic update, sortOrder phân số)
- [x] Tạo task hoàn chỉnh chỉ bằng 1 dòng quick-add (server action `quickAddTask`)
