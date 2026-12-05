// ═══════════════════════════════════════════════════════
// payment-health.js — إحصاءات صحة نظام الدفع للوحة الإدارة
// GET ?adminKey=... — يرجّع ملخص آخر 24 ساعة
// محمي بنفس ADMIN_SECRET المستخدم بباقي نقاط الإدارة الحساسة
// ═══════════════════════════════════════════════════════
const fb = require('./firebase-admin-helper');
const { safeEqual } = require('./auth-helper');

const { withSentry } = require('./sentry-init');
function cors(o) {
  return { 'Access-Control-Allow-Origin': fb.safeOrigin(o), 'Access-Control-Allow-Headers': 'Content-Type, x-admin-secret', 'Access-Control-Allow-Methods': 'GET, OPTIONS', 'Content-Type': 'application/json; charset=utf-8' };
}

// 🔒 مقارنة ثابتة الزمن (safeEqual) بدل === العادية
function isAuthorized(givenKey) {
  const real = process.env.ADMIN_SECRET || '';
  if (!real) { console.error('[payment-health] 🚨 ADMIN_SECRET غير مضبوط — رفض كل الطلبات'); return false; }
  return !!givenKey && safeEqual(givenKey, real);
}

async function handleRequest(event) {
  const origin = event.headers?.origin || '*';
  const h = cors(origin);
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: h, body: '' };
  if (event.httpMethod !== 'GET') return { statusCode: 405, headers: h, body: JSON.stringify({ error: 'Method not allowed' }) };

  // 🔒 هيدر x-admin-secret بدل query string (?adminKey=) — query strings تنكتب
  // بسجلات الوصول (access logs) وسجل تصفح المتصفح، الهيدر ما ينكتب بنفس الطريقة.
  const adminKey = event.headers?.['x-admin-secret'] || '';
  if (!isAuthorized(adminKey)) {
    return { statusCode: 403, headers: h, body: JSON.stringify({ error: 'Unauthorized' }) };
  }

  try {
    const cutoff24h = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const cutoffStuck = new Date(Date.now() - 10 * 60 * 1000).toISOString();

    // نجلب كل الطلبات بآخر 24 ساعة (حد أقصى 500 لتفادي استهلاك زائد)
    const allOrders = await fb.queryOrders({ startDate: cutoff24h, limit: 500 });

    const summary = {
      total: allOrders.length,
      delivered: 0,
      paid: 0,
      pending: 0,
      failed: 0,
      paidNoCodes: 0,
      review: 0,
      abandoned: 0,
    };
    const stuckOrders = [];
    const noCodesOrders = [];

    for (const o of allOrders) {
      switch (o.status) {
        case 'delivered': summary.delivered++; break;
        case 'paid':      summary.paid++; break;
        case 'pending':
          summary.pending++;
          if (o.createdAt && o.createdAt < cutoffStuck) {
            stuckOrders.push({ id: o.id, email: o.email, productName: o.productName || '', payMethod: o.payMethod || o.source || '', createdAt: o.createdAt, amountBHD: o.amountBHD || o.totalBHD || '' });
          }
          break;
        case 'failed':    summary.failed++; break;
        case 'paid_no_codes':
          summary.paidNoCodes++;
          noCodesOrders.push({ id: o.id, email: o.email, productName: o.productName || '', adminAlert: o.adminAlert || '', updatedAt: o.updatedAt || o.paidAt || '' });
          break;
        case 'review':    summary.review++; break;
        case 'abandoned': summary.abandoned++; break;
        default: break;
      }
    }

    const completedCount = summary.delivered + summary.paid + summary.failed + summary.paidNoCodes;
    const successRate = completedCount > 0 ? +((summary.delivered / completedCount) * 100).toFixed(1) : null;

    return {
      statusCode: 200, headers: h,
      body: JSON.stringify({
        summary,
        successRate,
        stuckOrders: stuckOrders.slice(0, 30),
        noCodesOrders: noCodesOrders.slice(0, 30),
        generatedAt: new Date().toISOString(),
      }),
    };
  } catch(e) {
    console.error('[payment-health] Error:', e.message);
    return { statusCode: 500, headers: h, body: JSON.stringify({ error: e.message }) };
  }
};

exports.handler = withSentry(handleRequest, 'payment-health');
