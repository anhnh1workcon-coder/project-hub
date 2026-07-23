# Phase 3 — Portfolio Dashboard, Telegram bot, Web Push, PWA

> Trạng thái: ĐÃ THÔNG QUA — thực thi tự động sau Phase 2

## Các bước

1. **Portfolio Dashboard (`/`)** → verify: nhìn 1 màn hình nắm được sức khỏe 5–10 dự án
   - Hàng stat: tổng dự án active, task quá hạn, task xong tuần này, thành viên quá tải
   - Grid card dự án: RAG status, progress bar (% task done), milestone gần nhất, task quá hạn
   - Danh sách "Cần chú ý": task quá hạn / sắp đến hạn toàn portfolio
2. **Telegram bot** → verify: nhận thông báo khi được giao task; `/done <id>` cập nhật được
   - `lib/telegram.ts` gọi Bot API bằng fetch (không thêm dependency)
   - Script `npm run bot` chạy long-polling (dev, không cần public URL); route webhook sẵn cho production
   - Lệnh: `/start <mã liên kết>` (liên kết tài khoản), `/tasks` (việc của tôi), `/done <taskId>`
   - Sự kiện gửi thông báo: giao task, task sắp đến hạn/quá hạn (cron check), đổi RAG status
   - Cấu hình qua `.env`: `TELEGRAM_BOT_TOKEN` (người dùng tự tạo bot qua @BotFather)
3. **PWA + Web Push** → verify: cài được lên điện thoại, nhận push khi được giao task
   - `manifest.json` + service worker + icons
   - Web Push (VAPID, thư viện `web-push`); nút bật thông báo trong trang Cài đặt
4. **Trang Cài đặt người dùng** → verify: đổi mật khẩu, liên kết Telegram, bật/tắt push

## Tiêu chí nghiệm thu Phase 3 (= nghiệm thu MVP) — ✅ ĐẠT (2026-07-24)
- [x] Dashboard tổng hợp đúng số liệu từ seed data (render 200 kèm dữ liệu, smoke test)
- [x] Telegram: code hoàn chỉnh — link tài khoản, /tasks, /done, nhắc hạn qua `/api/cron/remind`. Chưa test live vì cần người dùng tự tạo bot token qua @BotFather
- [x] PWA: manifest + service worker + icons; Web Push cần chạy `scripts/generate-vapid.ts` để kích hoạt
- [x] `npm run build` sạch, README đầy đủ hướng dẫn chạy + deploy PostgreSQL

Bổ sung ngoài plan (cần thiết cho vận hành): trang Cài đặt có mục quản trị thêm thành viên mới (chỉ admin).
