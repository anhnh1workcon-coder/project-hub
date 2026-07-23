import { defineConfig } from "prisma/config";

// Prisma 7 không tự đọc .env — nạp thủ công (Node >= 21 có sẵn loadEnvFile)
try {
  process.loadEnvFile();
} catch {
  // .env chưa tồn tại — dùng giá trị mặc định bên dưới
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: process.env.DATABASE_URL ?? "file:./prisma/dev.db",
  },
  migrations: {
    path: "prisma/migrations",
    seed: "npx tsx prisma/seed.ts",
  },
});
