#!/usr/bin/env node
'use strict';
/**
 * scripts/hash-admin-password.js — يولّد قيمة ADMIN_PASSWORD_HASH (scrypt + salt عشوائي).
 *
 * الاستخدام (يطلب كلمة المرور بدون إظهارها على الشاشة):
 *     node scripts/hash-admin-password.js
 * أو من stdin (للأتمتة):
 *     printf '%s' 'كلمة-المرور' | node scripts/hash-admin-password.js --stdin
 *
 * ثم انسخ السطر الناتج إلى:  Netlify → Site settings → Environment variables
 *     ADMIN_PASSWORD_HASH = scrypt$16384$8$1$....
 * ولا تضع كلمة المرور نفسها ولا هذا الهاش داخل أي ملف بالمشروع.
 */
const crypto = require('crypto');
const readline = require('readline');

const MIN_LEN = 12;
const WEAK = ['password', 'admin', 'nextor', 'nextorstore', 'qwerty', '123456', 'letmein', 'welcome', 'iloveyou', 'store'];

function validate(pw) {
  if (pw.length < MIN_LEN) return `قصيرة جداً: الحد الأدنى ${MIN_LEN} حرفاً`;
  const low = pw.toLowerCase();
  if (WEAK.some((w) => low.includes(w))) return 'تحتوي كلمة شائعة/اسم المتجر — اختر عبارة مرور عشوائية';
  const classes = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter((r) => r.test(pw)).length;
  if (classes < 3) return 'استخدم 3 أنواع على الأقل من: أحرف صغيرة، كبيرة، أرقام، رموز';
  return null;
}

function hashPassword(pw) {
  const N = 16384, r = 8, p = 1, keylen = 64;
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(pw, salt, keylen, { N, r, p, maxmem: 256 * N * r });
  return `scrypt$${N}$${r}$${p}$${salt.toString('base64')}$${hash.toString('base64')}`;
}

function finish(pw) {
  const problem = validate(pw);
  if (problem) { console.error('❌ ' + problem); process.exit(1); }
  console.log('\nانسخ هذا السطر إلى متغيرات بيئة Netlify:\n');
  console.log('ADMIN_PASSWORD_HASH=' + hashPassword(pw) + '\n');
}

function readHidden(prompt) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl._writeToOutput = function (s) { if (s.includes(prompt)) rl.output.write(s); else rl.output.write(''); };
    rl.question(prompt, (a) => { rl.close(); process.stdout.write('\n'); resolve(a); });
  });
}

(async () => {
  if (process.argv.includes('--stdin')) {
    let data = '';
    process.stdin.setEncoding('utf8');
    for await (const chunk of process.stdin) data += chunk;
    return finish(data.replace(/\r?\n$/, ''));
  }
  const a = await readHidden('كلمة المرور الجديدة: ');
  const b = await readHidden('أعد كتابتها: ');
  if (a !== b) { console.error('❌ غير متطابقتين'); process.exit(1); }
  finish(a);
})();
