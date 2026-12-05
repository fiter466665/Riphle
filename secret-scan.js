#!/usr/bin/env node
'use strict';
/**
 * scripts/secret-scan.js — يفحص المستودع عن *قيم* أسرار مكتوبة صراحةً (لا أسماء متغيرات البيئة).
 * يفشل (exit 1) عند أي اكتشاف ليعمل كحاجز CI حقيقي. (كان يطبع تحذيراً فقط ويطابق أسماء متغيرات
 * مثل FIREBASE_SERVICE_ACCOUNT فيعطي إنذارات كاذبة، وسكربت npm كان يضيف `|| true`.)
 *
 * لا يفحص: node_modules, .git, dist, test/, ملفات .md (توثيق). مفتاح Firebase الأمامي (AIza...) مسموح:
 * هو معرّف عام بحكم التصميم والحماية بقواعد Firestore.
 * الاستخدام: node scripts/secret-scan.js [--root <dir>]
 */
const fs = require('fs');
const path = require('path');

const argRoot = process.argv.indexOf('--root');
const ROOT = argRoot > -1 ? path.resolve(process.argv[argRoot + 1]) : path.resolve(__dirname, '..');
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', '.netlify', 'test']);
const SKIP_FILES = /(?:package-lock\.json|\.(?:png|jpe?g|webp|gif|ico|woff2?|mp4|webm|zip|md))$/i;

const RULES = [
  { name: 'مفتاح خاص PEM', re: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/ },
  { name: 'private_key لحساب خدمة Google', re: /"private_key"\s*:\s*"-----BEGIN/ },
  { name: 'AWS access key', re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'مفتاح Resend', re: /\bre_[A-Za-z0-9]{20,}\b/ },
  { name: 'مفتاح Stripe سري', re: /\bsk_(?:live|test)_[0-9A-Za-z]{16,}\b/ },
  { name: 'مفتاح Groq', re: /\bgsk_[A-Za-z0-9]{20,}\b/ },
  { name: 'توكن GitHub', re: /\bgh[pousr]_[A-Za-z0-9]{30,}\b/ },
  { name: 'توكن Slack', re: /\bxox[baprs]-[A-Za-z0-9-]{10,}/ },
  { name: 'سرّ إدارة مكتوب صراحةً (adminKey/ADMIN_SECRET = "...")', re: /\b(?:adminKey|admin_?secret|ADMIN_SECRET(?:_KEY)?)\s*[:=]\s*['"][^'"\s]{6,}['"]/ },
  { name: 'قيمة سرّ إدارة قديمة مسرّبة', re: /nextor_admin_2024/ },
  { name: 'هاش كلمة مرور أدمن بالواجهة (_ADMIN_HASH)', re: /_ADMIN_HASH\s*=/ },
];

const findings = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) { walk(full); continue; }
    if (SKIP_FILES.test(e.name) || full === __filename) continue; // لا يفحص نفسه (يحوي أنماط الكشف)
    let txt; try { txt = fs.readFileSync(full, 'utf8'); } catch (_) { continue; }
    if (txt.indexOf('\u0000') !== -1) continue;
    const lines = txt.split('\n');
    for (const rule of RULES) {
      for (let i = 0; i < lines.length; i++) {
        if (rule.re.test(lines[i])) findings.push(`${path.relative(ROOT, full).split(path.sep).join('/')}:${i + 1}  ${rule.name}`);
      }
    }
  }
})(ROOT);

if (findings.length) {
  console.error(`❌ secret-scan: ${findings.length} اكتشاف محتمل:`);
  findings.slice(0, 50).forEach((f) => console.error('   - ' + f));
  process.exit(1);
}
console.log('✅ secret-scan: لا أسرار مكتوبة صراحةً');
