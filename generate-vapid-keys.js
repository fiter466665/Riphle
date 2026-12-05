// ═══════════════════════════════════════════════════════
// generate-vapid-keys.js — يولّد زوج مفاتيح VAPID (مرة واحدة فقط)
// الاستخدام: npm install ثم node scripts/generate-vapid-keys.js
//
// بعد التشغيل، انسخ الناتج لمتغيرات بيئة Netlify (Site settings →
// Environment variables) بالضبط بهذي الأسماء:
//   VAPID_PUBLIC_KEY
//   VAPID_PRIVATE_KEY
//   VAPID_SUBJECT  = mailto:storenextor@gmail.com  (أو رابط موقعك)
//
// ⚠️ لا تشغّل هذا السكربت أكثر من مرة بعد ما تنشر — كل تشغيل يولّد زوج
// جديد مختلف تماماً، ولو غيّرت المفتاح بعد ما اشترك عملاء فعليون بالإشعارات،
// اشتراكاتهم القديمة تصير غير صالحة ويحتاجون يفعّلون الإشعارات من جديد.
// ═══════════════════════════════════════════════════════
const webpush = require('web-push');

const keys = webpush.generateVAPIDKeys();

console.log('\n✅ تم توليد مفاتيح VAPID جديدة — أضفها لمتغيرات بيئة Netlify:\n');
console.log('VAPID_PUBLIC_KEY=' + keys.publicKey);
console.log('VAPID_PRIVATE_KEY=' + keys.privateKey);
console.log('VAPID_SUBJECT=mailto:storenextor@gmail.com');
console.log('\n⚠️ لا تشارك VAPID_PRIVATE_KEY مع أحد ولا ترفعه لأي مكان عام (Git، إلخ).\n');
