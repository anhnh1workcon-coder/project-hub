// Sinh icon PWA từ SVG — chạy: npx tsx scripts/make-icons.ts
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512">
  <rect width="512" height="512" rx="110" fill="#6366f1"/>
  <rect x="96" y="128" width="96" height="256" rx="20" fill="#ffffff" opacity="0.95"/>
  <rect x="208" y="128" width="96" height="176" rx="20" fill="#ffffff" opacity="0.75"/>
  <rect x="320" y="128" width="96" height="216" rx="20" fill="#ffffff" opacity="0.55"/>
</svg>`;

async function main() {
  mkdirSync("public", { recursive: true });
  const buf = Buffer.from(svg);
  await sharp(buf).resize(192, 192).png().toFile("public/icon-192.png");
  await sharp(buf).resize(512, 512).png().toFile("public/icon-512.png");
  console.log("Đã tạo public/icon-192.png và public/icon-512.png");
}

main();
