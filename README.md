# Project Hub

Webservice quản lý & giám sát danh mục dự án (5–10 dự án) cho team — thiết kế theo triết lý **ít gõ phím**: quick-add 1 dòng, kéo-thả, one-tap, thông báo 2 chiều qua Telegram.

> Các bản plan phát triển nằm trong [`_plans/`](./_plans/) — bắt đầu từ `00-master-plan.md`.

## Tính năng (MVP)

- **Portfolio Dashboard** — sức khỏe mọi dự án trên 1 màn hình: RAG status (Ổn định / Cần chú ý / Rủi ro), % hoàn thành, task quá hạn, danh sách "Cần chú ý" toàn portfolio.
- **Quick-add task 1 dòng** — `Sửa lỗi in phiếu #HIS @tuan !gap :mai +bug`
  - `#HIS` dự án · `@tuan` người nhận (không dấu) · `!thap|!thuong|!cao|!gap` ưu tiên · `:homnay :mai :t2..:t7 :cn :+3 :25/07` hạn · `+nhãn`
- **Kanban kéo-thả** (5 cột: Backlog → Cần làm → Đang làm → Review → Xong), hỗ trợ cảm ứng mobile.
- **Việc của tôi** — nhóm theo Quá hạn / Hôm nay / Tuần này, đánh dấu xong bằng 1 chạm.
- **Milestones + Activity feed** cho từng dự án.
- **Telegram bot 2 chiều** — nhận thông báo khi được giao việc; `/tasks` xem việc, `/done 12` chốt việc ngay trong chat.
- **PWA + Web Push** — cài lên điện thoại như app, nhận thông báo đẩy.

## Chạy dự án (dev)

```bash
npm install
npx prisma migrate dev   # tạo DB SQLite + generate client
npm run seed             # dữ liệu mẫu
npm run dev              # http://localhost:3000
```

Tài khoản mẫu: `admin@local` / `an@local` / `tuan@local` / `linh@local` — mật khẩu `admin123`.

Kiểm tra: `npm test` (unit test parser) · `npm run build`.

## Telegram bot

1. Chat với **@BotFather** → `/newbot` → lấy token, điền `TELEGRAM_BOT_TOKEN` vào `.env`.
2. Dev (không cần public URL): `npm run bot` (long-polling).
3. Mỗi thành viên: vào **Cài đặt → Tạo mã liên kết Telegram** → gửi `/start <mã>` cho bot.
4. Production (có HTTPS): thay polling bằng webhook:
   `https://api.telegram.org/bot<TOKEN>/setWebhook?url=<APP_URL>/api/telegram&secret_token=<TELEGRAM_WEBHOOK_SECRET>`

**Nhắc việc đến hạn hằng ngày**: gọi `GET /api/cron/remind?key=<CRON_SECRET>` bằng Task Scheduler / cron / n8n (VD 8h sáng).

## Web Push (thông báo trình duyệt/điện thoại)

```bash
npx tsx scripts/generate-vapid.ts   # copy 2 keys vào .env rồi restart
```

Vào **Cài đặt → Bật thông báo trên thiết bị này**. Trên điện thoại: mở web → "Thêm vào màn hình chính" (cần HTTPS khi deploy).

## Deploy production (chuyển sang PostgreSQL)

1. `npm install @prisma/adapter-pg`
2. `prisma/schema.prisma`: đổi `provider = "sqlite"` → `"postgresql"`
3. `src/lib/db.ts` (và `prisma/seed.ts`): thay `PrismaBetterSqlite3` bằng `PrismaPg` từ `@prisma/adapter-pg`
4. `.env`: `DATABASE_URL="postgresql://user:pass@host:5432/projecthub"`
5. `npx prisma migrate dev --name init-postgres` (schema dùng String thay enum nên tương thích sẵn)
6. Đổi `AUTH_SECRET` thành giá trị ngẫu nhiên, đặt `NEXT_PUBLIC_APP_URL` đúng domain.

## Kiến trúc & mở rộng

- Next.js 16 (App Router, Turbopack) + React 19 + Tailwind 4 — full-stack 1 codebase.
- Prisma 7 + SQLite (dev) / PostgreSQL (prod). Trạng thái dùng String constants (`src/lib/constants.ts`).
- Server Actions cho mọi mutation (`src/lib/*-actions.ts`); API routes cho webhook/push/cron.
- Thông báo hợp nhất qua `src/lib/notify.ts` (Telegram + Web Push) — thêm kênh mới (Zalo, email) chỉ cần mở rộng file này.
- Tích hợp ngoài: gọi các API route hoặc dùng n8n; dữ liệu SQLite/PostgreSQL đọc được từ Metabase/Grafana.

Lộ trình sau MVP (xem `_plans/00-master-plan.md`): Gantt timeline, workload nhân sự, template dự án, webhooks sự kiện, báo cáo tuần tự động.
