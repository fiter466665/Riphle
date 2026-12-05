#!/usr/bin/env node
'use strict';
/**
 * scripts/check-syntax.js — فحص صياغة كل ملفات JavaScript بالمشروع بدون أي اعتماديات.
 *   • ملفات .js (CommonJS أو ES modules تلقائياً)
 *   • السكربتات المضمّنة داخل ملفات HTML (غير ld+json)
 *   • ملفات JSON
 * (كان `npm run lint` يستدعي eslint بلا ملف إعداد فيفشل دائماً، فلم يعمل كحاجز CI فعلياً.)
 *
 * الاستخدام: node scripts/check-syntax.js [--root <dir>]
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const argRoot = process.argv.indexOf('--root');
const ROOT = argRoot > -1 ? path.resolve(process.argv[argRoot + 1]) : path.resolve(__dirname, '..');
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', '.netlify']);
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'nx-syntax-'));
let counter = 0;

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, out); else out.push(full);
  }
  return out;
}

const isModule = (code) => /^\s*(?:import\s[^;(]*?from\s|import\s*['"{*]|export\s)/m.test(code);

function checkCode(code, label) {
  const mod = isModule(code);
  const f = path.join(TMP, `c${++counter}${mod ? '.mjs' : '.cjs'}`);
  fs.writeFileSync(f, code);
  const r = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' });
  if (r.status !== 0) {
    const msg = (r.stderr || '').split('\n').filter((l) => l && !l.startsWith('    at ')).slice(0, 4).join(' | ');
    return `${label}: ${msg.replace(new RegExp(f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), '<code>')}`;
  }
  return null;
}

const errors = []; let jsCount = 0, inlineCount = 0, jsonCount = 0;
for (const file of walk(ROOT, [])) {
  const rel = path.relative(ROOT, file).split(path.sep).join('/');
  if (/\.js$/i.test(file)) {
    jsCount++; const e = checkCode(fs.readFileSync(file, 'utf8'), rel); if (e) errors.push(e);
  } else if (/\.json$/i.test(file)) {
    jsonCount++;
    try { JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { errors.push(`${rel}: JSON غير صالح (${e.message})`); }
  } else if (/\.html?$/i.test(file)) {
    const html = fs.readFileSync(file, 'utf8');
    const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi; let m, n = 0;
    while ((m = re.exec(html))) {
      const attrs = m[1], code = m[2];
      if (/\bsrc\s*=/.test(attrs) || !code.trim()) continue;
      const type = (/\btype\s*=\s*["']([^"']+)["']/i.exec(attrs) || [])[1];
      if (type && !/^(?:text\/javascript|module|application\/javascript)$/i.test(type)) continue;
      n++; inlineCount++;
      const e = checkCode(type === 'module' ? '/*module*/export {};\n' + code : code, `${rel} (سكربت مضمّن #${n})`);
      if (e) errors.push(e);
    }
  }
}
fs.rmSync(TMP, { recursive: true, force: true });
if (errors.length) {
  console.error(`❌ check-syntax: ${errors.length} خطأ صياغة:`);
  errors.forEach((e) => console.error('   - ' + e));
  process.exit(1);
}
console.log(`✅ check-syntax: ${jsCount} ملف JS + ${inlineCount} سكربت مضمّن + ${jsonCount} ملف JSON — بلا أخطاء صياغة`);
