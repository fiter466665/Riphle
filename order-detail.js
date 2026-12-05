// ═══════════════════════════════════════════════════════════════
// order-detail.js  v1.0
// GET /.netlify/functions/order-detail?orderId=...
// يُعيد: الطلب + سجل الاستردادات (refunds) + Timeline + Activity Log + Notes
// Header: x-admin-secret
// ═══════════════════════════════════════════════════════════════

const { requireAdmin, corsHeaders } = require('./auth-helper');

const { withSentry } = require('./sentry-init');
async function handleRequest(event) {
  const origin = event.headers?.origin || '*';
  const h = corsHeaders(origin, 'GET, OPTIONS');

  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: h, body: '' };
  if (event.httpMethod !== 'GET')     return { statusCode: 405, headers: h, body: '{}' };

  const auth = await requireAdmin(event);
  if (!auth.ok) return { statusCode: 401, headers: h, body: JSON.stringify({ error: 'Unauthorized' }) };

  const orderId = (event.queryStringParameters || {}).orderId;
  if (!orderId) return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'orderId required' }) };

  const fb = require('./firebase-admin-helper');
  const { evaluateEligibility } = require('./refund-engine');

  try {
    const order = await fb.getOrder(orderId);
    if (!order) return { statusCode: 404, headers: h, body: JSON.stringify({ error: 'Order not found' }) };

    const [refunds, activity, eligibility, risk] = await Promise.all([
      fb.listRefundsByOrder(orderId),
      fb.listActivityLog(orderId),
      evaluateEligibility(order, orderId),
      fb.getCustomerRefundRisk(order.email),
    ]);

    const timeline = order.timeline || [];
    const notes    = order.notes || [];

    const totalPaid     = parseFloat(order.amountBHD || order.amountPaid || 0) || 0;
    const totalRefunded = refunds.filter(r => r.status === 'completed')
      .reduce((s, r) => s + (parseFloat(r.refundAmount) || 0), 0);
    const remaining     = +(totalPaid - totalRefunded).toFixed(3);

    return {
      statusCode: 200, headers: h,
      body: JSON.stringify({
        order,
        refunds,
        timeline,
        activity,
        notes,
        summary: { totalPaid, totalRefunded: +totalRefunded.toFixed(3), remaining },
        eligibility,
        risk,
      }),
    };
  } catch (e) {
    console.error('[order-detail]', e.message);
    return { statusCode: 500, headers: h, body: JSON.stringify({ error: e.message }) };
  }
};

exports.handler = withSentry(handleRequest, 'order-detail');
