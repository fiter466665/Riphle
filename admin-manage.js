// ═══════════════════════════════════════════════════════════════
// admin-manage.js  v1.0 — إدارة رموز وصول المشرفين (RBAC للاسترداد)
// GET    ?list=1                              → قائمة المشرفين
// POST   { email, role, action:'create' }     → إنشاء مشرف جديد (يُعيد التوكن مرة واحدة)
// POST   { id, role, active, action:'update' }→ تعديل دور/حالة مشرف
// POST   { id, action:'delete' }               → حذف مشرف
// POST   { id, action:'regenerate' }           → توليد توكن جديد
// Header: x-admin-secret فقط (Super Admin — لا يُسمح بتوكن هنا لمنع تصعيد الصلاحيات)
// ═══════════════════════════════════════════════════════════════

const fb = require('./firebase-admin-helper');
const { safeEqual } = require('./auth-helper');

const { withSentry } = require('./sentry-init');
function cors(origin) {
  return {
    'Access-Control-Allow-Origin':  fb.safeOrigin(origin),
    'Access-Control-Allow-Headers': 'Content-Type, x-admin-secret',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Content-Type': 'application/json; charset=utf-8',
  };
}

function genToken() {
  return 'atk_' + require('crypto').randomBytes(24).toString('hex');
}

const VALID_ROLES = ['super_admin', 'manager', 'support', 'moderator'];

async function handleRequest(event) {
  const origin = event.headers?.origin || '*';
  const h = cors(origin);

  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: h, body: '' };

  // ── هذا الملف يقبل فقط ADMIN_SECRET الرئيسي (Super Admin) — لا تفويض أدوار أخرى ──
  // 🔒 مقارنة ثابتة الزمن (نفس safeEqual المستخدمة بباقي نظام RBAC) — هذا
  // الملف تحديداً هو الأخطر (إنشاء/حذف مشرفين)، فلا يصح يكون الوحيد اللي
  // يقارن السر بمقارنة نص عادية عرضة نظرياً لهجوم توقيت.
  const adminSecret  = event.headers?.['x-admin-secret'] || '';
  const serverSecret = process.env.ADMIN_SECRET || '';
  if (!serverSecret || !safeEqual(adminSecret, serverSecret)) {
    return { statusCode: 401, headers: h, body: JSON.stringify({ error: 'Super Admin access only' }) };
  }

  if (event.httpMethod === 'GET') {
    const admins = await fb.listAdmins();
    return { statusCode: 200, headers: h, body: JSON.stringify({ admins }) };
  }

  if (event.httpMethod !== 'POST') return { statusCode: 405, headers: h, body: '{}' };

  let body = {};
  try { body = JSON.parse(event.body || '{}'); }
  catch { return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Bad JSON' }) }; }

  const { action, id, email, role, active } = body;

  try {
    if (action === 'create') {
      if (!email) return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'email required' }) };
      if (!VALID_ROLES.includes(role)) return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Invalid role' }) };
      const token = genToken();
      const adminId = await fb.upsertAdmin({ email, role, token, active: true });
      await fb.addAuditLog({ who: 'super_admin', action: 'Admin Created', target: email, role });
      return { statusCode: 200, headers: h, body: JSON.stringify({ success: true, id: adminId, token }) };
    }

    if (action === 'regenerate') {
      if (!id) return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'id required' }) };
      const token = genToken();
      await fb.upsertAdmin({ id, token });
      await fb.addAuditLog({ who: 'super_admin', action: 'Admin Token Regenerated', target: id });
      return { statusCode: 200, headers: h, body: JSON.stringify({ success: true, token }) };
    }

    if (action === 'update') {
      if (!id) return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'id required' }) };
      const updates = { id };
      if (role !== undefined) {
        if (!VALID_ROLES.includes(role)) return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Invalid role' }) };
        updates.role = role;
      }
      if (active !== undefined) updates.active = !!active;
      await fb.upsertAdmin(updates);
      await fb.addAuditLog({ who: 'super_admin', action: 'Admin Updated', target: id, role, active });
      return { statusCode: 200, headers: h, body: JSON.stringify({ success: true }) };
    }

    if (action === 'delete') {
      if (!id) return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'id required' }) };
      await fb.deleteAdmin(id);
      await fb.addAuditLog({ who: 'super_admin', action: 'Admin Deleted', target: id });
      return { statusCode: 200, headers: h, body: JSON.stringify({ success: true }) };
    }

    return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Unknown action' }) };
  } catch (e) {
    console.error('[admin-manage]', e.message);
    return { statusCode: 500, headers: h, body: JSON.stringify({ error: e.message }) };
  }
};

exports.handler = withSentry(handleRequest, 'admin-manage');
