// ═══════════════════════════════════════════════════════
// contact-form.js — Contact form with reCAPTCHA validation
// POST { name, email, message, token, lang }
// ═══════════════════════════════════════════════════════
const emailService = require('./email-service');
const fb = require('./firebase-admin-helper');
const { getClientIp } = require('./request-helper');

const { withSentry } = require('./sentry-init');
// ⚠️ لا يوجد أي قيمة احتياطية (fallback) هنا عمداً — كان فيه مفتاح حقيقي مكتوب
// صراحةً بالكود سابقاً (ثغرة أمنية: أي شخص يفتح الملف يقدر يرى المفتاح السري
// ويستخدمه أو يستنزف حصتك). لازم رفض الطلب فوراً لو المتغير غير مضبوط (fail-closed)
// بدل الاعتماد الصامت على مفتاح مكشوف بالكود.
const RECAPTCHA_SECRET = process.env.RECAPTCHA_SECRET_KEY || '';

function cors(o) {
  return {
    'Access-Control-Allow-Origin': fb.safeOrigin(o),
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST,OPTIONS',
    'Content-Type': 'application/json;charset=utf-8'
  };
}

async function verifyRecaptcha(token) {
  if (!RECAPTCHA_SECRET) {
    console.error('[contact-form] 🚨 RECAPTCHA_SECRET_KEY غير مضبوط بالبيئة — رفض الطلب (fail-closed)');
    return false;
  }
  try {
    const res = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `secret=${RECAPTCHA_SECRET}&response=${token}`
    });
    const data = await res.json();
    // reCAPTCHA v3 يرجع score (0 إلى 1) — كل ما اقترب من 1 كل ما كان السلوك بشرياً أكثر.
    // 0.5 هي العتبة الموصى بها من جوجل لتمييز الروبوتات المحتملة.
    if (!data.success) return false;
    if (typeof data.score === 'number') return data.score >= 0.5;
    return true; // لا يوجد score (احتياطي) — نكتفي بـ success
  } catch (e) {
    console.error('reCAPTCHA verify error:', e);
    return false;
  }
}

async function handleRequest(event) {
  const origin = event.headers?.origin || '*';
  const h = cors(origin);

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: h, body: '' };
  }

  // ⚠️ ما كان فيه أي حد — أي زائر يقدر يرسل رسائل بلا حدود (سبام)
  const clientIP = getClientIp(event);
  const rl = await fb.checkRateLimit('contact-form', clientIP, 5, 600, { failClosed: true });
  if (!rl.allowed) {
    return { statusCode: 429, headers: h, body: JSON.stringify({ error: 'محاولات كثيرة جداً، حاول لاحقاً' }) };
  }

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch (e) {
    return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Bad JSON', success: false }) };
  }

  const { name, email, message, token, lang } = body;

  // Validate inputs
  if (!name || !email || !message || !token) {
    return {
      statusCode: 400,
      headers: h,
      body: JSON.stringify({
        error: lang === 'ar' ? 'جميع الحقول مطلوبة' : 'All fields required',
        success: false
      })
    };
  }

  // Verify email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return {
      statusCode: 400,
      headers: h,
      body: JSON.stringify({
        error: lang === 'ar' ? 'بريد إلكتروني غير صحيح' : 'Invalid email format',
        success: false
      })
    };
  }

  // Verify reCAPTCHA
  const isValidCaptcha = await verifyRecaptcha(token);
  if (!isValidCaptcha) {
    return {
      statusCode: 400,
      headers: h,
      body: JSON.stringify({
        error: lang === 'ar' ? 'فشل التحقق من reCAPTCHA' : 'reCAPTCHA verification failed',
        success: false
      })
    };
  }

  try {
    // Send emails
    await emailService.sendContactNotifications({ name, email, message, lang });

    return {
      statusCode: 200,
      headers: h,
      body: JSON.stringify({
        success: true,
        message: lang === 'ar' ? 'تم إرسال الرسالة بنجاح' : 'Message sent successfully'
      })
    };
  } catch (e) {
    console.error('Contact form error:', e);
    return {
      statusCode: 500,
      headers: h,
      body: JSON.stringify({
        error: lang === 'ar' ? 'خطأ في الإرسال. حاول مرة أخرى' : 'Failed to send message',
        success: false
      })
    };
  }
};

exports.handler = withSentry(handleRequest, 'contact-form');
