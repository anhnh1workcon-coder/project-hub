"use client";

import { useEffect, useState } from "react";
import { Bell, BellOff } from "lucide-react";
import { btnPrimary, btnGhost } from "./modal";

function urlBase64ToUint8Array(base64: string) {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const b64 = (base64 + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(b64);
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

type State = "loading" | "unsupported" | "no-key" | "off" | "on";

export function PushToggle() {
  const [state, setState] = useState<State>("loading");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
        setState("unsupported");
        return;
      }
      const { key } = await fetch("/api/push/key").then((r) => r.json());
      if (!key) {
        setState("no-key");
        return;
      }
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      setState(sub ? "on" : "off");
    })().catch(() => setState("unsupported"));
  }, []);

  async function enable() {
    setError(null);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setError("Bạn đã chặn thông báo — mở cài đặt trình duyệt để cho phép.");
        return;
      }
      const { key } = await fetch("/api/push/key").then((r) => r.json());
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(key),
      });
      await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sub.toJSON()),
      });
      setState("on");
    } catch {
      setError("Không bật được thông báo. Lưu ý: cần HTTPS (hoặc localhost).");
    }
  }

  async function disable() {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (sub) {
      await fetch("/api/push/subscribe", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ endpoint: sub.endpoint }),
      });
      await sub.unsubscribe();
    }
    setState("off");
  }

  if (state === "loading") return <p className="text-sm text-zinc-400">Đang kiểm tra…</p>;
  if (state === "unsupported")
    return <p className="text-sm text-zinc-400">Trình duyệt này không hỗ trợ Web Push.</p>;
  if (state === "no-key")
    return (
      <p className="text-sm text-zinc-400">
        Chưa cấu hình VAPID keys — chạy <code>npx tsx scripts/generate-vapid.ts</code> và điền vào .env.
      </p>
    );

  return (
    <div className="space-y-2">
      {state === "on" ? (
        <button onClick={disable} className={`${btnGhost} flex items-center gap-2 border border-zinc-300 dark:border-zinc-700`}>
          <BellOff className="size-4" /> Tắt thông báo trên thiết bị này
        </button>
      ) : (
        <button onClick={enable} className={`${btnPrimary} flex items-center gap-2`}>
          <Bell className="size-4" /> Bật thông báo trên thiết bị này
        </button>
      )}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
