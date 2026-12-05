// ═══════════════════════════════════════════════════════════════
// add-order-note.js  v1.0
// POST { orderId, note } — إضافة ملاحظة داخلية للطلب (لا تظهر للعميل)
// Header: x-admin-secret
// ═══════════════════════════════════════════════════════════════

const { requireAdmin, corsHeaders } = require('./auth-helper');

const { withSentry } = require('./sentry-init');
async function handleRequest(event) {
  const origin = event.headers?.origin || '*';
  const h = corsHeaders(origin, 'POST, OPTIONS');

  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: h, body: '' };
  if (event.httpMethod !== 'POST')    return { statusCode: 405, headers: h, body: '{}' };

  const auth = await requireAdmin(event);
  if (!auth.ok) return { statusCode: 401, headers: h, body: JSON.stringify({ error: 'Unauthorized' }) };

  let body = {};
  try { body = JSON.parse(event.body || '{}'); }
  catch { return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Bad JSON' }) }; }

  const { orderId, note } = body;
  const author = auth.email !== 'master' ? auth.email : (body.author || 'admin');
  if (!orderId || !note || !note.trim()) {
    return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'orderId and note are required' }) };
  }

  const fb = require('./firebase-admin-helper');
  const order = await fb.getOrder(orderId);
  if (!order) return { statusCode: 404, headers: h, body: JSON.stringify({ error: 'Order not found' }) };

  try {
    await fb.addOrderNote(orderId, note.trim(), author, true);
    await fb.addActivityLog({ orderId, admin: author, action: 'Note Added' });
    return { statusCode: 200, headers: h, body: JSON.stringify({ success: true }) };
  } catch (e) {
    return { statusCode: 500, headers: h, body: JSON.stringify({ error: e.message }) };
  }
};

exports.handler = withSentry(handleRequest, 'add-order-note');
