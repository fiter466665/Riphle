/**
 * scripts/set-super-admin.js
 *
 * ⚠️ شغّل هذا السكربت مرة واحدة قبل نشر firestore.rules الجديد ⚠️
 *
 * الهدف: نقل هوية السوبر أدمن من بريد مكتوب صراحة داخل firestore.rules
 * (كان يعني إن أي حد يقدر يقرأ بريدك من القواعد العامة) إلى custom claim
 * على حساب Firebase Auth الخاص بك — مو مكتوب بأي مكان يقدر يقرأه حد ثاني.
 *
 * كيف تشغله:
 *   1. تأكد عندك ملف مفتاح service account (Project Settings > Service Accounts
 *      > Generate new private key) واحفظه محلياً باسم مثلاً serviceAccount.json
 *      (لا ترفعه لأي مكان — هو موجود أصلاً بـ .gitignore).
 *   2. GOOGLE_APPLICATION_CREDENTIALS=./serviceAccount.json node scripts/set-super-admin.js fiter2729@gmail.com
 *   3. سجل خروج ودخول من جديد بالأدمن بانل (أو استخدم user.getIdToken(true))
 *      حتى ياخذ الـ ID token الجديد الـ claim المضاف.
 *   4. بعدها فقط انشر firestore.rules الجديد. لو نشرته قبل ما تشغل هذا
 *      السكربت، ما راح يقدر أي حد يدخل كسوبر أدمن (حتى انت).
 */

const admin = require('firebase-admin');

const email = process.argv[2];
if (!email) {
  console.error('الاستخدام: node scripts/set-super-admin.js <email>');
  process.exit(1);
}

admin.initializeApp({
  credential: admin.credential.applicationDefault(),
});

async function main() {
  const user = await admin.auth().getUserByEmail(email);

  // نحافظ على أي claims موجودة سابقاً ونضيف super_admin فقط
  const existingClaims = user.customClaims || {};
  await admin.auth().setCustomUserClaims(user.uid, {
    ...existingClaims,
    super_admin: true,
  });

  console.log(`✅ تم منح super_admin للمستخدم ${email} (uid: ${user.uid})`);
  console.log('⚠️  سجل خروج ودخول من جديد بالأدمن بانل حتى يفعّل الـ claim.');
  process.exit(0);
}

main().catch((err) => {
  console.error('❌ فشل السكربت:', err.message);
  process.exit(1);
});
