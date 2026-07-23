# Master Plan — Project Hub

> **Trạng thái:** ĐÃ THÔNG QUA (2026-07-24)
> Webservice quản lý danh mục dự án (portfolio) cho team, giám sát 5–10 dự án đồng thời.

## Quyết định đã chốt (người dùng phê duyệt)

| Hạng mục | Quyết định |
|---|---|
| Hướng đi | Tự build lõi + tích hợp open-source (ntfy/n8n về sau) |
| Tech stack | Next.js full-stack (App Router, TypeScript) + Prisma + PostgreSQL |
| Database dev | SQLite (máy dev chưa có PostgreSQL/Docker) — schema tương thích PostgreSQL, đổi provider khi deploy |
| Notification | Telegram bot (2 chiều) + Web Push qua PWA |
| Phạm vi MVP | Portfolio Dashboard + Task CRUD với quick-add + Kanban kéo-thả + Notify. Gantt/workload/report → phase sau |

## Mục tiêu sản phẩm

1. **Ít đánh máy**: quick-add 1 dòng có parser (`Fix login #HIS @tuan !cao :25/07`), template, kéo-thả, one-tap update.
2. **Trực quan**: dashboard đa dự án với RAG status (Red-Amber-Green), Kanban, progress bar.
3. **Phân loại rõ**: Project → Milestone → Task (status, priority, labels, assignee).
4. **Cả team dùng chung**: mọi thành viên xem/cập nhật, có activity feed.
5. **Mobile**: PWA cài lên điện thoại + thông báo Telegram/Web Push.
6. **Dễ mở rộng**: modular, REST API rõ ràng, webhooks để nối n8n/công cụ khác.

## Kiến trúc

```
project-hub/
├── _plans/               # Các bản plan đã thông qua (file này)
├── prisma/               # Schema + migrations + seed
├── src/
│   ├── app/              # Next.js App Router (pages + API routes)
│   │   ├── (auth)/       # login
│   │   ├── (app)/        # dashboard, projects/[id], kanban, my-tasks
│   │   └── api/          # REST endpoints + telegram webhook + push
│   ├── components/       # UI components
│   ├── lib/              # db, auth, quick-add parser, notify (telegram/push)
│   └── ...
└── public/               # PWA manifest, service worker, icons
```

- **Auth**: email + password (bcrypt), session cookie ký bằng JWT (jose). Đơn giản, đủ cho tool nội bộ.
- **Data layer**: Prisma. Status/priority dùng string constants (tương thích SQLite lẫn PostgreSQL).
- **Realtime chưa cần ở MVP** — refresh theo navigation + revalidate; nâng cấp SSE/websocket ở phase sau nếu cần.

## Data model (tóm tắt)

- `User` (name, email, passwordHash, role, telegramChatId?)
- `Project` (code, name, status: active/paused/done, ragStatus: green/amber/red, targetDate, color, ownerId)
- `ProjectMember` (projectId, userId, role)
- `Milestone` (projectId, name, dueDate, done)
- `Task` (projectId, title, status: backlog/todo/in_progress/review/done, priority: low/normal/high/urgent, assigneeId?, dueDate?, sortOrder, labels csv)
- `Activity` (projectId?, taskId?, userId, action, detail, createdAt)
- `PushSubscription` (userId, endpoint, keys)

## Lộ trình thực thi

| Phase | Nội dung | File plan | Trạng thái |
|---|---|---|---|
| 1 | Nền tảng: scaffold, DB schema, auth, layout, seed | `01-phase1-foundation.md` | ✅ 2026-07-24 |
| 2 | Lõi: Projects, Tasks, quick-add parser, Kanban kéo-thả | `02-phase2-core-features.md` | ✅ 2026-07-24 |
| 3 | Dashboard portfolio, Telegram bot, Web Push, PWA | `03-phase3-dashboard-notifications.md` | ✅ 2026-07-24 |
| 4+ (sau MVP) | Gantt, workload nhân sự, template dự án, webhooks/n8n, báo cáo | (chưa lập) | — |

Mỗi phase có tiêu chí nghiệm thu riêng trong file plan tương ứng. Thực thi tuần tự, xong phase nào đánh dấu ✅ phase đó.
