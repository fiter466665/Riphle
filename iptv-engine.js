// ═══════════════════════════════════════════════════════════════
// iptv-engine.js — محرك اشتراكات IPTV (Firestore، مو localStorage)
// ───────────────────────────────────────────────────────────────
// ⚠️ السياق: قبل هذا الملف، نظام IPTV كان بالكامل عبر localStorage
// (NxStore) بدون أي مزامنة Firestore — الاشتراك "مفعّل" بس على جهاز
// العميل نفسه، والتذكيرات عبر setInterval بالمتصفح (يتطلب بقاء التبويب
// مفتوحاً، عملياً لا تعمل أبداً). هذا الملف يبني البديل الحقيقي.
//
// كمان: مسار الدفع (PayPal/Stripe) بـ iptv-checkout.html كان **معطّلاً
// بالكامل فعلياً** — يعيد التوجيه لـ checkout.html?product=iptv-basic
// بدون ما يحفظ أي "checkout_product" متوافق، وبدون ما تكون iptv-basic/
// premium/vip منتجات معروفة بكتالوج الأسعار أصلاً — يعني paypal-create-order.js
// كان يرفض الطلب فوراً بـ "Unknown product" (فحص السعر الحقيقي بالسيرفر).
// أضفنا الخطط الثلاث لـ product-prices-fallback.json لحل هذا تحديداً.
//
// البنية بـ Firestore:
//   iptv_subscriptions/{orderId} = {
//     orderId, email, plan, planName, months,
//     activatedAt, expiresAt (YYYY-MM-DD), status: 'active'|'expired'|'cancelled',
//     remindersSent: { d7:bool, d3:bool, d1:bool, expired:bool },
//     createdAt, updatedAt
//   }
// ═══════════════════════════════════════════════════════════════
const fb = require('./firebase-admin-helper');

// 🔒 مصدر واحد للخطط — نفس القيم المستخدمة بـ product-prices-fallback.json
// (التحقق من السعر بالسيرفر) وdata.js (DEFAULT_PRODUCTS، العرض بالواجهة).
// ⚠️ لو غيّرت سعر خطة هنا، حدّث نفس القيمة بالملفين الآخرين يدوياً — لا
// يوجد حالياً مصدر واحد آلي بينهم بسبب اختلاف بيئة التشغيل (هذا الملف
// Node، والآخر متصفح). ملاحظة: iptv-system.js لم يعد يحتوي أي أسعار —
// كان فيه نظام تسعير مختلق منفصل بالكامل (حُذف بعد فحص شامل، شوف تعليق
// أعلى الملف نفسه للتفاصيل).
const PLANS = {
  basic:   { key: 'basic',   title: 'BASIC',   months: 1,  productId: 'iptv-basic' },
  premium: { key: 'premium', title: 'PREMIUM', months: 3,  productId: 'iptv-premium' },
  vip:     { key: 'vip',     title: 'VIP',     months: 12, productId: 'iptv-vip' },
};

function planFromProductId(productId) {
  const pid = String(productId || '');
  return Object.values(PLANS).find(p => p.productId === pid) || null;
}

function isIptvProduct(productId) {
  return !!planFromProductId(productId);
}

function addMonths(date, months) {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
}

function fmtDate(d) {
  return d.toISOString().split('T')[0];
}

// ── ينشئ/يجدّد اشتراك IPTV من طلب حقيقي مكتمل ──
// يُستدعى من: (1) paypal-capture-order.js فوراً عند نجاح الدفع الفوري
//             (2) order-status-notify.js لما الأدمن يأكّد طلب Benefit يدوياً
// idempotent: استدعاؤه مرتين لنفس orderId ما يكرر التفعيل (يتحقق أولاً).
async function createOrRenewSubscriptionFromOrder({ orderId, email, productId }) {
  const plan = planFromProductId(productId);
  if (!plan || !orderId || !email) return null;

  const db = fb.getAdminFirestore();
  if (!db) { console.warn('[iptv-engine] Admin SDK غير متاح — تخطي تفعيل الاشتراك'); return null; }

  const ref = db.collection('iptv_subscriptions').doc(String(orderId));
  const existing = await ref.get();
  if (existing.exists && existing.data().status === 'active') {
    return existing.data(); // مُفعَّل مسبقاً — لا تكرار
  }

  // لو عند العميل اشتراك نشط آخر (تجديد قبل الانتهاء)، نمدّد من تاريخ
  // انتهاء الاشتراك الحالي بدل تاريخ اليوم — حتى لا يخسر الأيام المتبقية.
  const normalizedEmail = String(email).toLowerCase().trim();
  let startFrom = new Date();
  try {
    const activeSnap = await db.collection('iptv_subscriptions')
      .where('email', '==', normalizedEmail).where('status', '==', 'active')
      .orderBy('expiresAt', 'desc').limit(1).get();
    if (!activeSnap.empty) {
      const cur = activeSnap.docs[0].data();
      const curExpiry = new Date(cur.expiresAt);
      if (curExpiry > startFrom) startFrom = curExpiry;
    }
  } catch (e) { /* أول اشتراك للعميل — لا مشكلة */ }

  const expiresAt = fmtDate(addMonths(startFrom, plan.months));
  const now = Date.now();
  const doc = {
    orderId: String(orderId),
    email: normalizedEmail,
    plan: plan.key,
    planName: plan.title,
    months: plan.months,
    activatedAt: fmtDate(new Date()),
    expiresAt,
    status: 'active',
    remindersSent: { d7: false, d3: false, d1: false, expired: false },
    createdAt: existing.exists ? existing.data().createdAt : now,
    updatedAt: now,
  };
  await ref.set(doc, { merge: true });
  console.log(`[iptv-engine] ✅ اشتراك مفعّل: ${normalizedEmail} — ${plan.title} حتى ${expiresAt}`);
  return doc;
}

// ── حالة اشتراك عميل (لصفحة تتبع/حساب) ──
// ⚠️ هذا الاستعلام (email + status + ترتيب حسب expiresAt) يحتاج فهرس مركّب
// (composite index) بـ Firestore. أول مرة يشتغل الكود بالإنتاج، لو الفهرس
// غير موجود، Firestore يرجّع خطأ فيه رابط مباشر لإنشاء الفهرس بضغطة واحدة
// من سجلات Netlify Functions — افتحه واضغط "Create Index" فقط.
async function getActiveSubscriptionByEmail(email) {
  const db = fb.getAdminFirestore();
  if (!db || !email) return null;
  const normalizedEmail = String(email).toLowerCase().trim();
  try {
    const snap = await db.collection('iptv_subscriptions')
      .where('email', '==', normalizedEmail).where('status', '==', 'active')
      .orderBy('expiresAt', 'desc').limit(1).get();
    if (snap.empty) return null;
    const data = snap.docs[0].data();
    const daysLeft = Math.ceil((new Date(data.expiresAt) - new Date()) / 86400000);
    if (daysLeft < 0) return null; // منتهي فعلياً — checkAndSendReminders تحدّث الحالة دورياً، بس نحمي هنا كمان
    return { ...data, daysLeft };
  } catch (e) {
    console.warn('[iptv-engine] getActiveSubscriptionByEmail failed (فهرس Firestore مفقود؟):', e.message);
    return null;
  }
}

// ── 🆕 يفحص كل الاشتراكات النشطة ويرسل تذكيرات 7/3/1 يوم + يُنهي المنتهي ──
// ⚠️ هذي الدالة كانت مذكورة بتعليق أعلى (checkAndSendReminders) بس ما كانت
// موجودة فعلياً بأي مكان بالمشروع — يعني ولا عميل وصله تذكير قبل انتهاء
// اشتراكه، وحالة الاشتراك المنتهي ما كانت تتحدّث تلقائياً بـ Firestore
// أبداً (تبقى 'active' للأبد إلا لو تحقق getActiveSubscriptionByEmail من
// daysLeft يدوياً بكل قراءة). تُستدعى من netlify/functions/iptv-reminders.js
// (وظيفة مجدولة يومياً).
// idempotent بالكامل عبر remindersSent — تشغيلها أكثر من مرة بنفس اليوم
// آمن، ما يكرر إرسال نفس التذكير مرتين.
async function checkAndSendReminders() {
  const db = fb.getAdminFirestore();
  if (!db) { console.warn('[iptv-engine] Admin SDK غير متاح — تخطي فحص التذكيرات'); return { checked: 0 }; }

  const email = require('./email-service');
  const snap = await db.collection('iptv_subscriptions').where('status', '==', 'active').get();

  let checked = 0, reminded = 0, expired = 0;
  const today = new Date();

  for (const docSnap of snap.docs) {
    checked++;
    const data = docSnap.data();
    const daysLeft = Math.ceil((new Date(data.expiresAt) - today) / 86400000);
    const rs = data.remindersSent || { d7: false, d3: false, d1: false, expired: false };
    const updates = {};
    let toSend = null; // { daysLeft } — نرسل تذكير واحد بالأكثر بكل تشغيلة

    if (daysLeft < 0) {
      updates.status = 'expired';
      if (!rs.expired) { updates['remindersSent.expired'] = true; toSend = { daysLeft }; }
    } else if (daysLeft <= 1 && !rs.d1) {
      updates['remindersSent.d1'] = true; toSend = { daysLeft };
    } else if (daysLeft <= 3 && !rs.d3) {
      updates['remindersSent.d3'] = true; toSend = { daysLeft };
    } else if (daysLeft <= 7 && !rs.d7) {
      updates['remindersSent.d7'] = true; toSend = { daysLeft };
    }

    if (Object.keys(updates).length === 0) continue;
    updates.updatedAt = Date.now();

    try {
      await docSnap.ref.update(updates);
      if (daysLeft < 0) expired++;
      if (toSend && data.email) {
        await email.sendSubscriptionExpiringEmail({
          to: data.email, planName: data.planName || data.plan, expiresAt: data.expiresAt, daysLeft: toSend.daysLeft,
        });
        reminded++;
      }
    } catch (e) {
      console.warn(`[iptv-engine] فشل تحديث/تذكير اشتراك ${docSnap.id}:`, e.message);
    }
  }

  console.log(`[iptv-engine] checkAndSendReminders: فحص ${checked}، تذكير ${reminded}، إنهاء ${expired}`);
  return { checked, reminded, expired };
}

module.exports = { PLANS, planFromProductId, isIptvProduct, createOrRenewSubscriptionFromOrder, getActiveSubscriptionByEmail, checkAndSendReminders };
