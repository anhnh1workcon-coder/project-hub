// Sinh cặp khóa VAPID cho Web Push — chạy: npx tsx scripts/generate-vapid.ts
// rồi copy 2 giá trị vào .env
import webpush from "web-push";

const keys = webpush.generateVAPIDKeys();
console.log(`VAPID_PUBLIC_KEY="${keys.publicKey}"`);
console.log(`VAPID_PRIVATE_KEY="${keys.privateKey}"`);
