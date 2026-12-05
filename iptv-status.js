// ═══════════════════════════════════════════════════════════════
// iptv-status.js — يتحقق العميل من حالة اشتراك IPTV (تاريخ الانتهاء)
// ───────────────────────────────────────────────────────────────
// ⚠️ السياق: iptv-engine.js عنده getActiveSubscriptionByEmail() كاملة
// وشغّالة من قبل، لكن ما فيه أي نقطة نهاية تعرضها للعميل — العميل يقدر
// يشتري ويتفعّل اشتراكه، لكن ما عنده أي واجهة يتحقق منها من تاريخ الانتهاء.
//
// GET /.netlify/functions/iptv-status?email=...
//
// 🔒 حماية: البريد الإلكتروني وحده معلومة عامة نسبياً (مو سر زي رقم طلب)،
// فالخطر هنا تعداد بريد إلكتروني (email enumeration) لمعرفة مين مشترك —
// نطبّق حد معدل صارم نسبياً لتقليل هذا الخطر، ونرجّع الحد الأدنى من
// المعلومات (بدون orderId أو تفاصيل الخطة الداخلية).
// ═══════════════════════════════════════════════════════════════
const fb = require('./firebase-admin-helper');
const { getClientIp } = require('./request-helper');
const iptvEngine = require('./iptv-engine');
const { withSentry } = require('./sentry-init');

function cors(o) {
  return {
    'Access-Control-Allow-Origin': fb.safeOrigin(o),
    'Content-Type': 'application/json; charset=utf-8',
  };
}

async function handleRequest(event) {
  const h = cors(event.headers?.origin || event.headers?.Origin);
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: h, body: '' };
  if (event.httpMethod !== 'GET') return { statusCode: 405, headers: h, body: JSON.stringify({ error: 'Method not allowed' }) };

  const clientIP = getClientIp(event);
  const rl = await fb.checkRateLimit('iptv-status', clientIP, 10, 300, { failClosed: true }); // 10 محاولات/5 دقائق — أصرم من track-order لتقليل تعداد البريد
  if (!rl.allowed) {
    return { statusCode: 429, headers: h, body: JSON.stringify({ error: 'محاولات كثيرة، انتظر قليلاً وحاول مجدداً' }) };
  }

  const email = (event.queryStringParameters?.email || '').trim().toLowerCase();
  if (!email || !email.includes('@')) {
    return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'بريد إلكتروني صالح مطلوب' }) };
  }

  try {
    const sub = await iptvEngine.getActiveSubscriptionByEmail(email);
    if (!sub) {
      return {
        statusCode: 200, headers: h,
        body: JSON.stringify({ active: false, message: 'لا يوجد اشتراك IPTV نشط لهذا البريد حالياً' }),
      };
    }
    return {
      statusCode: 200, headers: h,
      body: JSON.stringify({
        active: true,
        plan: sub.planName || sub.plan,
        expiresAt: sub.expiresAt,
        daysLeft: sub.daysLeft,
        message: sub.daysLeft <= 3
          ? `⚠️ اشتراكك ينتهي خلال ${sub.daysLeft} يوم — جدّد الآن لتفادي الانقطاع`
          : `اشتراكك نشط حتى ${sub.expiresAt}`,
      }),
    };
  } catch (e) {
    console.error('[iptv-status] Error:', e.message);
    return { statusCode: 500, headers: h, body: JSON.stringify({ error: 'حدث خطأ، حاول لاحقاً' }) };
  }
}

exports.handler = withSentry(handleRequest, 'iptv-status');
