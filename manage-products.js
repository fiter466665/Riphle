// ═══════════════════════════════════════════════════════════════
// manage-products.js — إدارة المنتجات (حفظ/حذف) بشكل دائم وموثوق
// ------------------------------------------------------------------
// ⚠️ ليش هذا الملف ضروري:
// لوحة الإدارة عندها طريقتين لتسجيل الدخول: Google (Firebase Auth حقيقي)
// وكلمة سر محلية (SHA-256 يُقارَن بالمتصفح فقط — بدون Firebase Auth إطلاقاً).
// قواعد أمان Firestore (firestore.rules) تشترط request.auth != null للكتابة
// على products/meta، فلما الأدمن يدخل بكلمة السر، كل كتابة مباشرة من المتصفح
// لـ Firestore (حذف منتج / حفظ منتج جديد) تُرفض بصمت (تُطبع تحذير بالـ console
// بس ما توصل رسالة للمستخدم) — فيرجع المنتج المحذوف، أو ما يبقى المنتج المُضاف،
// خصوصاً بجهاز/متصفح ثاني أو بعد مسح بيانات المتصفح.
//
// هذا endpoint يستخدم Admin SDK (يتجاوز قواعد الأمان تماماً، بروتوكول موثوق
// من السيرفر) ومحمي بنفس هيدر x-admin-secret/x-admin-token المستخدم بباقي
// نقاط الإدارة (admin-manage, refund-request-review, ...).
//
// GET    ?list=1                                → كل المنتجات + قائمة المحذوفين
// POST   { action:'save',   id, data }          → حفظ/تحديث منتج (دائم)
// POST   { action:'delete', id }                → حذف منتج + تسجيله بقائمة المحذوفين الدائمة
// POST   { action:'restore', id }               → استرجاع منتج من قائمة المحذوفين
// ═══════════════════════════════════════════════════════════════

const fb = require('./firebase-admin-helper');
const { requireAdmin, corsHeaders } = require('./auth-helper');

const { withSentry } = require('./sentry-init');
async function handleRequest(event) {
  const origin = event.headers?.origin || '*';
  const h = corsHeaders(origin, 'GET, POST, OPTIONS');

  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: h, body: '' };

  const auth = await requireAdmin(event, ['super_admin', 'manager', 'support', 'moderator']);
  if (!auth.ok) {
    return { statusCode: 401, headers: h, body: JSON.stringify({ error: 'Unauthorized', code: auth.error || 'unauthorized' }) };
  }

  if (event.httpMethod === 'GET') {
    const qs = event.queryStringParameters || {};
    if (qs.list === '1') {
      const [products, deletedIds] = await Promise.all([
        fb.listProductsAdmin(),
        fb.getDeletedProductIds(),
      ]);
      return { statusCode: 200, headers: h, body: JSON.stringify({ products: products || [], deletedIds }) };
    }
    return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Missing ?list=1' }) };
  }

  if (event.httpMethod !== 'POST') return { statusCode: 405, headers: h, body: '{}' };

  let body = {};
  try { body = JSON.parse(event.body || '{}'); }
  catch { return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Bad JSON' }) }; }

  const { action, id, data } = body;
  if (!id) return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'id required' }) };

  try {
    if (action === 'save') {
      if (!data || typeof data !== 'object') {
        return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'data required' }) };
      }
      await fb.saveProductAdmin(id, data);
      // لو كان محذوفاً قبل ولحقناه نضيفه من جديد، شيله من قائمة المحذوفين
      const deletedIds = await fb.getDeletedProductIds();
      if (deletedIds.includes(String(id))) {
        await fb.saveDeletedProductIds(deletedIds.filter(x => x !== String(id)));
      }
      await fb.addAuditLog({ who: auth.email, action: 'Product Saved', target: String(id) });
      return { statusCode: 200, headers: h, body: JSON.stringify({ success: true }) };
    }

    if (action === 'delete') {
      await fb.deleteProductAdmin(id);
      const deletedIds = await fb.getDeletedProductIds();
      const sid = String(id);
      if (!deletedIds.includes(sid)) {
        deletedIds.push(sid);
        await fb.saveDeletedProductIds(deletedIds);
      }
      await fb.addAuditLog({ who: auth.email, action: 'Product Deleted', target: sid });
      return { statusCode: 200, headers: h, body: JSON.stringify({ success: true, deletedIds }) };
    }

    if (action === 'restore') {
      const deletedIds = (await fb.getDeletedProductIds()).filter(x => x !== String(id));
      await fb.saveDeletedProductIds(deletedIds);
      await fb.addAuditLog({ who: auth.email, action: 'Product Restored', target: String(id) });
      return { statusCode: 200, headers: h, body: JSON.stringify({ success: true, deletedIds }) };
    }

    return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Unknown action' }) };
  } catch (e) {
    console.error('[manage-products]', e.message);
    return { statusCode: 500, headers: h, body: JSON.stringify({ error: e.message }) };
  }
};

exports.handler = withSentry(handleRequest, 'manage-products');
