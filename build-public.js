#!/usr/bin/env node
'use strict';
/**
 * scripts/build-public.js — يبني مجلد النشر العام dist/ من ملفات الواجهة فقط.
 *
 * لماذا؟ كان netlify.toml ينشر جذر المستودع كاملاً (publish = ".") فيصير كل ما فيه ملفات عامة
 * قابلة للتحميل لأي زائر: CHANGES.md (سجل أمني مفصّل)، package*.json، firestore.rules،
 * storage.rules، scripts/، test/، netlify/functions/*.js (الكود المصدري لكل دوال الدفع والإدارة)،
 * ونسخ قديمة من دوال الدفع كانت متروكة بالجذر (بينها نسخة تثق بخصم العميل).
 * الآن publish = "dist" ولا يدخله إلا:
 *   • ملفات الجذر ذات الامتدادات: html css js png jpg jpeg webp svg ico gif woff woff2 mp4 webm
 *   • manifest.json و robots.txt و sitemap.xml
 *   • مجلد admin/
 * أي ملف آخر (سكربت خادم، إعداد، سجل...) لا يُنشر أبداً.
 *
 * ثم: يختم sw.js بمعرّف نشرة، ويفحص أن كل ملف محلي تشير إليه الصفحات/السكربتات موجود داخل dist
 * (يفشل البناء إن كان الملف موجوداً بالمستودع لكن مُستبعَداً من النشر = صفحة مكسورة).
 *
 * الاستخدام: node scripts/build-public.js          (يُستدعى تلقائياً من netlify.toml)
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'dist');

const ROOT_FILE_RE = /\.(html|css|js|png|jpe?g|webp|svg|ico|gif|woff2?|mp4|webm)$/i;
const ROOT_EXTRA = new Set(['manifest.json', 'robots.txt', 'sitemap.xml']);
const PUBLIC_DIRS = ['admin'];
const NEVER_PUBLIC = new Set(['netlify.toml', 'package.json', 'package-lock.json', 'firebase.json', 'firestore.indexes.json', 'cors.json']);

// حارس: سكربت بالجذر يبدو كود خادم لا يُنشر أبداً (يفشل البناء)
const SERVER_PATTERNS = [/require\(\s*['"]firebase-admin['"]\s*\)/, /process\.env\.[A-Z_]{3,}/, /exports\.handler\s*=/];

function fail(msg) { console.error('❌ [build-public] ' + msg); process.exit(1); }

function copyFile(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

function listPublicFiles() {
  const files = [];
  for (const name of fs.readdirSync(ROOT)) {
    const full = path.join(ROOT, name);
    const st = fs.statSync(full);
    if (st.isFile()) {
      if (NEVER_PUBLIC.has(name)) continue;
      if (ROOT_FILE_RE.test(name) || ROOT_EXTRA.has(name)) files.push(name);
    } else if (st.isDirectory() && PUBLIC_DIRS.includes(name)) {
      (function walk(dir, rel) {
        for (const n of fs.readdirSync(dir)) {
          const f = path.join(dir, n), r = path.posix.join(rel, n);
          if (fs.statSync(f).isDirectory()) walk(f, r); else files.push(r);
        }
      })(full, name);
    }
  }
  return files.sort();
}

function build() {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });

  const files = listPublicFiles();
  for (const f of files) {
    if (/\.js$/i.test(f)) {
      const txt = fs.readFileSync(path.join(ROOT, f), 'utf8');
      const bad = SERVER_PATTERNS.find((re) => re.test(txt));
      if (bad) fail(`${f} يبدو كود خادم (${bad}) ولا يجوز نشره علناً — انقله إلى netlify/functions أو scripts`);
    }
    copyFile(path.join(ROOT, f), path.join(OUT, f));
  }

  // ختم نسخة الـ service worker داخل dist (لا نعدّل sw.js المصدري)
  if (fs.existsSync(path.join(OUT, 'sw.js'))) {
    const r = spawnSync(process.execPath, [path.join(__dirname, 'generate-sw-version.js'), OUT], { stdio: 'inherit' });
    if (r.status !== 0) fail('فشل ختم إصدار sw.js');
  }
  return files;
}

// ───────────── فحص المراجع المحلية ─────────────
const SKIP_REF = /^(?:https?:|\/\/|data:|blob:|mailto:|tel:|javascript:|whatsapp:|#|\/\.netlify\/)/i;
const REF_EXT = '(?:html|js|css|png|jpe?g|webp|svg|ico|gif|json|xml|txt|woff2?|mp4|webm)';
const REF_PATTERNS = [
  /(?:src|href|poster|data-src|data-href)\s*=\s*["']([^"'#?<>\s]+)/gi,                       // HTML
  /url\(\s*["']?([^"')#?\s]+)/gi,                                                              // CSS
  new RegExp(`["'\`]([A-Za-z0-9_\\-./]+\\.${REF_EXT})(?:[?#][^"'\`]*)?["'\`]`, 'g'),            // سلاسل JS
];

function checkReferences(files) {
  const missingExcluded = []; let unresolved = 0; const unresolvedList = [];
  const outSet = new Set(files);
  for (const f of files) {
    if (!/\.(html|css|js|json)$/i.test(f)) continue;
    const text = fs.readFileSync(path.join(OUT, f), 'utf8');
    const seen = new Set();
    for (const re of REF_PATTERNS) {
      re.lastIndex = 0; let m;
      while ((m = re.exec(text))) {
        const ref = m[1];
        if (!ref || SKIP_REF.test(ref) || /[{}$*]/.test(ref) || seen.has(ref)) continue;
        seen.add(ref);
        if (!new RegExp(`\\.${REF_EXT}$`, 'i').test(ref)) continue; // مسارات بلا امتداد (Pretty URLs) تعالجها إعادة التوجيه
        const clean = ref.replace(/^\.\//, '');
        const candidates = ref.startsWith('/')
          ? [ref.slice(1)]
          : [clean, path.posix.join(path.posix.dirname(f), clean)];
        const inDist = candidates.some((c) => outSet.has(path.posix.normalize(c)));
        if (inDist) continue;
        const inRepo = candidates.some((c) => {
          const p = path.join(ROOT, path.posix.normalize(c));
          return p.startsWith(ROOT) && fs.existsSync(p) && fs.statSync(p).isFile();
        });
        if (inRepo) missingExcluded.push(`${f} → ${ref}`); else { unresolved++; unresolvedList.push(`${f} → ${ref}`); }
      }
    }
  }
  return { missingExcluded, unresolved, unresolvedList };
}

const files = build();
const { missingExcluded, unresolved, unresolvedList } = checkReferences(files);
if (process.env.BUILD_PUBLIC_VERBOSE) unresolvedList.forEach((x) => console.log('   · غير مطابق: ' + x));
if (missingExcluded.length) {
  console.error('❌ [build-public] ملفات مشار إليها لكنها مستبعدة من النشر (صفحات ستنكسر):');
  missingExcluded.slice(0, 30).forEach((x) => console.error('   - ' + x));
  process.exit(1);
}
const bytes = files.reduce((s, f) => s + fs.statSync(path.join(OUT, f)).size, 0);
console.log(`✅ [build-public] dist/ جاهز: ${files.length} ملف، ${(bytes / 1048576).toFixed(2)} MB`
  + (unresolved ? ` (تنبيه: ${unresolved} مرجع نصي لا يطابق ملفاً بالمستودع — نصوص عادية غالباً)` : ''));
