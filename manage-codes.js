// ═══════════════════════════════════════════════════════
// manage-codes.js — إضافة / جلب أكواد المنتجات
// POST { action: 'add', productId, codes: ['CODE1','CODE2'] } — إضافة أكواد
// POST { action: 'stock'|'list', productId } — عدد/قائمة الأكواد المتاحة
// التفويض: هيدر x-admin-secret (نفس نمط admin-manage.js وadmin-stats.js)
// ENV: ADMIN_SECRET (نفس متغير باقي لوحة الإدارة — لا تستخدم متغير منفصل)
// ⚠️ لا يوجد أي قيمة افتراضية للمفتاح: لو ADMIN_SECRET غير مضبوط بالبيئة،
//    كل الطلبات تُرفض تلقائياً (fail-closed) بدل ما تُقبل بمفتاح معروف.
//
// 🚨 (فحص أمني 1 أغسطس 2026) — قبل هذا التعديل، الدالة كانت تقبل adminKey
// من query string بطلب GET (يُسجَّل بسجلات المتصفح/CDN/Referer)، والأخطر:
// شرِيط `shared.js` العام (يصل لأي زائر) كان فيه القيمة الحقيقية للسر
// مكتوبة صراحة نصاً `adminKey: '<القيمة القديمة المسرّبة>'` بمكانين — أي زائر يفتح
// DevTools ويشوف مصدر الصفحة يقدر يسحب أكواد منتجات حقيقية (PS Plus/Steam
// إلخ) مجاناً عبر action=list. حُذف الرابط GET بالكامل، والسر الآن يُرسل
// حصراً عبر هيدر x-admin-secret من sessionStorage (نفس نمط admin-manage.js)،
// ما يظهر أبداً بكود JavaScript المصدر ولا بأي سجل.
// ═══════════════════════════════════════════════════════
function cors(o) {
  return { 'Access-Control-Allow-Origin': o || '*', 'Access-Control-Allow-Headers': 'Content-Type, x-admin-secret', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Content-Type': 'application/json; charset=utf-8' };
}

const FB_PROJECT = () => process.env.FIREBASE_PROJECT_ID || 'nextor-store';
const FB_KEY     = () => process.env.FIREBASE_API_KEY    || '';
const FB_BASE    = () => `https://firestore.googleapis.com/v1/projects/${FB_PROJECT()}/databases/(default)/documents`;
const fbHelper = require('./firebase-admin-helper');
const { safeEqual } = require('./auth-helper');

const { withSentry } = require('./sentry-init');
// يتحقق من صحة المفتاح المُرسَل عبر الهيدر — يرفض دائماً لو ما فيه ADMIN_SECRET مضبوط بالبيئة
// 🔒 مقارنة ثابتة الزمن (safeEqual) بدل === العادية
function isAuthorized(givenKey) {
  const real = process.env.ADMIN_SECRET || '';
  if (!real) { console.error('[manage-codes] 🚨 ADMIN_SECRET غير مضبوط بالبيئة — رفض كل الطلبات'); return false; }
  return !!givenKey && safeEqual(givenKey, real);
}

async function handleRequest(event) {
  const origin = event.headers?.origin || '*';
  const h = cors(origin);
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: h, body: '' };

  const adminKey = event.headers?.['x-admin-secret'] || '';
  if (!isAuthorized(adminKey)) {
    return { statusCode: 403, headers: h, body: JSON.stringify({ error: 'Unauthorized' }) };
  }

  // GET — جلب قائمة أكواد / مخزون (التفويض بالهيدر فقط، لا query params حساسة)
  if (event.httpMethod === 'GET') {
    const qs        = event.queryStringParameters || {};
    const action    = qs.action || 'stock';
    const productId = qs.productId || '';

    const codes = await queryCodesFromFirestore(productId, action === 'list' ? 'all' : 'available', 200);
    return {
      statusCode: 200, headers: h,
      body: JSON.stringify({ productId, count: codes.length, codes: action === 'list' ? codes : undefined })
    };
  }

  // POST — إضافة أكواد / مخزون
  if (event.httpMethod === 'POST') {
    let body;
    try { body = JSON.parse(event.body || '{}'); } catch { return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Invalid JSON' }) }; }

    const { action, productId, codes } = body;

    if (action === 'stock') {
      const available = await queryCodesFromFirestore(productId, 'available', 1000);
      const used      = await queryCodesFromFirestore(productId, 'used',      1000);
      return {
        statusCode: 200, headers: h,
        body: JSON.stringify({ productId, available: available.length, used: used.length, total: available.length + used.length })
      };
    }

    if (action === 'add') {
      if (!productId || !Array.isArray(codes) || !codes.length) {
        return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Missing productId or codes array' }) };
      }

      const added = [];
      const dupes = [];

      for (const rawCode of codes) {
        const code = String(rawCode).trim().toUpperCase();
        if (!code) continue;

        const docId = `${productId}_${code.replace(/[^A-Z0-9]/g, '_')}`;
        const success = await addCodeToFirestore(docId, { product_id: String(productId), code, is_used: false, added_at: new Date().toISOString() });
        if (success) added.push(code);
        else dupes.push(code);
      }

      return {
        statusCode: 200, headers: h,
        body: JSON.stringify({ success: true, added: added.length, duplicates: dupes.length, addedCodes: added })
      };
    }

    if (action === 'delete') {
      const { code } = body;
      if (!code || !productId) return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Missing code or productId' }) };
      const docId = `${productId}_${String(code).trim().toUpperCase().replace(/[^A-Z0-9]/g, '_')}`;
      await deleteCodeFromFirestore(docId);
      return { statusCode: 200, headers: h, body: JSON.stringify({ success: true }) };
    }

    return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Unknown action' }) };
  }

  return { statusCode: 405, headers: h, body: JSON.stringify({ error: 'Method not allowed' }) };
};

async function addCodeToFirestore(docId, data) {
  const admin = fbHelper.getAdmin && fbHelper.getAdmin();
  if (admin) {
    try {
      await admin.firestore().collection('codes').doc(String(docId)).set({ product_id: data.product_id, code: data.code, is_used: false, added_at: data.added_at });
      return true;
    } catch(e) { console.warn('admin.addCode', e.message); return false; }
  }
  if (!FB_KEY()) return false;
  try {
    const r = await fetch(`${FB_BASE()}/codes?documentId=${encodeURIComponent(docId)}&key=${FB_KEY()}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: {
        product_id: { stringValue: data.product_id },
        code:       { stringValue: data.code },
        is_used:    { booleanValue: false },
        added_at:   { stringValue: data.added_at },
      }})
    });
    return r.ok;
  } catch(e) { return false; }
}

async function deleteCodeFromFirestore(docId) {
  const admin = fbHelper.getAdmin && fbHelper.getAdmin();
  if (admin) {
    try { await admin.firestore().collection('codes').doc(String(docId)).delete(); return true; } catch(e) { console.warn('admin.deleteCode', e.message); return false; }
  }
  if (!FB_KEY()) return false;
  try { await fetch(`${FB_BASE()}/codes/${docId}?key=${FB_KEY()}`, { method: 'DELETE' }); return true; } catch(e) { return false; }
}

async function queryCodesFromFirestore(productId, filter, limit) {
  const admin = fbHelper.getAdmin && fbHelper.getAdmin();
  if (admin) {
    try {
      let q = admin.firestore().collection('codes').where('product_id', '==', String(productId));
      if (filter === 'available') q = q.where('is_used', '==', false);
      if (filter === 'used') q = q.where('is_used', '==', true);
      if (limit) q = q.limit(limit);
      const snap = await q.get();
      const out = [];
      snap.forEach(d => out.push({ docId: d.id, ...d.data() }));
      return out;
    } catch(e) { console.warn('admin.queryCodes', e.message); }
  }
  if (!FB_KEY()) return [];
  try {
    const filters = [
      { fieldFilter: { field: { fieldPath: 'product_id' }, op: 'EQUAL', value: { stringValue: String(productId) } } }
    ];
    if (filter === 'available') filters.push({ fieldFilter: { field: { fieldPath: 'is_used' }, op: 'EQUAL', value: { booleanValue: false } } });
    if (filter === 'used')      filters.push({ fieldFilter: { field: { fieldPath: 'is_used' }, op: 'EQUAL', value: { booleanValue: true  } } });

    const r = await fetch(`${FB_BASE()}:runQuery?key=${FB_KEY()}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'codes' }], where: { compositeFilter: { op: 'AND', filters } }, limit } })
    });
    const results = await r.json();
    return (Array.isArray(results) ? results : []).filter(d => d.document).map(d => {
      const f = d.document.fields || {};
      return { docId: d.document.name.split('/').pop(), code: f.code?.stringValue || '', is_used: f.is_used?.booleanValue || false, order_id: f.order_id?.stringValue || '' };
    });
  } catch(e) { return []; }
}

exports.handler = withSentry(handleRequest, 'manage-codes');
