// ═══════════════════════════════════════════════════════════════
// manage-xp.js — نقطة وصول موثوقة لبيانات XP (تعمل بغض النظر عن طريقة الدخول)
// ------------------------------------------------------------------
// GET  ?email=EMAIL                → يرجّع إحصائيات XP الحقيقية للمستخدم
// POST { action:'daily_login', email } → تسجيل حضور يومي، بتحقق حقيقي من
//                                          عدم التكرار (من السيرفر، مو المتصفح)
//
// راجع xp-engine.js للتفاصيل الكاملة عن سبب وجود هذا الملف.
// ═══════════════════════════════════════════════════════════════

const fb = require('./firebase-admin-helper');
const { getClientIp } = require('./request-helper');
const xpEngine = require('./xp-engine');

const { withSentry } = require('./sentry-init');
function cors(o) {
  return {
    'Access-Control-Allow-Origin':  o || '*',
    'Access-Control-Allow-Headers': 'Content-Type, x-id-token',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Content-Type': 'application/json; charset=utf-8',
  };
}

async function handleRequest(event) {
  const origin = event.headers?.origin || '*';
  const h = cors(origin);
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: h, body: '' };

  const clientIP = getClientIp(event);

  if (event.httpMethod === 'GET') {
    const email = (event.queryStringParameters || {}).email;
    if (!email) return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'email required' }) };

    const rl = await fb.checkRateLimit('manage-xp-get', clientIP, 60, 60, { failClosed: true });
    if (!rl.allowed) {
      return { statusCode: 429, headers: h, body: JSON.stringify({ error: 'Too many requests', code: 'RATE_LIMITED' }) };
    }

    try {
      const normalizedEmail = String(email).toLowerCase().trim();
      const stats = await xpEngine.getPublicStats(fb, normalizedEmail);

      // 🔒 totalSpent/lastDaily بيانات مالية/سلوكية حساسة — لا تُرجَع إلا لو
      // العميل أثبت فعلاً إنه صاحب هذا البريد عبر توكن Firebase حقيقي (x-id-token)،
      // مو مجرد إرساله بالرابط. بدون هذا التحقق، أي حد يعرف بريد عميل آخر
      // كان يقدر يعرف كم أنفق بالضبط.
      const idToken = event.headers?.['x-id-token'] || '';
      if (idToken) {
        const verified = await fb.verifyIdToken(idToken);
        if (verified.ok && verified.email && verified.email.toLowerCase() === normalizedEmail) {
          const full = await xpEngine.loadStats(fb, normalizedEmail);
          stats.totalSpent = full.totalSpent || 0;
          stats.lastDaily  = full.lastDaily  || null;
        }
      }

      return { statusCode: 200, headers: h, body: JSON.stringify(stats) };
    } catch (e) {
      console.error('[manage-xp] GET', e.message);
      return { statusCode: 500, headers: h, body: JSON.stringify({ error: e.message }) };
    }
  }

  if (event.httpMethod === 'POST') {
    // ── حد معدل صارم لتسجيل الحضور: يمنع محاولات استدعاء متكررة سريعة ──
    const rl = await fb.checkRateLimit('manage-xp-daily', clientIP, 10, 60, { failClosed: true });
    if (!rl.allowed) {
      return { statusCode: 429, headers: h, body: JSON.stringify({ error: 'Too many requests, try again shortly', code: 'RATE_LIMITED' }) };
    }

    let body = {};
    try { body = JSON.parse(event.body || '{}'); }
    catch { return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Bad JSON' }) }; }

    const { action, email } = body;
    if (!email) return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'email required' }) };
    const identifier = String(email).toLowerCase().trim();

    if (action === 'daily_login') {
      try {
        const result = await xpEngine.awardDailyLogin(fb, identifier);
        if (result.alreadyClaimed) {
          return { statusCode: 409, headers: h, body: JSON.stringify(result) };
        }
        return { statusCode: 200, headers: h, body: JSON.stringify(result) };
      } catch (e) {
        console.error('[manage-xp] daily_login', e.message);
        return { statusCode: 500, headers: h, body: JSON.stringify({ error: e.message }) };
      }
    }

    return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Unknown action' }) };
  }

  return { statusCode: 405, headers: h, body: '{}' };
};

exports.handler = withSentry(handleRequest, 'manage-xp');
