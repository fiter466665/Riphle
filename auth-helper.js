// ═══════════════════════════════════════════════════════════════
// auth-helper.js  v1.0 — التحقق من صلاحية الأدمن (RBAC)
// يدعم طريقتين:
//   1) x-admin-secret === ADMIN_SECRET   → super_admin (صلاحية كاملة، توافقاً مع الإصدار السابق)
//   2) x-admin-token   → يُطابَق بمجموعة admins في Firestore، ويحمل دوراً محدداً
// ═══════════════════════════════════════════════════════════════

const crypto = require('crypto');
const fb = require('./firebase-admin-helper');

const ROLE_RANK = { super_admin: 4, manager: 3, support: 2, moderator: 1 };

// مقارنة ثابتة الزمن (timing-safe) — تمنع تسريب السر حرفاً بحرف عبر فروقات
// دقيقة بزمن الاستجابة. crypto.timingSafeEqual يرفض buffers بطول مختلف،
// فلو اختلف الطول نُنفّذ مقارنة وهمية بنفس المدة الزمنية تقريباً بدل ما
// نرجع فوراً (اللي كان بيسرّب معلومة الطول نفسها).
function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ''));
  const bufB = Buffer.from(String(b || ''));
  if (bufA.length !== bufB.length) {
    try { crypto.timingSafeEqual(bufA, bufA); } catch(e) {}
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * يتحقق من هوية الطالب ويُعيد { ok, role, email, isSuperAdmin }
 * requiredRoles: مصفوفة أدوار مسموحة (اختياري) — لو فارغة يكفي أي تسجيل دخول صالح
 */
async function requireAdmin(event, requiredRoles = []) {
  const masterSecret = process.env.ADMIN_SECRET || '';
  const givenSecret   = event.headers?.['x-admin-secret'] || '';
  const givenToken    = event.headers?.['x-admin-token']  || '';

  // ── المسار ١: السر الرئيسي (Super Admin دائماً) ──
  if (masterSecret && givenSecret && safeEqual(givenSecret, masterSecret)) {
    return { ok: true, role: 'super_admin', email: 'master', isSuperAdmin: true };
  }

  // ── المسار ٢: توكن مشرف مسجّل بدور محدد ──
  if (givenToken) {
    const adm = await fb.getAdminByToken(givenToken);
    if (adm) {
      const role = adm.role || 'support';
      if (requiredRoles.length && !requiredRoles.includes(role)) {
        return { ok: false, error: 'insufficient_role', role, email: adm.email };
      }
      return { ok: true, role, email: adm.email, isSuperAdmin: role === 'super_admin' };
    }
  }

  return { ok: false, error: 'unauthorized' };
}

function corsHeaders(origin, methods = 'GET, OPTIONS') {
  return {
    'Access-Control-Allow-Origin':  fb.safeOrigin(origin),
    'Access-Control-Allow-Headers': 'Content-Type, x-admin-secret, x-admin-token',
    'Access-Control-Allow-Methods': methods,
    'Content-Type': 'application/json; charset=utf-8',
  };
}

module.exports = { requireAdmin, corsHeaders, ROLE_RANK, safeEqual };
