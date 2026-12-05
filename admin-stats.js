// ═══════════════════════════════════════════════════════════════
// admin-stats.js  v2.0
// GET  /.netlify/functions/admin-stats                     → إحصاءات المبيعات
// GET  /?orders=1&limit=50&status=paid                      → قائمة الطلبات
// GET  /?refunds=1                                          → تحليلات الاسترداد
// GET  /?refundsList=1&status=&limit=                       → سجل كل الاستردادات
// GET  /?refundAlerts=1                                     → تنبيهات نسبة الاسترداد لكل منتج
// GET  /?refundRequests=1&status=pending_review             → طلبات استرداد العملاء (Self-Service)
// GET  /?refundFunnel=1                                      → تحليلات شاملة (أسباب، دول، معدلات، طرق دفع)
// Header: x-admin-secret أو x-admin-token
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

  const fb = require('./firebase-admin-helper');
  const p  = event.queryStringParameters || {};

  try {
    if (p.orders === '1') {
      const orders = await fb.queryOrders({ status: p.status || undefined, limit: Math.min(200, parseInt(p.limit || '50')) });
      return { statusCode: 200, headers: h, body: JSON.stringify({ orders, count: orders.length }) };
    }

    if (p.refunds === '1') {
      const stats = await fb.getRefundAnalytics();
      return { statusCode: 200, headers: h, body: JSON.stringify(stats) };
    }

    if (p.refundsList === '1') {
      const refunds = await fb.listAllRefunds({ status: p.status || undefined, limit: Math.min(300, parseInt(p.limit || '200')) });
      return { statusCode: 200, headers: h, body: JSON.stringify({ refunds, count: refunds.length }) };
    }

    if (p.refundAlerts === '1') {
      // ── تنبيهات ذكية: نسبة استرداد مرتفعة لمنتج معيّن ──
      const threshold  = parseFloat(p.threshold || '15');
      const breakdown  = await fb.getProductRefundBreakdown(threshold);
      const flagged    = breakdown.filter(b => b.flagged);
      return { statusCode: 200, headers: h, body: JSON.stringify({ breakdown, flagged, threshold }) };
    }

    if (p.refundRequests === '1') {
      // ── طلبات استرداد العملاء (Self-Service) بانتظار المراجعة ──
      const requests = await fb.listRefundRequests({ status: p.status || undefined, limit: Math.min(200, parseInt(p.limit || '100')) });
      return { statusCode: 200, headers: h, body: JSON.stringify({ requests, count: requests.length }) };
    }

    if (p.refundFunnel === '1') {
      const analytics = await fb.getRefundFunnelAnalytics();
      return { statusCode: 200, headers: h, body: JSON.stringify(analytics || {}) };
    }

    if (p.auditLog === '1') {
      // ── سجل التدقيق الموثّق من السيرفر — Super Admin فقط ──
      if (!auth.isSuperAdmin) return { statusCode: 403, headers: h, body: JSON.stringify({ error: 'Super Admin only' }) };
      const logs = await fb.listAuditLog({ limit: Math.min(200, parseInt(p.limit || '100')) });
      return { statusCode: 200, headers: h, body: JSON.stringify({ logs, count: logs.length }) };
    }

    // ── إحصاءات المبيعات (افتراضي) ──
    const stats = await fb.getSalesStats();
    return { statusCode: 200, headers: h, body: JSON.stringify(stats) };

  } catch(e) {
    console.error('[admin-stats]', e.message);
    return { statusCode: 500, headers: h, body: JSON.stringify({ error: e.message }) };
  }
};

exports.handler = withSentry(handleRequest, 'admin-stats');
