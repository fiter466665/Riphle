// ═══════════════════════════════════════════════════════════════
// log-agent-action.js — يسجّل كل فعل ينفّذه مساعد نكستور الذكي بسجل
// التدقيق (audit_log) عشان تكون كل عملية سلة/مفضلة نفّذها الذكاء
// الاصطناعي مرئية لك بلوحة الإدارة — بنفس مكان سجلات المشرفين.
// ───────────────────────────────────────────────────────────────
// تنفيذ الفعل نفسه يصير بالفرونت اند (بعد تأكيد العميل)، وهذي الدالة
// تُستدعى بعده فقط لغرض التسجيل — ما تلمس السلة أو أي بيانات حساسة.
// ═══════════════════════════════════════════════════════════════
const fb = require('./firebase-admin-helper');
const { getClientIp } = require('./request-helper');
const { withSentry } = require('./sentry-init');

const ALLOWED_TYPES = new Set(['add_to_cart', 'remove_from_cart', 'change_quantity', 'add_to_wishlist', 'go_to_checkout']);

async function handleRequest(event) {
  const origin = (event.headers && (event.headers.origin || event.headers.Origin)) || '*';
  const corsH = {
    'Access-Control-Allow-Origin': fb.safeOrigin(origin),
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: corsH, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers: corsH, body: JSON.stringify({ error: 'Method not allowed' }) };

  const clientIP = getClientIp(event);
  const rl = await fb.checkRateLimit('log-agent-action', clientIP, 40, 300, { failClosed: true });
  if (!rl.allowed) return { statusCode: 200, headers: corsH, body: JSON.stringify({ ok: false }) }; // صامت — ما نزعج العميل بخطأ لأجل تسجيل فقط

  let body;
  try { body = JSON.parse(event.body || '{}'); } catch (e) {
    return { statusCode: 400, headers: corsH, body: JSON.stringify({ error: 'Invalid JSON' }) };
  }

  const type = String(body.type || '');
  if (!ALLOWED_TYPES.has(type)) {
    return { statusCode: 400, headers: corsH, body: JSON.stringify({ error: 'Unknown action type' }) };
  }

  try {
    await fb.addAuditLog({
      who: 'ai-agent',
      action: 'AI Agent: ' + type,
      target: body.productId != null ? String(body.productId) : '',
      qty: body.qty || undefined,
      delta: body.delta || undefined,
      result: body.ok === false ? 'failed' : 'success',
      ip: clientIP,
    });
  } catch (e) {
    // فشل التسجيل لا يجب أن يزعج العميل أبداً — الفعل نفسه صار خلاص
    console.warn('[log-agent-action] addAuditLog failed:', e.message);
  }

  return { statusCode: 200, headers: corsH, body: JSON.stringify({ ok: true }) };
};

exports.handler = withSentry(handleRequest, 'log-agent-action');
