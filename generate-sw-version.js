/**
 * scripts/generate-sw-version.js
 *
 * يشتغل تلقائياً أثناء البناء على Netlify (قبل النشر — عبر [build].command
 * بملف netlify.toml). يستبدل قيمة CACHE_NAME داخل sw.js بمعرّف فريد لكل
 * نشرة (commit hash من Netlify عبر COMMIT_REF، أو timestamp كبديل محلياً)
 * بدل رقم ثابت (nextor-v2) كان يُنسى تحديثه يدوياً أحياناً، فيبقى المستخدمون
 * على نسخة كاش قديمة بعد كل تحديث فعلي للموقع.
 *
 * لا حاجة لتشغيله يدوياً — Netlify يشغّله تلقائياً بكل عملية نشر.
 * لو تبي تجربه محلياً: node scripts/generate-sw-version.js
 */

const fs = require('fs');
const path = require('path');

// المجلد الهدف: افتراضياً جذر المشروع (توافق قديم)، أو مجلد النشر dist عبر الوسيط الأول
// (scripts/build-public.js يمرّر dist حتى لا يُعدَّل sw.js المصدري).
const targetDir = process.argv[2] ? path.resolve(process.argv[2]) : path.join(__dirname, '..');
const swPath = path.join(targetDir, 'sw.js');

// COMMIT_REF متوفر تلقائياً من بيئة بناء Netlify — فريد لكل نشرة فعلياً.
// لو ما كان متوفر (تشغيل محلي مثلاً)، نستخدم timestamp كبديل معقول.
const rawId = process.env.COMMIT_REF || process.env.BUILD_ID || String(Date.now());
const buildId = rawId.slice(0, 12);

let content;
try {
  content = fs.readFileSync(swPath, 'utf8');
} catch (e) {
  console.error('[generate-sw-version] تعذّر قراءة sw.js:', e.message);
  process.exit(1);
}

const pattern = /const CACHE_NAME = ['"][^'"]*['"];/;
if (!pattern.test(content)) {
  console.error('[generate-sw-version] لم يتم العثور على تعريف CACHE_NAME داخل sw.js — تحقق من الصيغة قبل المتابعة.');
  process.exit(1);
}

const updated = content.replace(pattern, `const CACHE_NAME = 'nextor-${buildId}';`);
fs.writeFileSync(swPath, updated, 'utf8');
console.log(`[generate-sw-version] ✅ sw.js CACHE_NAME → nextor-${buildId}`);
