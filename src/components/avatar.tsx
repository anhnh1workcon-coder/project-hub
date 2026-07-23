const COLORS = [
  "#6366f1", "#0ea5e9", "#14b8a6", "#22c55e", "#f59e0b",
  "#ef4444", "#ec4899", "#a855f7", "#64748b", "#84cc16",
];

function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  const last = parts[parts.length - 1]?.[0] ?? "";
  const first = parts.length > 1 ? parts[0][0] : "";
  return (first + last).toUpperCase();
}

function colorFor(name: string) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 997;
  return COLORS[h % COLORS.length];
}

export function Avatar({
  name,
  size = 28,
  title,
}: {
  name: string;
  size?: number;
  title?: string;
}) {
  return (
    <span
      title={title ?? name}
      className="inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        backgroundColor: colorFor(name),
      }}
    >
      {initials(name)}
    </span>
  );
}
