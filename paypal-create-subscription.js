// ═══════════════════════════════════════════════════════
// paypal-create-subscription.js — إنشاء اشتراك متكرر حقيقي عند PayPal
// POST { email, planId, orderRefId } → { approveUrl, subscriptionId }
// العميل يوافق مرة وحدة بس، وبعدها PayPal تسحب تلقائياً كل دورة —
// نفس فكرة تبويب "تجديد الاشتراكات" لكن بتحصيل تلقائي حقيقي بدل تذكير يدوي.
// ═══════════════════════════════════════════════════════
const fb = require('./firebase-admin-helper');
const { getClientIp } = require('./request-helper');

const { withSentry } = require('./sentry-init');
function cors(o) { return { 'Access-Control-Allow-Origin': fb.safeOrigin(o), 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Content-Type': 'application/json; charset=utf-8' }; }

const PAYPAL_BASE = process.env.PAYPAL_ENV === 'production' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com';

// قائمة بيضاء اختيارية لمعرّفات الخطط (دفاع إضافي — PayPal نفسها ترفض أي
// plan_id غير موجود عندها أصلاً، فالخطر الحقيقي منخفض، لكن هذا يمنع أيضاً
// استخدام الـ endpoint لإنشاء اشتراكات لخطط موجودة لكن غير مقصودة/منشورة).
// لو ما ضُبط المتغيّر، نتجاوز الفحص (fail-open) بدل ما نكسر الاشتراكات
// بدون ما يهيّئ أحمد القائمة صراحة.
const ALLOWED_PLAN_IDS = (process.env.PAYPAL_ALLOWED_PLAN_IDS || '').split(',').map(s => s.trim()).filter(Boolean);

async function getToken() {
  const r = await fetch(`${PAYPAL_BASE}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: 'Basic ' + Buffer.from(`${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`).toString('base64'),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });
  const d = await r.json();
  return d.access_token;
}

async function handleRequest(event) {
  const origin = event.headers?.origin || '*';
  const h = cors(origin);
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: h, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers: h, body: JSON.stringify({ error: 'Method not allowed' }) };

  // ── حد معدل بسيط لنفس السبب المذكور بالملفات الثانية ──
  const clientIP = getClientIp(event);
  // (فحص أمني 1 أغسطس 2026) fail-open مقصود هنا: عطل الحد لا يجب أن يمنع دفعاً حقيقياً — نفس منطق نص السطر بـ firebase-admin-helper.js
  const rl = await fb.checkRateLimit('paypal-create-subscription', clientIP, 10, 60);
  if (!rl.allowed) return { statusCode: 429, headers: h, body: JSON.stringify({ error: 'Too many requests' }) };

  let body;
  try { body = JSON.parse(event.body || '{}'); } catch { return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Invalid JSON' }) }; }

  const { email, planId, orderRefId } = body;
  if (!email || !planId) {
    return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Missing email or planId' }) };
  }
  if (ALLOWED_PLAN_IDS.length > 0 && !ALLOWED_PLAN_IDS.includes(planId)) {
    console.warn(`[create-subscription] planId مرفوض (ليس بالقائمة البيضاء): ${planId}`);
    return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Unknown plan', code: 'PLAN_NOT_ALLOWED' }) };
  }

  try {
    const token = await getToken();
    const SITE_URL = process.env.SITE_URL || `https://${event.headers.host}`;

    const subResp = await fetch(`${PAYPAL_BASE}/v1/billing/subscriptions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'PayPal-Request-Id': `sub-${Date.now()}-${Math.random().toString(36).slice(2,8)}` },
      body: JSON.stringify({
        plan_id: planId,
        subscriber: { email_address: email },
        custom_id: orderRefId || '',
        application_context: {
          brand_name: 'Nextor Store',
          locale: 'ar-BH',
          shipping_preference: 'NO_SHIPPING',
          user_action: 'SUBSCRIBE_NOW',
          return_url: `${SITE_URL}/thankyou.html?sub=1`,
          cancel_url: `${SITE_URL}/checkout.html?sub_cancelled=1`,
        },
      }),
    });
    const subData = await subResp.json();
    if (!subResp.ok) {
      return { statusCode: 502, headers: h, body: JSON.stringify({ error: 'PayPal subscription creation failed', details: subData }) };
    }

    // نحفظ الاشتراك بـ Firestore عشان نربطه بالعميل ونتابع حالته
    await fb.updateOrder(subData.id, {
      id: subData.id,
      type: 'subscription',
      email,
      planId,
      orderRefId: orderRefId || '',
      status: 'subscription_pending_approval',
      createdAt: new Date().toISOString(),
    }).catch(() => {});

    const approveUrl = subData.links?.find(l => l.rel === 'approve')?.href || '';
    return { statusCode: 200, headers: h, body: JSON.stringify({ success: true, subscriptionId: subData.id, approveUrl }) };
  } catch(e) {
    return { statusCode: 500, headers: h, body: JSON.stringify({ error: e.message }) };
  }
};

exports.handler = withSentry(handleRequest, 'paypal-create-subscription');
