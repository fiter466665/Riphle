/*
 firebase-admin-helper.js  v2.0
 Firestore helper — Admin SDK + REST fallback
 Added: queryOrders, getSalesStats, processRefund, listOrdersByStatus
*/
const fetch = global.fetch || require('node-fetch');

let admin = null;
let hasAdmin = false;

function initAdminOnce() {
  if (hasAdmin) return;
  const svc = process.env.FIREBASE_SERVICE_ACCOUNT || process.env.GOOGLE_APPLICATION_CREDENTIALS || '';
  if (!svc) { hasAdmin = false; return; }
  try {
    const sa = svc.trim().startsWith('{') ? JSON.parse(svc) : JSON.parse(Buffer.from(svc,'base64').toString('utf8'));
    admin = require('firebase-admin');
    if (!admin.apps.length) admin.initializeApp({ credential: admin.credential.cert(sa) });
    hasAdmin = true;
  } catch(e) { console.warn('[fb-helper] admin init failed:', e.message); hasAdmin = false; }
}
initAdminOnce();

const FB_PROJECT = () => process.env.FIREBASE_PROJECT_ID || 'nextor-store';
const FB_KEY     = () => process.env.FIREBASE_API_KEY    || '';
const FB_BASE    = () => `https://firestore.googleapis.com/v1/projects/${FB_PROJECT()}/databases/(default)/documents`;

function parseFirestoreDoc(doc) {
  if (!doc?.fields) return null;
  const obj = {};
  for (const [k, v] of Object.entries(doc.fields)) {
    obj[k] = v.stringValue ?? v.integerValue ?? v.doubleValue ?? v.booleanValue ?? null;
  }
  return obj;
}

// ── getOrder ──────────────────────────────────────────
async function getOrder(orderId) {
  initAdminOnce();
  if (hasAdmin) {
    try {
      const doc = await admin.firestore().collection('orders').doc(orderId).get();
      if (!doc.exists) return null;
      return { id: doc.id, ...doc.data() };
    } catch(e) { console.warn('admin.getOrder', e.message); return null; }
  }
  if (!FB_KEY()) return null;
  try {
    const r = await fetch(`${FB_BASE()}/orders/${orderId}?key=${FB_KEY()}`);
    if (!r.ok) return null;
    return parseFirestoreDoc(await r.json());
  } catch(e) { console.warn('rest.getOrder', e.message); return null; }
}

// ── getProduct — لجلب السعر الحقيقي من فايرستور (مصدر موثوق للتحقق من الدفع) ──
async function getProduct(productId) {
  initAdminOnce();
  if (hasAdmin) {
    try {
      const doc = await admin.firestore().collection('products').doc(String(productId)).get();
      if (!doc.exists) return null;
      return { id: doc.id, ...doc.data() };
    } catch(e) { console.warn('admin.getProduct', e.message); return null; }
  }
  if (!FB_KEY()) return null;
  try {
    const r = await fetch(`${FB_BASE()}/products/${productId}?key=${FB_KEY()}`);
    if (!r.ok) return null;
    return parseFirestoreDoc(await r.json());
  } catch(e) { console.warn('rest.getProduct', e.message); return null; }
}

// ── saveProductAdmin / deleteProductAdmin / deletedIds tombstone ──
// تُستخدم من manage-products.js عبر Admin SDK (يتجاوز قواعد أمان Firestore
// من جهة العميل، اللي تتطلب Firebase Auth حقيقي — تسجيل الدخول بكلمة السر
// بلوحة الإدارة ما يسوي Firebase Auth فعلي، فكانت كل كتابات المنتج من المتصفح
// تفشل بصمت. الكتابة من هنا بالسيرفر (Admin SDK) موثوقة دائماً).
async function saveProductAdmin(productId, data) {
  initAdminOnce();
  if (!hasAdmin) throw new Error('Admin SDK not configured (FIREBASE_SERVICE_ACCOUNT missing)');
  const clean = { ...data };
  delete clean.codes; // الأكواد تُخزَّن بمجموعة منفصلة
  await admin.firestore().collection('products').doc(String(productId)).set(
    { ...clean, id: String(productId), _at: admin.firestore.FieldValue.serverTimestamp() },
    { merge: true }
  );
  return true;
}

async function deleteProductAdmin(productId) {
  initAdminOnce();
  if (!hasAdmin) throw new Error('Admin SDK not configured (FIREBASE_SERVICE_ACCOUNT missing)');
  await admin.firestore().collection('products').doc(String(productId)).delete();
  return true;
}

async function getDeletedProductIds() {
  initAdminOnce();
  if (!hasAdmin) return [];
  try {
    const doc = await admin.firestore().collection('meta').doc('deletedProducts').get();
    if (!doc.exists) return [];
    const ids = doc.data()?.ids || [];
    return Array.isArray(ids) ? ids.map(String) : [];
  } catch(e) { console.warn('admin.getDeletedProductIds', e.message); return []; }
}

async function saveDeletedProductIds(ids) {
  initAdminOnce();
  if (!hasAdmin) throw new Error('Admin SDK not configured (FIREBASE_SERVICE_ACCOUNT missing)');
  await admin.firestore().collection('meta').doc('deletedProducts').set(
    { ids: (ids || []).map(String), _at: admin.firestore.FieldValue.serverTimestamp() },
    { merge: true }
  );
  return true;
}

async function listProductsAdmin() {
  initAdminOnce();
  if (!hasAdmin) return null;
  try {
    const snap = await admin.firestore().collection('products').get();
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch(e) { console.warn('admin.listProductsAdmin', e.message); return null; }
}

// ── getUserXPTotal ───────────────────────────────────
// يقرأ إجمالي XP الحقيقي للمستخدم من Firestore (نفس مسار/تنسيق المفتاح
// المستخدم بـ fb_saveUserXPData/fb_loadUserXPData بـ firebase.js من جهة العميل)
// عبر Admin SDK — يُستخدم للتحقق من خصم XP وقت إنشاء طلب الدفع بدلاً من
// الثقة بالقيمة القادمة من المتصفح مباشرة (كانت ثغرة تسمح بخصم مجاني بلا حد).
async function getUserXPTotal(identifier) {
  if (!identifier) return 0;
  initAdminOnce();
  if (!hasAdmin) return 0;
  try {
    const key = String(identifier).toLowerCase().replace(/[.#$\[\]]/g, '_');
    const doc = await admin.firestore().collection('user_xp').doc(key).get();
    if (!doc.exists) return 0;
    const xp = Number(doc.data()?.xp || 0);
    return isNaN(xp) ? 0 : xp;
  } catch (e) {
    console.warn('admin.getUserXPTotal', e.message);
    return 0;
  }
}

// ── getAdminFirestore ───────────────────────────────────
// يرجّع كائن admin.firestore() الحقيقي (لاستخدام FieldValue.arrayUnion وغيرها
// من مزايا Admin SDK المباشرة) أو null لو Admin SDK غير مهيّأ. أي ملف جديد
// يحتاج عمليات أعقد من get/set البسيطة (مثل push-engine.js) يستخدم هذي بدل
// ما يسوي require('firebase-admin') + initializeApp() خاصة فيه — تهيئتين
// منفصلتين لنفس العملية ترمي خطأ "already initialized".
function getAdminFirestore() {
  initAdminOnce();
  return hasAdmin ? admin.firestore() : null;
}
function getAdminSDK() {
  initAdminOnce();
  return hasAdmin ? admin : null;
}

// ── verifyIdToken ───────────────────────────────────────
// يتحقق من صحة توكن Firebase ID الحقيقي ويرجّع الـ uid الموثّق منه —
// بدل الاعتماد على uid يرسله العميل مباشرة بجسم الطلب (قابل للتزوير:
// أي زائر يعرف/يخمّن uid عميل ثاني يقدر ينتحل هويته). يُستخدم بنقاط
// نهاية مثل push-subscribe.js/push-unsubscribe.js.
// يرجّع { ok:true, uid } أو { ok:false, error }.
async function verifyIdToken(idToken) {
  initAdminOnce();
  if (!hasAdmin) return { ok: false, error: 'admin_sdk_unavailable' };
  if (!idToken || typeof idToken !== 'string') return { ok: false, error: 'missing_token' };
  try {
    const decoded = await admin.auth().verifyIdToken(idToken);
    return {
      ok: true,
      uid: decoded.uid,
      email: decoded.email || null,
      // يُستخدم للتحقق من هوية المشرفين: لا نثق ببريد غير موثَّق أبداً
      emailVerified: decoded.email_verified === true,
      claims: { super_admin: decoded.super_admin === true },
      provider: (decoded.firebase && decoded.firebase.sign_in_provider) || null,
    };
  } catch (e) {
    return { ok: false, error: 'invalid_token' };
  }
}

// ── firestoreGet / firestoreSet ────────────────────────
// أدوات عامة للقراءة/الكتابة المباشرة عبر Admin SDK — تُستخدم من ملفات
// مساعدة أخرى (مثل xp-engine.js) بدل ما كل ملف يسوي تهيئة Admin SDK خاصة
// فيه (قد يسبب تعارض "already initialized" لو صار أكثر من تهيئة بنفس العملية).
async function firestoreGet(collection, docId) {
  initAdminOnce();
  if (!hasAdmin) return null;
  try {
    const doc = await admin.firestore().collection(collection).doc(String(docId)).get();
    return doc.exists ? doc.data() : null;
  } catch(e) { console.warn(`[fb-helper] firestoreGet(${collection}/${docId})`, e.message); return null; }
}

async function firestoreSet(collection, docId, data, merge = true) {
  initAdminOnce();
  if (!hasAdmin) throw new Error('Admin SDK not configured (FIREBASE_SERVICE_ACCOUNT missing)');
  await admin.firestore().collection(collection).doc(String(docId)).set(data, { merge });
  return true;
}

// ── updateOrder ───────────────────────────────────────
async function updateOrder(orderId, updates) {
  initAdminOnce();
  if (hasAdmin) {
    try {
      await admin.firestore().collection('orders').doc(orderId).set(updates, { merge: true });
      return true;
    } catch(e) { console.warn('admin.updateOrder', e.message); return false; }
  }
  if (!FB_KEY()) return false;
  try {
    const fields = {};
    for (const [k, v] of Object.entries(updates)) {
      if (typeof v === 'number')  fields[k] = { doubleValue: v };
      else if (typeof v === 'boolean') fields[k] = { booleanValue: v };
      else fields[k] = { stringValue: String(v) };
    }
    const masks = Object.keys(updates).map(k => `updateMask.fieldPaths=${k}`).join('&');
    await fetch(`${FB_BASE()}/orders/${orderId}?key=${FB_KEY()}&${masks}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields }),
    });
    return true;
  } catch(e) { console.warn('rest.updateOrder', e.message); return false; }
}

// ── claimCodesAtomic ───────────────────────────────────
// ⚠️ يستبدل النمط القديم (getAvailableCodes ثم markCodesAsUsed كخطوتين منفصلتين)
// اللي فيه سباق حقيقي: طلبين بنفس اللحظة يقدروا يقرؤوا نفس الكود "متاح" قبل ما
// أي منهم يعلّمه كمستخدم، فيتسلّم نفس الكود لعميلين مختلفين.
// هذي الدالة تقرأ وتحجز الكود بخطوة واحدة ذرية (atomic) فما فيه نافذة سباق.
async function claimCodesAtomic(productId, quantity, orderId, email) {
  initAdminOnce();

  // ── المسار الأساسي: معاملة Firestore حقيقية (Admin SDK) ──
  if (hasAdmin) {
    try {
      const db = admin.firestore();
      const claimed = await db.runTransaction(async (t) => {
        const q = db.collection('codes')
          .where('product_id', '==', productId)
          .where('is_used', '==', false)
          .limit(quantity);
        const snap = await t.get(q); // القراءة داخل نفس المعاملة — Firestore يعيد المحاولة تلقائياً لو تغيّرت هذي المستندات قبل الالتزام
        if (snap.size < quantity) return null; // مخزون غير كافٍ — لا نلتزم بأي كتابة
        const out = [];
        snap.docs.forEach((d) => {
          t.update(d.ref, { is_used: true, order_id: orderId, used_by: email, used_at: new Date().toISOString() });
          out.push({ docId: d.id, code: d.data().code });
        });
        return out;
      });
      return claimed || [];
    } catch(e) { console.warn('admin.claimCodesAtomic', e.message); return []; }
  }

  // ── مسار REST الاحتياطي: قفل تفاؤلي (optimistic concurrency) لكل مستند على حدة ──
  // نجلب مرشحين أكثر من المطلوب، ونحاول "حجز" كل واحد بشرط أن updateTime لم يتغيّر
  // منذ قراءته؛ لو تغيّر (يعني حجزه طلب آخر بالتوازي) ننتقل للمرشح التالي.
  if (!FB_KEY()) return [];
  try {
    const url = `${FB_BASE()}/codes?key=${FB_KEY()}&pageSize=${quantity * 5}`;
    const r = await fetch(url);
    if (!r.ok) return [];
    const data = await r.json();
    const candidates = (data.documents || [])
      .filter(d => {
        const f = d.fields || {};
        return f.product_id?.stringValue === productId && f.is_used?.booleanValue !== true;
      })
      .map(d => ({ docId: d.name.split('/').pop(), name: d.name, updateTime: d.updateTime, code: d.fields?.code?.stringValue || '' }));

    const claimed = [];
    for (const cand of candidates) {
      if (claimed.length >= quantity) break;
      try {
        const commitResp = await fetch(`https://firestore.googleapis.com/v1/${cand.name}?key=${FB_KEY()}&updateMask.fieldPaths=is_used&updateMask.fieldPaths=order_id&updateMask.fieldPaths=used_by&updateMask.fieldPaths=used_at&currentDocument.updateTime=${encodeURIComponent(cand.updateTime)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fields: {
            is_used:  { booleanValue: true },
            order_id: { stringValue: orderId },
            used_by:  { stringValue: email },
            used_at:  { stringValue: new Date().toISOString() },
          }}),
        });
        if (commitResp.ok) {
          claimed.push({ docId: cand.docId, code: cand.code });
        }
        // 409/400 (تعارض updateTime) = طلب آخر سبقنا لنفس الكود — تجاهل وانتقل للتالي
      } catch(e) { /* تجاهل هذا المرشح وجرّب التالي */ }
    }
    return claimed;
  } catch(e) { console.warn('rest.claimCodesAtomic', e.message); return []; }
}

// ── claimOrderForDelivery ──────────────────────────────
// ثلاث مسارات مستقلة ممكن تحاول تسلّم نفس الطلب تقريباً بنفس اللحظة:
// paypal-capture-order.js (مباشر من العميل)، paypal-webhook.js (احتياطي)،
// و reconcile-pending-orders.js (تسوية دورية كل 15 دقيقة). حجز الأكواد
// نفسه (claimCodesAtomic) ذرّي أصلاً فما فيه بيع مزدوج للكود، لكن بدون
// قفل على مستوى الطلب ممكن نظرياً يحاول مساران معالجة نفس الطلب بالتوازي
// (كل واحد يحجز مجموعة أكواد منفصلة لنفس الدفعة). هذي الدالة تقفل الطلب
// ذرياً قبل أي محاولة تسليم؛ القفل ينتهي تلقائياً بعد دقيقة لو توقفت
// العملية بمنتصف الطريق فما يعلق الطلب مقفول للأبد.
// ⚠️ fail-open عمداً على أي خطأ فني بالقفل نفسه — القفل دفاع إضافي
// (defense-in-depth)، مو الضمانة الأساسية؛ ما نريد نمنع تسليم دفعة
// حقيقية بسبب عطل بآلية القفل.
const DELIVERY_LOCK_TTL_MS = 60 * 1000;
// قفل الاسترداد — نفس الفكرة تمامًا لكن لعملية الاسترداد بدل التسليم
// (أنظر claimRefundLock تحت claimOrderForDelivery مباشرة لشرح فرق فلسفة
// fail-open/fail-closed بين الاثنين).
const REFUND_LOCK_TTL_MS = 60 * 1000;
// ⚠️ 'review' عمداً غير مدرجة هنا: تُستخدم بالكود الحالي كحالة "قبل الدفع"
// أيضاً (طلب عالي نقاط الاحتيال بانتظار إكمال العميل للدفع فعلياً بـ
// paypal-create-order.js) — لو اعتبرناها نهائية هنا، رح نمنع التقاط الدفعة
// الحقيقية لهذي الطلبات بالكامل. الحالات هنا تعني فعلاً "الدفعة اتُلقِطت
// من PayPal بالفعل" فقط.
const TERMINAL_ORDER_STATUSES = ['paid', 'delivered', 'paid_no_codes'];

async function claimOrderForDelivery(orderId) {
  initAdminOnce();

  if (hasAdmin) {
    try {
      const db = admin.firestore();
      const ref = db.collection('orders').doc(orderId);
      return await db.runTransaction(async (t) => {
        const doc = await t.get(ref);
        if (!doc.exists) return { claimed: false, reason: 'not_found' };
        const data = doc.data();
        if (TERMINAL_ORDER_STATUSES.includes(data.status)) {
          return { claimed: false, reason: 'already_processed', status: data.status, order: { id: doc.id, ...data } };
        }
        const lockAt = data._deliveryLockAt ? new Date(data._deliveryLockAt).getTime() : 0;
        if (lockAt && (Date.now() - lockAt) < DELIVERY_LOCK_TTL_MS) {
          return { claimed: false, reason: 'locked' };
        }
        t.set(ref, { _deliveryLockAt: new Date().toISOString() }, { merge: true });
        return { claimed: true, order: { id: doc.id, ...data } };
      });
    } catch(e) {
      console.warn('admin.claimOrderForDelivery', e.message);
      return { claimed: true, order: await getOrder(orderId), degraded: true };
    }
  }

  // ── REST fallback: قفل تفاؤلي بشرط updateTime (نفس نمط claimCodesAtomic) ──
  if (!FB_KEY()) return { claimed: true, order: await getOrder(orderId), degraded: true };
  try {
    const r = await fetch(`${FB_BASE()}/orders/${orderId}?key=${FB_KEY()}`);
    if (!r.ok) return { claimed: false, reason: 'not_found' };
    const raw = await r.json();
    const data = parseFirestoreDoc(raw);
    if (!data) return { claimed: false, reason: 'not_found' };
    if (TERMINAL_ORDER_STATUSES.includes(data.status)) {
      return { claimed: false, reason: 'already_processed', status: data.status, order: { id: orderId, ...data } };
    }
    const lockAt = data._deliveryLockAt ? new Date(data._deliveryLockAt).getTime() : 0;
    if (lockAt && (Date.now() - lockAt) < DELIVERY_LOCK_TTL_MS) {
      return { claimed: false, reason: 'locked' };
    }
    const commitResp = await fetch(`${FB_BASE()}/orders/${orderId}?key=${FB_KEY()}&updateMask.fieldPaths=_deliveryLockAt&currentDocument.updateTime=${encodeURIComponent(raw.updateTime)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: { _deliveryLockAt: { stringValue: new Date().toISOString() } } }),
    });
    if (!commitResp.ok) return { claimed: false, reason: 'locked' }; // طلب آخر سبقنا بالتحديث
    return { claimed: true, order: { id: orderId, ...data } };
  } catch(e) {
    console.warn('rest.claimOrderForDelivery', e.message);
    return { claimed: true, order: await getOrder(orderId), degraded: true };
  }
}

// ── قفل ذرّي للاسترداد (claimRefundLock) ──────────────────────────
// نفس فكرة claimOrderForDelivery بالضبط (معاملة Firestore Transaction تمنع
// معالجة نفس الطلب مرتين بنفس اللحظة)، لكن مع فرق فلسفي مقصود ومهم:
//
// ⚠️ هنا fail-CLOSED عمداً (عكس claimOrderForDelivery اللي fail-open) —
// التسليم فشله يعني عميل ما استلم منتج دفع له (مزعج لكن قابل للإصلاح
// بإعادة محاولة). أما الاسترداد فخطأ بآلية القفل نفسها ما يصح يخلينا
// "نكمل وكأننا قفلنا" لأن هذا بالضبط السيناريو اللي نحاول نمنعه: استدعاء
// PayPal Refund API مرتين حقيقيتين لنفس الطلب. لو ما قدرنا نتأكد من القفل،
// الأصح نرفض المحاولة ونطلب إعادة المحاولة يدويًا، مو نخاطر بأموال حقيقية.
async function claimRefundLock(orderId) {
  initAdminOnce();

  if (hasAdmin) {
    try {
      const db = admin.firestore();
      const ref = db.collection('orders').doc(orderId);
      return await db.runTransaction(async (t) => {
        const doc = await t.get(ref);
        if (!doc.exists) return { claimed: false, reason: 'not_found' };
        const data = doc.data();
        if (data.status === 'refunded') {
          return { claimed: false, reason: 'already_refunded', order: { id: doc.id, ...data } };
        }
        const lockAt = data._refundLockAt ? new Date(data._refundLockAt).getTime() : 0;
        if (lockAt && (Date.now() - lockAt) < REFUND_LOCK_TTL_MS) {
          return { claimed: false, reason: 'locked' };
        }
        t.set(ref, { _refundLockAt: new Date().toISOString() }, { merge: true });
        return { claimed: true, order: { id: doc.id, ...data } };
      });
    } catch (e) {
      console.error('admin.claimRefundLock', e.message);
      return { claimed: false, reason: 'lock_error' }; // fail-closed — راجع الشرح بالأعلى
    }
  }

  // ── REST fallback: قفل تفاؤلي بشرط updateTime (نفس نمط claimOrderForDelivery) ──
  if (!FB_KEY()) return { claimed: false, reason: 'lock_error' }; // fail-closed هنا أيضًا
  try {
    const r = await fetch(`${FB_BASE()}/orders/${orderId}?key=${FB_KEY()}`);
    if (!r.ok) return { claimed: false, reason: 'not_found' };
    const raw = await r.json();
    const data = parseFirestoreDoc(raw);
    if (!data) return { claimed: false, reason: 'not_found' };
    if (data.status === 'refunded') {
      return { claimed: false, reason: 'already_refunded', order: { id: orderId, ...data } };
    }
    const lockAt = data._refundLockAt ? new Date(data._refundLockAt).getTime() : 0;
    if (lockAt && (Date.now() - lockAt) < REFUND_LOCK_TTL_MS) {
      return { claimed: false, reason: 'locked' };
    }
    const commitResp = await fetch(`${FB_BASE()}/orders/${orderId}?key=${FB_KEY()}&updateMask.fieldPaths=_refundLockAt&currentDocument.updateTime=${encodeURIComponent(raw.updateTime)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: { _refundLockAt: { stringValue: new Date().toISOString() } } }),
    });
    if (!commitResp.ok) return { claimed: false, reason: 'locked' }; // طلب آخر سبقنا بالتحديث
    return { claimed: true, order: { id: orderId, ...data } };
  } catch (e) {
    console.error('rest.claimRefundLock', e.message);
    return { claimed: false, reason: 'lock_error' }; // fail-closed
  }
}

// إطلاق القفل بعد انتهاء محاولة الاسترداد (نجاح أو فشل) — حتى لا ننتظر
// انتهاء الـ TTL كاملاً (دقيقة) قبل ما يقدر الأدمن يجرب استرداد جزئي ثاني
// شرعي لنفس الطلب. best-effort عمدًا: فشل إطلاق القفل مو خطأ حرج، أسوأ
// حالة ينتظر الأدمن دقيقة والقفل ينتهي تلقائيًا بنفسه.
async function releaseRefundLock(orderId) {
  try { await updateOrder(orderId, { _refundLockAt: null }); }
  catch (e) { console.warn('releaseRefundLock', e.message); }
}


// تُرجع origin آمن لهيدر Access-Control-Allow-Origin بدل عكس أي origin
// يرسله الطالب بشكل أعمى. تسمح فقط بالنطاق الرسمي للمتجر (+ رابط
// معاينة Netlify بنفس اسم الموقع لو احتجته وقت التطوير)، وأي origin غير
// معروف يرجع النطاق الرسمي (مو *، ومو قيمة الطالب) كقيمة افتراضية آمنة.
const DEFAULT_SITE_ORIGIN = (process.env.SITE_URL || 'https://nextorstore.netlify.app').replace(/\/$/, '');
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || DEFAULT_SITE_ORIGIN)
  .split(',').map(s => s.trim()).filter(Boolean);

function safeOrigin(requestOrigin) {
  if (requestOrigin) {
    if (ALLOWED_ORIGINS.includes(requestOrigin)) return requestOrigin;
    // روابط معاينة Netlify لنفس الموقع، مثال: https://deploy-preview-12--nextorstore.netlify.app
    try {
      const host = new URL(DEFAULT_SITE_ORIGIN).host; // مثال: nextorstore.netlify.app
      const reqHost = new URL(requestOrigin).host;
      if (reqHost.endsWith(`--${host}`)) return requestOrigin;
    } catch(e) { /* origin غير صالح كـ URL — تجاهل ورجّع الافتراضي */ }
  }
  return ALLOWED_ORIGINS[0] || DEFAULT_SITE_ORIGIN;
}

// ── checkRateLimit ─────────────────────────────────────
// حد بسيط بالمعدل (fixed-window) لكل IP لكل endpoint — يمنع إغراق
// نقاط الدفع الحساسة (create-order/capture-order) بآلاف الطلبات بالثانية.
// ⚠️ هذا حد "ناعم" (best-effort)، مو بديل عن جدار حماية حقيقي (WAF)،
// لكنه كافٍ لمنع إساءة الاستخدام العشوائية ورفع تكلفة استدعاءات PayPal API.
// 🚨 (فحص أمني 1 أغسطس 2026) — كانت الدالة fail-open دائماً بلا استثناء عند
// أي خطأ (حتى انقطاع Firestore الكامل)، بما فيها دوال غير حرجة مثل نموذج
// التواصل والشات الذكي وتتبع الطلب — يعني أي عطل جزئي بـ Firestore يعطّل
// كل حماية spam/brute-force بالموقع دفعة واحدة. الحل: معامل failClosed
// اختياري (افتراضي false = نفس السلوك القديم، ضروري لمسارات الدفع الحقيقية
// حتى لا يوقف عطل بسيط بالحد عملية شراء حقيقية) — الدوال غير الحرجة
// (contact، AI، تتبع الطلب، البريد...) تمرره true صراحة.
async function checkRateLimit(bucketName, identifier, maxRequests, windowSeconds, opts = {}) {
  const failClosed = !!opts.failClosed;
  const failResult = failClosed ? { allowed: false, count: 0, failedClosed: true } : { allowed: true, count: 0 };
  initAdminOnce();
  const windowId = Math.floor(Date.now() / (windowSeconds * 1000));
  // 🛡️ تعقيم أجزاء المفتاح: الـ identifier قد يأتي من مدخلات العميل (IP/بريد). وجود "/" أو
  // أحرف غريبة كان يكسر مسار مستند Firestore فيدخل مسار fail-open ويتجاوز الحد كلياً.
  const _part = (v, max) => String(v == null ? '' : v).replace(/[^A-Za-z0-9_.:@+\-]/g, '_').slice(0, max);
  const key = `${_part(bucketName, 60)}:${_part(identifier, 120)}:${windowId}`;

  if (hasAdmin) {
    try {
      const ref = admin.firestore().collection('rate_limits').doc(key);
      const result = await admin.firestore().runTransaction(async (t) => {
        const doc = await t.get(ref);
        const current = doc.exists ? (doc.data().count || 0) : 0;
        if (current >= maxRequests) return { allowed: false, count: current };
        t.set(ref, { count: current + 1, expiresAt: Date.now() + windowSeconds * 2000 }, { merge: true });
        return { allowed: true, count: current + 1 };
      });
      return result;
    } catch(e) { console.warn('admin.checkRateLimit', e.message); return failResult; }
  }

  // REST fallback — best effort بدون معاملة حقيقية (احتمال تجاوز بسيط بالتزامن، مقبول لحد ناعم)
  if (!FB_KEY()) return failResult;
  try {
    const url = `${FB_BASE()}/rate_limits/${encodeURIComponent(key)}?key=${FB_KEY()}`;
    const r = await fetch(url);
    let current = 0;
    if (r.ok) { const d = await r.json(); current = parseInt(d.fields?.count?.integerValue || '0'); }
    if (current >= maxRequests) return { allowed: false, count: current };
    await fetch(`${url}&updateMask.fieldPaths=count&updateMask.fieldPaths=expiresAt`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: { count: { integerValue: String(current + 1) }, expiresAt: { integerValue: String(Date.now() + windowSeconds * 2000) } } }),
    });
    return { allowed: true, count: current + 1 };
  } catch(e) { console.warn('rest.checkRateLimit', e.message); return failResult; }
}

// ── getAvailableCodes ─────────────────────────────────
// ⚠️ للعرض/الإحصاء فقط (مثل لوحة الإدارة) — لا تستخدمها لتسليم أكواد حقيقية،
// استخدم claimCodesAtomic بدلها لأي تسليم مرتبط بدفع فعلي (تفادي سباق البيع المزدوج).
async function getAvailableCodes(productId, quantity) {
  initAdminOnce();
  if (hasAdmin) {
    try {
      const snap = await admin.firestore().collection('codes')
        .where('product_id','==', productId)
        .where('is_used','==', false)
        .limit(quantity)
        .get();
      return snap.docs.map(d => ({ docId: d.id, code: d.data().code, ...d.data() }));
    } catch(e) { console.warn('admin.getAvailableCodes', e.message); return []; }
  }
  if (!FB_KEY()) return [];
  try {
    const url = `${FB_BASE()}/codes?key=${FB_KEY()}&pageSize=${quantity * 3}`;
    const r   = await fetch(url);
    if (!r.ok) return [];
    const data = await r.json();
    return (data.documents || [])
      .map(d => ({ docId: d.name.split('/').pop(), ...parseFirestoreDoc(d) }))
      .filter(c => c.product_id === productId && !c.is_used)
      .slice(0, quantity);
  } catch(e) { console.warn('rest.getAvailableCodes', e.message); return []; }
}

// ── markCodesAsUsed ───────────────────────────────────
async function markCodesAsUsed(codes, orderId, email) {
  initAdminOnce();
  if (hasAdmin) {
    const batch = admin.firestore().bulkWriter();
    for (const code of codes) {
      const ref = admin.firestore().collection('codes').doc(String(code.docId));
      batch.set(ref, { is_used:true, order_id:orderId, used_by:email, used_at:new Date().toISOString() }, { merge:true });
    }
    try { await batch.close(); return true; } catch(e) { console.warn('admin.markCodesAsUsed', e.message); }
    return false;
  }
  if (!FB_KEY()) return false;
  for (const code of codes) {
    try {
      const fields = {
        is_used:  { booleanValue: true },
        order_id: { stringValue: orderId },
        used_by:  { stringValue: email },
        used_at:  { stringValue: new Date().toISOString() },
      };
      await fetch(`${FB_BASE()}/codes/${code.docId}?key=${FB_KEY()}&updateMask.fieldPaths=is_used&updateMask.fieldPaths=order_id&updateMask.fieldPaths=used_by&updateMask.fieldPaths=used_at`, {
        method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify({fields}),
      });
    } catch(e) { console.warn('rest.markUsed', e.message); }
  }
  return true;
}

// ── queryOrders (للإدارة والإحصاءات) ─────────────────
async function queryOrders({ status, limit = 100, startDate, endDate } = {}) {
  initAdminOnce();
  if (hasAdmin) {
    try {
      let q = admin.firestore().collection('orders').orderBy('createdAt','desc');
      if (status)    q = q.where('status', '==', status);
      if (startDate) q = q.where('createdAt', '>=', startDate);
      if (endDate)   q = q.where('createdAt', '<=', endDate);
      q = q.limit(limit);
      const snap = await q.get();
      return snap.docs.map(d => ({ id: d.id, ...d.data() }));
    } catch(e) { console.warn('admin.queryOrders', e.message); return []; }
  }
  // REST fallback (limited - no complex queries)
  if (!FB_KEY()) return [];
  try {
    const r = await fetch(`${FB_BASE()}/orders?key=${FB_KEY()}&pageSize=${limit}`);
    if (!r.ok) return [];
    const data = await r.json();
    let orders = (data.documents || []).map(d => ({ id: d.name.split('/').pop(), ...parseFirestoreDoc(d) }));
    if (status) orders = orders.filter(o => o.status === status);
    return orders;
  } catch(e) { console.warn('rest.queryOrders', e.message); return []; }
}

// ── getSalesStats (إحصاءات المبيعات) ─────────────────
async function getSalesStats() {
  const now      = new Date();
  const todayStr = now.toISOString().slice(0,10);
  const monthStr = now.toISOString().slice(0,7);

  const RATE_USD_BHD = 0.377;
  const PAYPAL_FEE_PCT = 0.0349;
  const PAYPAL_FEE_FIXED = 0.49;

  const paid_statuses = ['paid','delivered','partial_delivery'];

  let allOrders = [];
  try { allOrders = await queryOrders({ limit: 500 }); } catch(e) {}

  const paidOrders = allOrders.filter(o => paid_statuses.includes(o.status));

  const todayOrders  = paidOrders.filter(o => (o.paidAt||o.createdAt||'').startsWith(todayStr));
  const monthOrders  = paidOrders.filter(o => (o.paidAt||o.createdAt||'').startsWith(monthStr));

  const sumBHD = (orders) => orders.reduce((s,o) => {
    const v = parseFloat(o.amountBHD || o.totalBHD || (parseFloat(o.amountPaid||0)*RATE_USD_BHD) || 0);
    return s + (isNaN(v) ? 0 : v);
  }, 0);

  const paypalFee = (bhd) => +(bhd * PAYPAL_FEE_PCT + PAYPAL_FEE_FIXED * RATE_USD_BHD).toFixed(3);
  const byMethod  = (orders, method) => orders.filter(o => (o.payMethod||'paypal') === method);

  const totalBHD       = +sumBHD(paidOrders).toFixed(3);
  const todayBHD       = +sumBHD(todayOrders).toFixed(3);
  const monthBHD       = +sumBHD(monthOrders).toFixed(3);
  const paypalOrders   = byMethod(paidOrders, 'paypal');
  const paypalBHD      = +sumBHD(paypalOrders).toFixed(3);
  const paypalFeesTotal= +paypalOrders.reduce((s,o) => {
    const v = parseFloat(o.amountBHD||o.totalBHD||0);
    return s + paypalFee(isNaN(v)?0:v);
  }, 0).toFixed(3);
  const netPaypal      = +(paypalBHD - paypalFeesTotal).toFixed(3);

  return {
    totalOrders:    paidOrders.length,
    totalBHD,
    todayOrders:    todayOrders.length,
    todayBHD,
    monthOrders:    monthOrders.length,
    monthBHD,
    paypalOrders:   paypalOrders.length,
    paypalBHD,
    paypalFeesTotal,
    netPaypal,
    pendingOrders:  allOrders.filter(o=>o.status==='pending').length,
    reviewOrders:   allOrders.filter(o=>o.status==='review').length,
    lastUpdated:    new Date().toISOString(),
  };
}

// ── refunds — قسم الاسترداد ────────────────────────────

function genRefundId() {
  return 'R-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substr(2, 3).toUpperCase();
}

// إنشاء سجل استرداد جديد في مجموعة refunds المستقلة
async function createRefund(data) {
  const refundId = data.refundId || genRefundId();
  const doc = {
    refundId,
    orderId:          data.orderId || '',
    paypalRefundId:   data.paypalRefundId || '',
    captureId:        data.captureId || '',
    customerEmail:    data.customerEmail || '',
    customerName:     data.customerName || '',
    refundType:       data.refundType || 'full',      // full | partial
    refundAmount:     data.refundAmount || 0,
    currency:         data.currency || 'USD',
    reason:           data.reason || '',
    adminNote:        data.adminNote || '',
    status:           data.status || 'pending',        // pending|processing|completed|failed|cancelled
    requestedBy:      data.requestedBy || 'admin',
    requestedAt:      data.requestedAt || new Date().toISOString(),
    completedAt:      data.completedAt || null,
    emailSent:        !!data.emailSent,
    paypalResponse:   data.paypalResponse || null,
  };
  initAdminOnce();
  if (hasAdmin) {
    try {
      await admin.firestore().collection('refunds').doc(refundId).set(doc, { merge: true });
      return refundId;
    } catch (e) { console.warn('admin.createRefund', e.message); }
  }
  if (FB_KEY()) {
    try {
      const fields = {};
      for (const [k, v] of Object.entries(doc)) {
        if (v === null || v === undefined) continue;
        if (typeof v === 'number')  fields[k] = { doubleValue: v };
        else if (typeof v === 'boolean') fields[k] = { booleanValue: v };
        else fields[k] = { stringValue: typeof v === 'object' ? JSON.stringify(v) : String(v) };
      }
      await fetch(`${FB_BASE()}/refunds/${refundId}?key=${FB_KEY()}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields }),
      });
    } catch (e) { console.warn('rest.createRefund', e.message); }
  }
  return refundId;
}

async function updateRefund(refundId, updates) {
  initAdminOnce();
  if (hasAdmin) {
    try {
      await admin.firestore().collection('refunds').doc(refundId).set(updates, { merge: true });
      return true;
    } catch (e) { console.warn('admin.updateRefund', e.message); return false; }
  }
  return false;
}

// كل عمليات الاسترداد الخاصة بطلب معيّن — لحساب Refund History
async function listRefundsByOrder(orderId) {
  initAdminOnce();
  if (hasAdmin) {
    try {
      const snap = await admin.firestore().collection('refunds')
        .where('orderId', '==', orderId).orderBy('requestedAt', 'desc').get();
      return snap.docs.map(d => ({ id: d.id, ...d.data() }));
    } catch (e) { console.warn('admin.listRefundsByOrder', e.message); return []; }
  }
  return [];
}

// كل عمليات الاسترداد عبر كل الطلبات — لسجل قسم "الاسترداد" المستقل
async function listAllRefunds({ status, limit = 200 } = {}) {
  initAdminOnce();
  if (hasAdmin) {
    try {
      let q = admin.firestore().collection('refunds').orderBy('requestedAt', 'desc');
      if (status) q = q.where('status', '==', status);
      q = q.limit(limit);
      const snap = await q.get();
      return snap.docs.map(d => ({ id: d.id, ...d.data() }));
    } catch (e) { console.warn('admin.listAllRefunds', e.message); return []; }
  }
  return [];
}

// إحصاءات الاسترداد للوحة Refund Analytics
async function getRefundAnalytics() {
  initAdminOnce();
  const now      = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const monthStr = now.toISOString().slice(0, 7);
  let refunds = [];
  if (hasAdmin) {
    try {
      const snap = await admin.firestore().collection('refunds').limit(1000).get();
      refunds = snap.docs.map(d => d.data());
    } catch (e) { console.warn('admin.getRefundAnalytics', e.message); }
  }
  const completed = refunds.filter(r => r.status === 'completed');
  const todayRefunds = completed.filter(r => (r.completedAt || r.requestedAt || '').startsWith(todayStr));
  const monthRefunds = completed.filter(r => (r.completedAt || r.requestedAt || '').startsWith(monthStr));
  const totalRefunded = completed.reduce((s, r) => s + (parseFloat(r.refundAmount) || 0), 0);

  let allOrders = [];
  try { allOrders = await queryOrders({ limit: 500 }); } catch (e) {}
  const paidOrdersCount = allOrders.filter(o => ['paid', 'delivered', 'partial_delivery', 'refunded', 'partial_refund'].includes(o.status)).length;
  const refundRate = paidOrdersCount ? +((completed.length / paidOrdersCount) * 100).toFixed(1) : 0;

  const reasonCounts = {};
  completed.forEach(r => { reasonCounts[r.reason] = (reasonCounts[r.reason] || 0) + 1; });
  const topReason = Object.entries(reasonCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';

  return {
    todayCount:      todayRefunds.length,
    monthCount:      monthRefunds.length,
    totalRefunded:   +totalRefunded.toFixed(3),
    refundRate,
    averageRefund:   completed.length ? +(totalRefunded / completed.length).toFixed(3) : 0,
    topReason,
    totalCount:      completed.length,
  };
}

// ── Timeline / Activity Log / Notes — مرتبطة بالطلب ────

// إضافة عنصر إلى مصفوفة داخل مستند الطلب (timeline / activity / notes)
async function appendOrderArray(orderId, field, item) {
  initAdminOnce();
  if (hasAdmin) {
    try {
      const ref = admin.firestore().collection('orders').doc(orderId);
      await ref.set({ [field]: admin.firestore.FieldValue.arrayUnion(item) }, { merge: true });
      return true;
    } catch (e) { console.warn(`admin.appendOrderArray(${field})`, e.message); return false; }
  }
  return false;
}

function addTimelineEvent(orderId, label, extra = {}) {
  return appendOrderArray(orderId, 'timeline', {
    label, at: new Date().toISOString(), ...extra,
  });
}

function addOrderNote(orderId, note, author = 'admin', internal = true) {
  return appendOrderArray(orderId, 'notes', {
    note, author, internal, at: new Date().toISOString(),
  });
}

// سجل نشاط عام لكل عملية إدارية (Activity Log)
async function addActivityLog(entry) {
  initAdminOnce();
  const doc = { at: new Date().toISOString(), ...entry };
  if (hasAdmin) {
    try {
      await admin.firestore().collection('activity_log').add(doc);
      return true;
    } catch (e) { console.warn('admin.addActivityLog', e.message); return false; }
  }
  return false;
}

async function listActivityLog(orderId, limit = 50) {
  initAdminOnce();
  if (hasAdmin) {
    try {
      const snap = await admin.firestore().collection('activity_log')
        .where('orderId', '==', orderId).orderBy('at', 'desc').limit(limit).get();
      return snap.docs.map(d => ({ id: d.id, ...d.data() }));
    } catch (e) { console.warn('admin.listActivityLog', e.message); return []; }
  }
  return [];
}

// سجل تدقيق (Audit Log) — لا يُحذف، يسجّل كل تغيير حسّاس
async function addAuditLog(entry) {
  initAdminOnce();
  const doc = { at: new Date().toISOString(), ...entry };
  if (hasAdmin) {
    try {
      await admin.firestore().collection('audit_log').add(doc);
      return true;
    } catch (e) { console.warn('admin.addAuditLog', e.message); return false; }
  }
  return false;
}

async function listAuditLog({ limit = 100 } = {}) {
  initAdminOnce();
  if (!hasAdmin) return [];
  try {
    const snap = await admin.firestore().collection('audit_log').orderBy('at', 'desc').limit(limit).get();
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (e) { console.warn('admin.listAuditLog', e.message); return []; }
}

// ═══════════════════════════════════════════════════════════════
// ── RBAC — إدارة المشرفين والأدوار (Super Admin/Manager/Support) ──
// ═══════════════════════════════════════════════════════════════

async function getAdminByToken(token) {
  initAdminOnce();
  if (!token || !hasAdmin) return null;
  try {
    const snap = await admin.firestore().collection('admins')
      .where('token', '==', token).where('active', '==', true).limit(1).get();
    if (snap.empty) return null;
    return { id: snap.docs[0].id, ...snap.docs[0].data() };
  } catch (e) { console.warn('admin.getAdminByToken', e.message); return null; }
}

async function listAdmins() {
  initAdminOnce();
  if (!hasAdmin) return [];
  try {
    const snap = await admin.firestore().collection('admins').get();
    return snap.docs.map(d => ({ id: d.id, ...d.data(), token: undefined })); // لا نرسل التوكن كامل
  } catch (e) { console.warn('admin.listAdmins', e.message); return []; }
}

async function upsertAdmin(data) {
  initAdminOnce();
  if (!hasAdmin) return null;
  const id = data.id || (data.email || '').replace(/[^a-zA-Z0-9]/g, '_');
  try {
    await admin.firestore().collection('admins').doc(id).set({
      email:  data.email || '',
      role:   data.role  || 'support',   // super_admin | manager | support | moderator
      token:  data.token || '',
      active: data.active !== false,
      updatedAt: new Date().toISOString(),
    }, { merge: true });
    return id;
  } catch (e) { console.warn('admin.upsertAdmin', e.message); return null; }
}

async function deleteAdmin(id) {
  initAdminOnce();
  if (!hasAdmin) return false;
  try { await admin.firestore().collection('admins').doc(id).delete(); return true; }
  catch (e) { console.warn('admin.deleteAdmin', e.message); return false; }
}

// الأدوار المسموح لها بتنفيذ استرداد فعلي
const REFUND_ALLOWED_ROLES = ['super_admin', 'manager'];

// ═══════════════════════════════════════════════════════════════
// ── الأكواد المرتبطة بطلب — لأهلية الاسترداد وإرجاعها للمخزون ──
// ═══════════════════════════════════════════════════════════════

async function getCodesByOrder(orderId) {
  initAdminOnce();
  if (!hasAdmin) return [];
  try {
    const snap = await admin.firestore().collection('codes').where('order_id', '==', orderId).get();
    return snap.docs.map(d => ({ docId: d.id, ...d.data() }));
  } catch (e) { console.warn('admin.getCodesByOrder', e.message); return []; }
}

// إرجاع أكواد الطلب إلى المخزون المتاح (بعد استرداد ناجح)
async function returnCodesToInventory(orderId) {
  initAdminOnce();
  if (!hasAdmin) return 0;
  try {
    const codes = await getCodesByOrder(orderId);
    const batch = admin.firestore().bulkWriter();
    let n = 0;
    for (const c of codes) {
      if (!c.is_used) continue;
      const ref = admin.firestore().collection('codes').doc(c.docId);
      batch.set(ref, { is_used: false, order_id: null, used_by: null, returned_at: new Date().toISOString() }, { merge: true });
      n++;
    }
    await batch.close();
    return n;
  } catch (e) { console.warn('admin.returnCodesToInventory', e.message); return 0; }
}

// ═══════════════════════════════════════════════════════════════
// ── كشف الاحتيال — Fraud / Abuse Detection ──
// ═══════════════════════════════════════════════════════════════

// عدد استردادات العميل خلال آخر N يوم — لتقييم مستوى الخطورة
async function getCustomerRefundRisk(email, days = 90) {
  initAdminOnce();
  if (!email || !hasAdmin) return { count: 0, highRisk: false };
  try {
    const since = new Date(Date.now() - days * 86400000).toISOString();
    const snap = await admin.firestore().collection('refunds')
      .where('customerEmail', '==', email).get();
    const recent = snap.docs.map(d => d.data()).filter(r => (r.requestedAt || '') >= since);
    const count = recent.length;
    return { count, highRisk: count >= 3 };
  } catch (e) { console.warn('admin.getCustomerRefundRisk', e.message); return { count: 0, highRisk: false }; }
}

// ═══════════════════════════════════════════════════════════════
// ── تنبيهات ذكية — نسبة الاسترداد لكل منتج (Smart Alerts) ──
// ═══════════════════════════════════════════════════════════════

async function getProductRefundBreakdown(thresholdPct = 15) {
  initAdminOnce();
  if (!hasAdmin) return [];
  try {
    const [refundsSnap, ordersSnap] = await Promise.all([
      admin.firestore().collection('refunds').where('status', '==', 'completed').get(),
      admin.firestore().collection('orders').limit(1000).get(),
    ]);
    const refunds = refundsSnap.docs.map(d => d.data());
    const orders  = ordersSnap.docs.map(d => d.data());

    const refundCounts = {};
    refunds.forEach(r => {
      const p = r.product || 'غير محدد';
      refundCounts[p] = (refundCounts[p] || 0) + 1;
    });
    const orderCounts = {};
    orders.forEach(o => {
      const p = o.productName || o.product || 'غير محدد';
      orderCounts[p] = (orderCounts[p] || 0) + 1;
    });

    const breakdown = Object.keys(refundCounts).map(p => {
      const refundCount = refundCounts[p];
      const orderCount  = orderCounts[p] || refundCount;
      const rate = orderCount ? +((refundCount / orderCount) * 100).toFixed(1) : 0;
      return { product: p, refundCount, orderCount, rate, flagged: rate >= thresholdPct };
    }).sort((a, b) => b.rate - a.rate);

    return breakdown;
  } catch (e) { console.warn('admin.getProductRefundBreakdown', e.message); return []; }
}

// ═══════════════════════════════════════════════════════════════
// ── طلبات استرداد العميل (Self-Service) — refund_requests ──
// ═══════════════════════════════════════════════════════════════

function genRequestId() {
  return 'RQ-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substr(2, 3).toUpperCase();
}

async function createRefundRequest(data) {
  initAdminOnce();
  const requestId = genRequestId();
  const nowIso = new Date().toISOString();
  const doc = {
    requestId,
    orderId:     data.orderId || '',
    email:       data.email || '',
    reason:      data.reason || '',
    reasonOther: data.reasonOther || '',
    details:     data.details || '',
    amount:      data.amount || 0,
    currency:    data.currency || 'BHD',
    status:      data.status || 'new', // شوف REFUND_STATUSES بـ refund-engine.js
    resolutionType: data.resolutionType || 'refund', // refund | replacement | store_credit | coupon | support
    riskFlag:    !!data.riskFlag,
    codesDelivered: !!data.codesDelivered,
    refundId:    data.refundId || null,
    createdAt:   nowIso,
    reviewedBy:  null,
    reviewedAt:  null,
    reviewNote:  null,
    // ── معلومات الجهاز/الشبكة وقت تقديم الطلب (لكشف الاحتيال لاحقاً) ──
    ip:          data.ip || '',
    device:      data.device || '',
    browser:     data.browser || '',
    country:     data.country || '',
    // ── Timeline / محادثة / ملفات ──
    timeline: [
      { ts: nowIso, event: 'تم إنشاء طلب الاسترداد', actor: 'customer', actorName: data.email || 'العميل' },
    ],
    messages: data.details ? [
      { ts: nowIso, from: 'customer', authorName: data.email || 'العميل', text: data.details },
    ] : [],
    files: [],
  };
  // ⚠️ ما نرجّع requestId إلا إذا الكتابة نجحت فعلاً بـ Firestore.
  // قبل كذا: كان يرجّع requestId حتى لو فشلت الكتابة (أو hasAdmin=false) → العميل يشوف
  // "تم استلام طلبك" بينما الطلب أصلاً ما انحفظ، فيختفي من لوحة الأدمن نهائياً.
  if (!hasAdmin) {
    console.error('admin.createRefundRequest: Firebase Admin غير مهيّأ — الطلب لن يُحفظ');
    throw new Error('تعذّر حفظ طلب الاسترداد (خطأ إعداد السيرفر). تواصل مع الدعم.');
  }
  try {
    await admin.firestore().collection('refund_requests').doc(requestId).set(doc);
    return requestId;
  } catch (e) {
    console.error('admin.createRefundRequest', e.message);
    throw new Error('تعذّر حفظ طلب الاسترداد، حاول مرة أخرى لاحقاً.');
  }
}

async function updateRefundRequest(requestId, updates) {
  initAdminOnce();
  if (!hasAdmin) return false;
  try { await admin.firestore().collection('refund_requests').doc(requestId).set(updates, { merge: true }); return true; }
  catch (e) { console.warn('admin.updateRefundRequest', e.message); return false; }
}

// إضافة حدث لسجل Timeline الخاص بطلب الاسترداد (زي GitHub activity log)
async function addRefundTimelineEvent(requestId, event, actor, actorName, meta) {
  initAdminOnce();
  if (!hasAdmin) return false;
  try {
    const ref = admin.firestore().collection('refund_requests').doc(requestId);
    await ref.update({
      timeline: admin.firestore.FieldValue.arrayUnion({
        ts: new Date().toISOString(), event, actor: actor || 'system',
        actorName: actorName || '', meta: meta || null,
      }),
    });
    return true;
  } catch (e) { console.warn('admin.addRefundTimelineEvent', e.message); return false; }
}

// إضافة رسالة للمحادثة الداخلية بالطلب (عميل ⇄ أدمن)
async function addRefundMessage(requestId, from, authorName, text) {
  initAdminOnce();
  if (!hasAdmin) return false;
  try {
    const ref = admin.firestore().collection('refund_requests').doc(requestId);
    const msg = { ts: new Date().toISOString(), from, authorName: authorName || '', text };
    await ref.update({ messages: admin.firestore.FieldValue.arrayUnion(msg) });
    return true;
  } catch (e) { console.warn('admin.addRefundMessage', e.message); return false; }
}

// إضافة ملف مرفوع (صورة/فيديو/PDF) — الرابط جاهز مسبقاً (رُفع لـCloudinary من المتصفح)
async function addRefundFile(requestId, fileObj, actorName) {
  initAdminOnce();
  if (!hasAdmin) return false;
  try {
    const ref = admin.firestore().collection('refund_requests').doc(requestId);
    await ref.update({
      files: admin.firestore.FieldValue.arrayUnion({
        url: fileObj.url, type: fileObj.type || 'file', name: fileObj.name || '',
        ts: new Date().toISOString(), uploadedBy: actorName || '',
      }),
    });
    return true;
  } catch (e) { console.warn('admin.addRefundFile', e.message); return false; }
}

// سجل العميل الكامل — عدد الطلبات، عدد الاستردادات، إجمالي المصروف (لعرضها بصفحة تفاصيل الطلب)
// حساب درجة الاحتيال لطلب استرداد معيّن — إشارات حقيقية فقط، بدون تخمين
// النتيجة 0-100: كل ما زادت، زاد احتمال إنه استغلال/احتيال
const TEMP_EMAIL_DOMAINS = ['tempmail.com','guerrillamail.com','10minutemail.com','mailinator.com','yopmail.com','throwawaymail.com','fakeinbox.com','trashmail.com'];

async function computeFraudScore(request, customerHistory) {
  initAdminOnce();
  const reasons = [];
  let score = 0;

  // ١) استردادات سابقة كثيرة
  const refundsCount = customerHistory?.refundsCount || 0;
  if (refundsCount >= 5) { score += 40; reasons.push(`${refundsCount} طلبات استرداد سابقة (أكثر من 5)`); }
  else if (refundsCount >= 3) { score += 25; reasons.push(`${refundsCount} طلبات استرداد سابقة`); }
  else if (refundsCount >= 1) { score += 10; reasons.push(`${refundsCount} طلب استرداد سابق`); }

  // ٢) إيميل مؤقت/مجهول
  const emailDomain = (request.email || '').split('@')[1]?.toLowerCase() || '';
  if (TEMP_EMAIL_DOMAINS.includes(emailDomain)) { score += 30; reasons.push('بريد إلكتروني مؤقت (temp email)'); }

  // ٣) نفس الـIP استُخدم بطلبات استرداد أخرى (حسابات متعددة من نفس الجهاز)
  if (hasAdmin && request.ip) {
    try {
      const snap = await admin.firestore().collection('refund_requests').where('ip', '==', request.ip).get();
      const others = snap.docs.map(d => d.data()).filter(r => r.requestId !== request.requestId && (r.email||'').toLowerCase() !== (request.email||'').toLowerCase());
      if (others.length >= 1) { score += 25; reasons.push(`نفس الـIP استُخدم من ${others.length} حساب/حسابات مختلفة`); }
    } catch (e) { /* تجاهل */ }
  }

  // ٤) الطلب خلال أقل من ساعة من الشراء (قد يشير لسوء استخدام "جرّب واسترد")
  if (request.orderId) {
    try {
      const order = await getOrder(request.orderId);
      if (order?.createdAt) {
        const minutesSincePurchase = (Date.now() - new Date(order.createdAt).getTime()) / 60000;
        if (request.codesDelivered && minutesSincePurchase < 10) { score += 20; reasons.push('طلب الاسترداد خلال أقل من 10 دقائق من الشراء والكود مُسلَّم'); }
      }
    } catch (e) { /* تجاهل */ }
  }

  score = Math.min(100, score);
  return {
    score,
    level: score >= 70 ? 'high' : score >= 35 ? 'medium' : 'low',
    reasons: reasons.length ? reasons : ['لا توجد مؤشرات احتيال واضحة'],
  };
  // ⚠️ ملاحظة: كشف VPN يحتاج خدمة IP intelligence مدفوعة (مثل IPQualityScore) — غير مُفعّلة حالياً
}

async function getRefundFunnelAnalytics() {
  initAdminOnce();
  if (!hasAdmin) return null;
  try {
    const snap = await admin.firestore().collection('refund_requests').limit(1000).get();
    const all = snap.docs.map(d => d.data());

    const decided = all.filter(r => ['approved','rejected','refund_completed','closed'].includes(r.status) && r.status !== 'new');
    const approved = all.filter(r => ['approved','refund_completed','closed'].includes(r.status) && r.reviewedBy);
    const rejected = all.filter(r => r.status === 'rejected');
    const totalDecided = approved.length + rejected.length;

    // ── أكثر أسباب الاسترداد ──
    const reasonCounts = {};
    all.forEach(r => { const k = r.reason||'—'; reasonCounts[k] = (reasonCounts[k]||0)+1; });
    const topReasons = Object.entries(reasonCounts).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([reason,count])=>({reason,count}));

    // ── أكثر الدول ──
    const countryCounts = {};
    all.forEach(r => { if(r.country){ countryCounts[r.country] = (countryCounts[r.country]||0)+1; } });
    const topCountries = Object.entries(countryCounts).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([country,count])=>({country,count}));

    // ── متوسط زمن المعالجة (من الإنشاء لآخر قرار) بالساعات ──
    const withReview = all.filter(r => r.reviewedAt && r.createdAt);
    const avgProcessingHours = withReview.length
      ? +(withReview.reduce((s,r)=> s + (new Date(r.reviewedAt) - new Date(r.createdAt)) / 3600000, 0) / withReview.length).toFixed(1)
      : 0;

    // ── طرق الدفع (بحاجة جلب الطلبات المرتبطة — محدودة لأول 200 لتفادي إبطاء) ──
    const paymentCounts = {};
    const sampleWithOrder = all.filter(r => r.orderId).slice(0, 200);
    const orderDocs = await Promise.all(sampleWithOrder.map(r => getOrder(r.orderId).catch(()=>null)));
    orderDocs.forEach(o => { if(o){ const pm = o.payMethod || 'PayPal'; paymentCounts[pm] = (paymentCounts[pm]||0)+1; } });
    const topPaymentMethods = Object.entries(paymentCounts).sort((a,b)=>b[1]-a[1]).map(([method,count])=>({method,count}));

    // ── خسائر الاسترداد الشهرية (آخر 6 أشهر) ──
    const monthlyLosses = {};
    all.filter(r => r.status === 'refund_completed').forEach(r => {
      const m = (r.reviewedAt || r.createdAt || '').slice(0,7);
      if(m) monthlyLosses[m] = +((monthlyLosses[m]||0) + Number(r.amount||0)).toFixed(3);
    });

    return {
      totalRequests: all.length,
      approvalRate: totalDecided ? +((approved.length/totalDecided)*100).toFixed(1) : 0,
      rejectionRate: totalDecided ? +((rejected.length/totalDecided)*100).toFixed(1) : 0,
      avgProcessingHours,
      topReasons, topCountries, topPaymentMethods,
      monthlyLosses: Object.entries(monthlyLosses).sort((a,b)=>a[0]<b[0]?-1:1).slice(-6).map(([month,total])=>({month,total})),
    };
  } catch (e) { console.warn('admin.getRefundFunnelAnalytics', e.message); return null; }
}

async function getCustomerOrderHistory(email) {
  initAdminOnce();
  if (!hasAdmin || !email) return { ordersCount: 0, refundsCount: 0, cancelledCount: 0, completedCount: 0, totalSpentBHD: 0 };
  try {
    const [ordersSnap, refundsSnap] = await Promise.all([
      admin.firestore().collection('orders').where('email', '==', email).get(),
      admin.firestore().collection('refund_requests').where('email', '==', email).get(),
    ]);
    const orders = ordersSnap.docs.map(d => d.data());
    const completed = orders.filter(o => ['paid','delivered','partial_delivery','paid_no_codes'].includes(o.status));
    const cancelled = orders.filter(o => ['cancelled','failed'].includes(o.status));
    const totalSpentBHD = completed.reduce((s, o) => s + Number(o.amountBHD || o.amount || 0), 0);
    return {
      ordersCount: orders.length,
      refundsCount: refundsSnap.size,
      cancelledCount: cancelled.length,
      completedCount: completed.length,
      totalSpentBHD: +totalSpentBHD.toFixed(3),
    };
  } catch (e) { console.warn('admin.getCustomerOrderHistory', e.message); return { ordersCount: 0, refundsCount: 0, cancelledCount: 0, completedCount: 0, totalSpentBHD: 0 }; }
}

async function getRefundRequest(requestId) {
  initAdminOnce();
  if (!hasAdmin) return null;
  try {
    const doc = await admin.firestore().collection('refund_requests').doc(requestId).get();
    return doc.exists ? { id: doc.id, ...doc.data() } : null;
  } catch (e) { console.warn('admin.getRefundRequest', e.message); return null; }
}

async function listRefundRequests({ status, limit = 100 } = {}) {
  initAdminOnce();
  if (!hasAdmin) return [];
  try {
    let q = admin.firestore().collection('refund_requests').orderBy('createdAt', 'desc');
    if (status) q = q.where('status', '==', status);
    q = q.limit(limit);
    const snap = await q.get();
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (e) { console.warn('admin.listRefundRequests', e.message); return []; }
}

// ── إشعار داخلي بنظام الإشعارات الذكي (smart-notifications.js) ──
// يكتب مباشرة بمستند device_states/{uid} بنفس الصيغة اللي يستخدمها العميل بالمتصفح
// (nx_smart_notifs_v1 = JSON.stringify([...])), عشان يظهر بجرس الإشعارات فور دخوله بحسابه.
// يتطلب إن العميل عنده حساب مسجّل (users/{uid}.email يطابق الإيميل) — وإلا يتجاهل بهدوء
// (زبون ضيف بدون حساب ما نقدر نوصله إشعار داخلي، بس الإيميل يوصله دايماً بشكل منفصل).
// 🔒 uid المستخدم من بريده — لا نثق بحقل email في users/{uid} (يكتبه المستخدم نفسه)،
// فنقبل فقط حساباً بريده *موثَّق* بـ Firebase Auth ويطابق البريد المطلوب. بدونه كان بإمكان
// أي شخص كتابة بريد ضحية في مستنده فيستلم إشعاراتها (حالة الطلب/التسليم).
async function findVerifiedUidByEmail(email) {
  initAdminOnce();
  if (!hasAdmin || !email) return null;
  const want = String(email).trim().toLowerCase();
  try {
    let snap = await admin.firestore().collection('users').where('email', '==', String(email).trim()).limit(5).get();
    if (snap.empty && want !== String(email).trim()) {
      snap = await admin.firestore().collection('users').where('email', '==', want).limit(5).get();
    }
    for (const d of snap.docs) {
      try {
        const u = await admin.auth().getUser(d.id);
        if (u && u.emailVerified === true && String(u.email || '').toLowerCase() === want) return d.id;
      } catch (_) { /* حساب محذوف */ }
    }
  } catch (e) { console.warn('findVerifiedUidByEmail:', e.message); }
  return null;
}

async function pushInAppNotification(email, notif) {
  initAdminOnce();
  if (!hasAdmin || !email) return false;
  try {
    const uid = await findVerifiedUidByEmail(email);
    if (!uid) return false;
    const stateRef = admin.firestore().collection('device_states').doc(uid);
    const stateDoc = await stateRef.get();
    let list = [];
    try {
      const raw = stateDoc.exists ? stateDoc.data().nx_smart_notifs_v1 : null;
      list = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(list)) list = [];
    } catch (e) { list = []; }
    list.push({
      id: 'n_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      type: notif.type || 'info',
      icon: notif.icon || '🔔',
      title: notif.title || '',
      message: notif.message || '',
      link: notif.link || null,
      ts: Date.now(),
      read: false,
    });
    if (list.length > 60) list = list.slice(-60);
    await stateRef.set({ nx_smart_notifs_v1: JSON.stringify(list) }, { merge: true });
    return true;
  } catch (e) { console.warn('admin.pushInAppNotification', e.message); return false; }
}

// ── exports ───────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════
// ── الكوبونات: مصدر حقيقة واحد على السيرفر (coupons/data) ──
// ───────────────────────────────────────────────────────────────
// قبل هذا التعديل كانت paypal-create-order.js تثق بنسبة الخصم (discount)
// اللي يرسلها المتصفح مباشرة بدون أي تحقق — أي شخص يقدر يفتح DevTools
// ويرسل discount:90 ويشتري بخصم وهمي. هذي الدوال تتحقق من الكود الحقيقي
// المخزّن بـ Firestore (نفس المستند اللي تديره من لوحة الإدارة) وتحسب
// نسبة الخصم الفعلية بنفسها — القيمة القادمة من العميل تُستخدم فقط
// للمقارنة/كشف التلاعب، لا للحساب أبداً.
// ═══════════════════════════════════════════════════════════════

// 🔒 عدّادات استخدام الكوبون لكل عميل تُحفظ بمستند خاص (coupon_usage/{CODE}) بمفتاح هاش
// للبريد — كانت تُحفظ داخل مستند coupons/data المقروء للعامة بمفتاح البريد الصريح (تسريب
// إيميلات كل من استخدم كوبوناً محدود الاستخدام). المستند الخاص لا تصله قواعد العميل أبداً.
function _emailUsageKey(email) {
  return require('crypto').createHash('sha256').update(String(email).trim().toLowerCase()).digest('hex').slice(0, 32);
}

async function getCouponsList() {
  initAdminOnce();
  if (!hasAdmin) return [];
  try {
    const snap = await admin.firestore().collection('coupons').doc('data').get();
    if (!snap.exists) return [];
    const data = snap.data();
    return Array.isArray(data.list) ? data.list : [];
  } catch (e) { console.warn('admin.getCouponsList', e.message); return []; }
}

// يتحقق من كود خصم مقابل قائمة الكوبونات الحقيقية، ويرجع نسبة الخصم
// المستحقة فعلياً (0 لو الكود غير صالح/منتهي/تجاوز حد الاستخدام).
async function validateCouponServerSide(code, email, subtotalUSD) {
  const cleanCode = String(code || '').trim().toUpperCase();
  if (!cleanCode) return { valid: false, reason: 'empty', discountPercent: 0 };

  const list = await getCouponsList();
  const coupon = list.find(c => String(c.code || '').toUpperCase() === cleanCode && c.active !== false);
  if (!coupon) return { valid: false, reason: 'not_found', discountPercent: 0 };

  if (coupon.expiry) {
    const today = new Date().toISOString().slice(0, 10);
    if (today > coupon.expiry) return { valid: false, reason: 'expired', discountPercent: 0 };
  }

  // ⚠️ بعض الكوبونات القديمة (عجلة الحظ، خصم اختبار A/B، مكافأة تقييم) تستخدم
  // حقل maxUse بدل maxUses — ندعم الاثنين هنا عشان الحد الأقصى يُطبَّق فعلياً.
  const maxUses = coupon.maxUses != null ? coupon.maxUses : coupon.maxUse;
  if (maxUses != null && Number(coupon.uses || 0) >= Number(maxUses)) {
    return { valid: false, reason: 'max_uses', discountPercent: 0 };
  }

  if (coupon.perUser && email) {
    const lower = String(email).trim().toLowerCase();
    // مخزن قديم (خريطة بريد صريحة داخل المستند العام) — يُنقل بسكربت cleanup-public-pii.js
    const legacy = Number((coupon.userUses || {})[lower] || 0);
    let stored = 0;
    try {
      initAdminOnce();
      if (hasAdmin) {
        const u = await admin.firestore().collection('coupon_usage').doc(cleanCode).get();
        if (u.exists) stored = Number((((u.data() || {}).users) || {})[_emailUsageKey(lower)] || 0);
      }
    } catch (e) { console.warn('coupon usage read:', e.message); }
    // max (وليس الجمع): أثناء الترحيل قد يوجد العدّاد بالمخزنين معاً فلا نحسبه مرتين
    const used = Math.max(legacy, stored);
    if (used >= coupon.perUser) return { valid: false, reason: 'already_used', discountPercent: 0 };
  }

  const value = Number(coupon.value || 0);
  let discountPercent = 0;
  if (coupon.type === 'fixed') {
    const st = Number(subtotalUSD) || 0;
    discountPercent = st > 0 ? Math.min(100, (Math.min(value, st) / st) * 100) : 0;
  } else {
    discountPercent = Math.min(100, value);
  }

  return { valid: true, coupon, discountPercent: +discountPercent.toFixed(2) };
}

// يزيد عداد استخدام الكود بمعاملة Firestore ذرية (transaction) — يُستدعى
// فقط بعد تأكيد الدفع فعلياً (paypal-capture-order.js)، مو وقت إنشاء
// الطلب، حتى لا تُستهلك محاولات الدفع الملغاة/المهجورة من رصيد الكود.
async function incrementCouponUsage(code, email) {
  const cleanCode = String(code || '').trim().toUpperCase();
  if (!cleanCode) return false;
  initAdminOnce();
  if (!hasAdmin) return false;
  try {
    const ref = admin.firestore().collection('coupons').doc('data');
    const usageRef = admin.firestore().collection('coupon_usage').doc(cleanCode);
    await admin.firestore().runTransaction(async (tx) => {
      // كل القراءات قبل أي كتابة (شرط معاملات Firestore)
      const snap = await tx.get(ref);
      const usageSnap = await tx.get(usageRef);
      if (!snap.exists) return;
      const data = snap.data();
      const list = Array.isArray(data.list) ? data.list : [];
      const idx = list.findIndex(c => String(c.code || '').toUpperCase() === cleanCode);
      if (idx === -1) return;
      list[idx].uses = Number(list[idx].uses || 0) + 1;
      if (email) {
        const lower = String(email).trim().toLowerCase();
        // نقل أي عدّاد قديم (بريد صريح بالمستند العام) إلى المخزن الخاص ثم حذفه من العام
        let legacy = 0;
        if (list[idx].userUses && typeof list[idx].userUses === 'object' && lower in list[idx].userUses) {
          legacy = Number(list[idx].userUses[lower] || 0);
          delete list[idx].userUses[lower];
        }
        const users = (usageSnap.exists && (usageSnap.data() || {}).users) || {};
        const uk = _emailUsageKey(lower);
        users[uk] = Math.max(Number(users[uk] || 0), legacy) + 1;
        tx.set(usageRef, { users, updatedAt: new Date().toISOString() }, { merge: true });
      }
      tx.set(ref, { list, _at: new Date().toISOString() }, { merge: true });
    });
    return true;
  } catch (e) { console.warn('admin.incrementCouponUsage', e.message); return false; }
}

module.exports = {
  emailUsageKey: _emailUsageKey,
  findVerifiedUidByEmail,
  getOrder,
  getProduct,
  getUserXPTotal,
  firestoreGet,
  firestoreSet,
  saveProductAdmin,
  deleteProductAdmin,
  getDeletedProductIds,
  saveDeletedProductIds,
  listProductsAdmin,
  updateOrder,
  getAvailableCodes,
  markCodesAsUsed,
  claimCodesAtomic,
  claimOrderForDelivery,
  claimRefundLock,
  releaseRefundLock,
  safeOrigin,
  checkRateLimit,
  getAdminFirestore,
  getAdminSDK,
  verifyIdToken,
  queryOrders,
  getSalesStats,
  createRefund,
  updateRefund,
  listRefundsByOrder,
  listAllRefunds,
  getRefundAnalytics,
  addTimelineEvent,
  addOrderNote,
  addActivityLog,
  listActivityLog,
  addAuditLog,
  listAuditLog,
  getAdminByToken,
  listAdmins,
  upsertAdmin,
  deleteAdmin,
  REFUND_ALLOWED_ROLES,
  getCodesByOrder,
  returnCodesToInventory,
  getCustomerRefundRisk,
  getProductRefundBreakdown,
  createRefundRequest,
  updateRefundRequest,
  getRefundRequest,
  listRefundRequests,
  pushInAppNotification,
  addRefundTimelineEvent,
  addRefundMessage,
  addRefundFile,
  getCustomerOrderHistory,
  computeFraudScore,
  getRefundFunnelAnalytics,
  getCouponsList,
  validateCouponServerSide,
  incrementCouponUsage,
  hasAdmin: () => hasAdmin,
  getAdmin: () => admin,
};
