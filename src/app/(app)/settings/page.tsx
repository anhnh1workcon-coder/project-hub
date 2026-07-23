import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Avatar } from "@/components/avatar";
import { PushToggle } from "@/components/push-toggle";
import {
  ChangePasswordForm,
  TelegramLink,
  AddUserForm,
} from "@/components/settings-forms";

export const metadata = { title: "Cài đặt" };

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="mb-3 text-sm font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export default async function SettingsPage() {
  const user = (await getCurrentUser())!;
  const users =
    user.role === "admin"
      ? await prisma.user.findMany({
          select: { id: true, name: true, email: true, role: true, telegramChatId: true },
          orderBy: { name: "asc" },
        })
      : [];

  return (
    <main className="mx-auto w-full max-w-3xl space-y-4 p-4 md:p-6">
      <h1 className="text-xl font-bold">Cài đặt</h1>

      <Section title="Tài khoản">
        <div className="flex items-center gap-3">
          <Avatar name={user.name} size={40} />
          <div>
            <p className="text-sm font-semibold">{user.name}</p>
            <p className="text-xs text-zinc-500">
              {user.email} · {user.role === "admin" ? "Quản trị viên" : "Thành viên"}
            </p>
          </div>
        </div>
      </Section>

      <Section title="Thông báo đẩy (điện thoại / trình duyệt)">
        <p className="mb-3 text-xs text-zinc-500">
          Cài app lên điện thoại: mở trang này bằng trình duyệt → menu → “Thêm vào màn hình chính”.
          Sau đó bật thông báo bên dưới để nhận cảnh báo khi được giao việc.
        </p>
        <PushToggle />
      </Section>

      <Section title="Telegram">
        <p className="mb-3 text-xs text-zinc-500">
          Nhận thông báo và thao tác nhanh qua Telegram: /tasks xem việc, /done đánh dấu xong.
        </p>
        <TelegramLink linked={!!user.telegramChatId} />
      </Section>

      <Section title="Đổi mật khẩu">
        <ChangePasswordForm />
      </Section>

      {user.role === "admin" && (
        <Section title="Thành viên (quản trị)">
          <div className="mb-4 divide-y divide-zinc-100 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {users.map((u) => (
              <div key={u.id} className="flex items-center gap-3 px-3 py-2">
                <Avatar name={u.name} size={26} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{u.name}</p>
                  <p className="truncate text-xs text-zinc-500">{u.email}</p>
                </div>
                {u.role === "admin" && (
                  <span className="rounded bg-indigo-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-500">
                    admin
                  </span>
                )}
                {u.telegramChatId && (
                  <span className="rounded bg-sky-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-sky-500">
                    telegram
                  </span>
                )}
              </div>
            ))}
          </div>
          <AddUserForm />
        </Section>
      )}
    </main>
  );
}
