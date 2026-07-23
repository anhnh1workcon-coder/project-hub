# Phase 1 — Nền tảng (Foundation)

> Trạng thái: ĐÃ THÔNG QUA — thực thi tự động

## Các bước

1. **Scaffold Next.js** → verify: `npm run build` chạy được
   - `create-next-app` (TypeScript, Tailwind, App Router, src dir, không ESLint config phức tạp)
   - Khởi tạo git repo, commit đầu tiên
2. **Prisma + SQLite** → verify: `prisma migrate dev` tạo DB thành công
   - Schema đầy đủ theo master plan (User, Project, ProjectMember, Milestone, Task, Activity, PushSubscription)
   - Status/priority là String + hằng số TS (tương thích PostgreSQL sau này)
3. **Auth** → verify: login/logout hoạt động, route được bảo vệ
   - `lib/auth.ts`: hash bcrypt, session JWT cookie (jose), helper `getCurrentUser()`
   - Trang `/login`, middleware chặn route chưa đăng nhập
4. **Layout khung app** → verify: điều hướng được giữa các trang
   - Sidebar: Dashboard / Dự án / Việc của tôi; responsive mobile (bottom nav)
   - Dark-mode friendly, tiếng Việt
5. **Seed data** → verify: `prisma db seed` tạo admin + 3 dự án mẫu + tasks mẫu
   - Admin mặc định: `admin@local` / mật khẩu in ra console khi seed

## Tiêu chí nghiệm thu Phase 1 — ✅ ĐẠT (2026-07-24)
- [x] `npm run build` không lỗi (Next 16.2.11, Turbopack)
- [x] Đăng nhập bằng tài khoản seed, thấy layout app (smoke test HTTP 200 + redirect 307 khi chưa đăng nhập)
- [x] DB có dữ liệu mẫu (4 user, 3 dự án, 14 task, milestones)

Ghi chú thực tế: máy dev không có PostgreSQL/Docker → dùng Prisma 7 + adapter better-sqlite3; không dùng middleware/proxy — guard auth tại layout `(app)`.
