import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({
    url: process.env.DATABASE_URL ?? "file:./prisma/dev.db",
  }),
});

function daysFromNow(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  d.setHours(17, 0, 0, 0);
  return d;
}

async function main() {
  const password = "admin123";
  const hash = await bcrypt.hash(password, 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@local" },
    update: {},
    create: { name: "Quản trị viên", email: "admin@local", passwordHash: hash, role: "admin" },
  });
  const an = await prisma.user.upsert({
    where: { email: "an@local" },
    update: {},
    create: { name: "Nguyễn Văn An", email: "an@local", passwordHash: hash },
  });
  const tuan = await prisma.user.upsert({
    where: { email: "tuan@local" },
    update: {},
    create: { name: "Trần Anh Tuấn", email: "tuan@local", passwordHash: hash },
  });
  const linh = await prisma.user.upsert({
    where: { email: "linh@local" },
    update: {},
    create: { name: "Lê Thùy Linh", email: "linh@local", passwordHash: hash },
  });

  const existing = await prisma.project.count();
  if (existing > 0) {
    console.log("Đã có dữ liệu dự án — bỏ qua seed dự án mẫu.");
    return;
  }

  const his = await prisma.project.create({
    data: {
      code: "HIS",
      name: "Hệ thống quản lý bệnh viện",
      description: "Triển khai HIS cho bệnh viện tỉnh",
      color: "#0ea5e9",
      ragStatus: "amber",
      startDate: daysFromNow(-60),
      targetDate: daysFromNow(45),
      ownerId: admin.id,
      members: {
        create: [
          { userId: admin.id, role: "manager" },
          { userId: an.id },
          { userId: tuan.id },
        ],
      },
      milestones: {
        create: [
          { name: "Hoàn thành module tiếp đón", dueDate: daysFromNow(-10), done: true, sortOrder: 1 },
          { name: "UAT module viện phí", dueDate: daysFromNow(14), sortOrder: 2 },
          { name: "Go-live toàn viện", dueDate: daysFromNow(45), sortOrder: 3 },
        ],
      },
    },
  });

  const lis = await prisma.project.create({
    data: {
      code: "LIS",
      name: "Kết nối máy xét nghiệm",
      description: "Tích hợp LIS với các máy xét nghiệm mới",
      color: "#22c55e",
      ragStatus: "green",
      startDate: daysFromNow(-30),
      targetDate: daysFromNow(30),
      ownerId: admin.id,
      members: {
        create: [
          { userId: admin.id, role: "manager" },
          { userId: linh.id },
        ],
      },
      milestones: {
        create: [
          { name: "Kết nối 2 máy sinh hóa", dueDate: daysFromNow(7), sortOrder: 1 },
          { name: "Nghiệm thu", dueDate: daysFromNow(30), sortOrder: 2 },
        ],
      },
    },
  });

  const app = await prisma.project.create({
    data: {
      code: "APP",
      name: "App đặt lịch khám",
      description: "Ứng dụng di động cho bệnh nhân đặt lịch",
      color: "#a855f7",
      ragStatus: "red",
      startDate: daysFromNow(-90),
      targetDate: daysFromNow(10),
      ownerId: tuan.id,
      members: {
        create: [
          { userId: tuan.id, role: "manager" },
          { userId: an.id },
          { userId: linh.id },
        ],
      },
      milestones: {
        create: [
          { name: "Beta nội bộ", dueDate: daysFromNow(-5), done: true, sortOrder: 1 },
          { name: "Phát hành store", dueDate: daysFromNow(10), sortOrder: 2 },
        ],
      },
    },
  });

  const tasks: {
    projectId: string; title: string; status: string; priority?: string;
    assigneeId?: string; dueDate?: Date; labels?: string;
  }[] = [
    { projectId: his.id, title: "Sửa lỗi in phiếu thu viện phí", status: "in_progress", priority: "urgent", assigneeId: an.id, dueDate: daysFromNow(1), labels: "bug,viện phí" },
    { projectId: his.id, title: "Chuẩn hóa danh mục dịch vụ kỹ thuật", status: "todo", priority: "high", assigneeId: tuan.id, dueDate: daysFromNow(5), labels: "danh mục" },
    { projectId: his.id, title: "Đào tạo điều dưỡng khoa Nội", status: "todo", priority: "normal", assigneeId: admin.id, dueDate: daysFromNow(9), labels: "đào tạo" },
    { projectId: his.id, title: "Viết tài liệu HDSD module tiếp đón", status: "done", priority: "normal", assigneeId: an.id, dueDate: daysFromNow(-3) },
    { projectId: his.id, title: "Kiểm thử liên thông BHXH", status: "review", priority: "high", assigneeId: tuan.id, dueDate: daysFromNow(2), labels: "bhxh" },
    { projectId: his.id, title: "Tối ưu tốc độ màn hình kê đơn", status: "backlog", priority: "low", labels: "hiệu năng" },
    { projectId: lis.id, title: "Cấu hình driver máy AU-480", status: "in_progress", priority: "high", assigneeId: linh.id, dueDate: daysFromNow(3), labels: "thiết bị" },
    { projectId: lis.id, title: "Mapping mã xét nghiệm LOINC", status: "todo", priority: "normal", assigneeId: linh.id, dueDate: daysFromNow(6) },
    { projectId: lis.id, title: "Test truyền kết quả 2 chiều", status: "backlog", priority: "normal", dueDate: daysFromNow(12) },
    { projectId: app.id, title: "Sửa crash màn hình đăng ký khám", status: "in_progress", priority: "urgent", assigneeId: an.id, dueDate: daysFromNow(-2), labels: "bug" },
    { projectId: app.id, title: "Tích hợp thanh toán VNPay", status: "todo", priority: "urgent", assigneeId: tuan.id, dueDate: daysFromNow(4), labels: "thanh toán" },
    { projectId: app.id, title: "Hoàn thiện màn hình kết quả khám", status: "review", priority: "high", assigneeId: linh.id, dueDate: daysFromNow(1) },
    { projectId: app.id, title: "Chuẩn bị hồ sơ đưa lên App Store", status: "todo", priority: "high", assigneeId: tuan.id, dueDate: daysFromNow(7) },
    { projectId: app.id, title: "Thiết kế màn hình tra cứu đơn thuốc", status: "done", priority: "normal", assigneeId: linh.id },
  ];

  let order = 1;
  for (const t of tasks) {
    const task = await prisma.task.create({
      data: {
        ...t,
        creatorId: admin.id,
        sortOrder: order++,
        completedAt: t.status === "done" ? new Date() : null,
      },
    });
    await prisma.activity.create({
      data: {
        projectId: t.projectId,
        taskId: task.id,
        userId: admin.id,
        action: "task_created",
        detail: t.title,
      },
    });
  }

  console.log("Seed xong.");
  console.log("Tài khoản: admin@local / an@local / tuan@local / linh@local");
  console.log(`Mật khẩu chung (dev): ${password}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
