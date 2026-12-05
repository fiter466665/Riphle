'use strict';
// ═══════════════════════════════════════════════════════════════
// admin-login.js — تحقق السيرفر من دخول لوحة الإدارة
//
// لماذا؟ كان التحقق يتم داخل shared.js (ملف عام يصل لكل زائر) بمقارنة SHA-256
// غير مملّح لكلمة المرور مع هاش مكتوب بالملف نفسه: أي شخص يحمّله يكسر الهاش
// offline بثواني (تحقّقنا: كلمة شائعة ضمن أول 40 تخميناً). الآن لا يوجد أي سرّ
// بالمتصفح، والمقارنة تتم هنا بـ scrypt + حد معدّل + مقارنة ثابتة الزمن.
//
// POST { email, password }   ← دخول بكلمة مرور + بريد مشرف
// POST { idToken }           ← دخول Google (توكن Firebase يُتحقَّق منه بالـ Admin SDK)
//   → 200 { ok:true, email, role:'super'|'moderator', mode }
//   → 400 مدخلات ناقصة/خاطئة   401 بيانات غير صحيحة   403 غير مصرّح
//   → 429 محاولات كثيرة         503 غير مهيّأ (fail-closed)
//
// ⚠️ هذه بوابة واجهة فقط. صلاحيات العمليات الفعلية تبقى بـ x-admin-secret /
// x-admin-token / Firebase custom claims وقواعد Firestore — لا تعتمد هذه الدالة
// كبديل لها ولا تُصدر أي توكن يمنح صلاحية API.
//
// الإعداد (متغيرات Netlify):
//   ADMIN_PASSWORD_HASH  ← ناتج:  node scripts/hash-admin-password.js
//   SUPER_ADMIN_EMAIL    ← (اختياري) المدير الرئيسي؛ الافتراضي مطابق لباقي النظام
// بدون ADMIN_PASSWORD_HASH يتعطّل دخول كلمة المرور (503) ويبقى دخول Google شغّالاً.
// ═══════════════════════════════════════════════════════════════
const crypto = require('crypto');
const fb = require('./firebase-admin-helper');
const { withSentry } = require('./sentry-init');
const { getClientIp } = require('./request-helper');

const DEFAULT_SUPER_ADMIN = 'fiter2729@gmail.com';
const MAX_BODY_BYTES = 8 * 1024;
const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;

function cors(origin) {
  return {
    'Access-Control-Allow-Origin': fb.safeOrigin(origin),
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  };
}

function json(statusCode, headers, obj) {
  return { statusCode, headers, body: JSON.stringify(obj) };
}

// صيغة التخزين: scrypt$N$r$p$saltBase64$hashBase64
function parseStoredHash(stored) {
  const parts = String(stored || '').split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') return null;
  const N = parseInt(parts[1], 10), r = parseInt(parts[2], 10), p = parseInt(parts[3], 10);
  if (!(N >= 2 ** 12 && N <= 2 ** 18 && (N & (N - 1)) === 0)) return null;
  if (!(r >= 1 && r <= 16 && p >= 1 && p <= 4)) return null;
  let salt, hash;
  try { salt = Buffer.from(parts[4], 'base64'); hash = Buffer.from(parts[5], 'base64'); } catch (_) { return null; }
  if (salt.length < 8 || hash.length < 16) return null;
  return { N, r, p, salt, hash };
}

function verifyPassword(password, parsed) {
  const derived = crypto.scryptSync(String(password), parsed.salt, parsed.hash.length, {
    N: parsed.N, r: parsed.r, p: parsed.p, maxmem: 256 * parsed.N * parsed.r,
  });
  return crypto.timingSafeEqual(derived, parsed.hash);
}

// هاش وهمي لتساوي زمن الاستجابة عندما يكون البريد غير مصرّح (يمنع كشف أي البريدات مشرفون)
let _dummy = null;
function dummyVerify(password) {
  if (!_dummy) {
    const salt = crypto.randomBytes(16);
    _dummy = { N: 16384, r: 8, p: 1, salt, hash: crypto.scryptSync('x', salt, 64, { N: 16384, r: 8, p: 1 }) };
  }
  try { verifyPassword(password, _dummy); } catch (_) {}
  return false;
}

async function getAdminDirectory() {
  const superEmail = String(process.env.SUPER_ADMIN_EMAIL || DEFAULT_SUPER_ADMIN).trim().toLowerCase();
  const set = new Set([superEmail]);
  try {
    const mod = await fb.firestoreGet('settings', 'moderators');
    if (mod && Array.isArray(mod.list)) mod.list.forEach((e) => e && set.add(String(e).trim().toLowerCase()));
  } catch (_) {}
  try {
    // مسار قديم ما زالت لوحة الإدارة تكتب فيه (إضافة مشرف من شاشة الإعدادات)
    const acc = await fb.firestoreGet('settings', 'admin_accounts');
    if (acc && Array.isArray(acc.emails)) acc.emails.forEach((e) => e && set.add(String(e).trim().toLowerCase()));
  } catch (_) {}
  return { superEmail, allowed: set };
}

async function handleRequest(event) {
  const origin = (event.headers && (event.headers.origin || event.headers.Origin)) || '*';
  const h = cors(origin);

  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: h, body: '' };
  if (event.httpMethod !== 'POST') return json(405, h, { ok: false, error: 'method_not_allowed' });

  // ── مدخلات (قبل أي I/O) ──
  const raw = event.body || '';
  if (Buffer.byteLength(raw, 'utf8') > MAX_BODY_BYTES) return json(413, h, { ok: false, error: 'payload_too_large' });
  let body;
  try { body = JSON.parse(raw || '{}'); } catch (_) { return json(400, h, { ok: false, error: 'invalid_json' }); }
  if (!body || typeof body !== 'object') return json(400, h, { ok: false, error: 'invalid_body' });

  const idToken = typeof body.idToken === 'string' ? body.idToken : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const mode = idToken ? 'google' : 'password';

  if (mode === 'google') {
    if (idToken.length < 20 || idToken.length > 4096) return json(400, h, { ok: false, error: 'invalid_token_format' });
  } else {
    if (!email || email.length > 254 || !EMAIL_RE.test(email)) return json(400, h, { ok: false, error: 'invalid_email' });
    if (!password || password.length > 256) return json(400, h, { ok: false, error: 'invalid_password' });
  }

  // ── حد المعدّل (fail-closed: لو تعطّل الحد نرفض بدل أن نسمح بتخمين مفتوح) ──
  const ip = getClientIp(event);
  const rlIp = await fb.checkRateLimit('admin-login', ip, 10, 600, { failClosed: true });
  if (!rlIp.allowed) return json(429, h, { ok: false, error: 'too_many_attempts' });
  if (mode === 'password') {
    const rlEmail = await fb.checkRateLimit('admin-login-email', email, 6, 900, { failClosed: true });
    if (!rlEmail.allowed) return json(429, h, { ok: false, error: 'too_many_attempts' });
  }

  try {
    // ═════════ Google ═════════
    if (mode === 'google') {
      const vt = await fb.verifyIdToken(idToken);
      if (!vt.ok) {
        if (vt.error === 'admin_sdk_unavailable') return json(503, h, { ok: false, error: 'server_not_configured' });
        return json(401, h, { ok: false, error: 'invalid_token' });
      }
      // لا نثق ببريد غير موثَّق أبداً (تسجيل بريد/كلمة مرور بلا تأكيد يتيح انتحال بريد مشرف)
      if (!vt.email || vt.emailVerified !== true) return json(401, h, { ok: false, error: 'email_not_verified' });
      const dir = await getAdminDirectory();
      const gEmail = String(vt.email).toLowerCase();
      if (!dir.allowed.has(gEmail)) {
        console.warn('[admin-login] 🚫 google not authorized:', gEmail, 'ip:', ip);
        return json(403, h, { ok: false, error: 'not_authorized' });
      }
      console.log('[admin-login] ✅ google:', gEmail);
      return json(200, h, { ok: true, email: gEmail, role: gEmail === dir.superEmail ? 'super' : 'moderator', mode });
    }

    // ═════════ كلمة المرور ═════════
    const parsed = parseStoredHash(process.env.ADMIN_PASSWORD_HASH);
    if (!parsed) {
      console.error('[admin-login] ADMIN_PASSWORD_HASH غير مضبوط أو صيغته خاطئة — دخول كلمة المرور معطّل');
      return json(503, h, { ok: false, error: 'password_login_not_configured' });
    }
    const dir = await getAdminDirectory();
    const emailAllowed = dir.allowed.has(email);
    // نحسب scrypt دائماً (حتى لو البريد غير مصرّح) لتساوي الزمن
    const passOk = emailAllowed ? verifyPassword(password, parsed) : dummyVerify(password);
    if (!(emailAllowed && passOk)) {
      console.warn('[admin-login] ❌ فشل دخول كلمة المرور | email:', email, 'ip:', ip);
      return json(401, h, { ok: false, error: 'invalid_credentials' });
    }
    console.log('[admin-login] ✅ password:', email);
    return json(200, h, { ok: true, email, role: email === dir.superEmail ? 'super' : 'moderator', mode });
  } catch (e) {
    console.error('[admin-login] خطأ:', e && e.message);
    return json(500, h, { ok: false, error: 'server_error' });
  }
}

exports.handler = withSentry(handleRequest, 'admin-login');
exports._internals = { parseStoredHash, verifyPassword };
