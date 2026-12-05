// ═══════════════════════════════════════════════════════════════
// order-status-notify.js — يُستدعى من لوحة الإدارة (shared.js →
// updateOrderStatus()) بعد ما يغيّر الأدمن حالة طلب من القائمة المنسدلة.
// يرسل للعميل: (1) إشعار داخلي بالجرس عبر device_states، (2) Push حقيقي
// لو مفعّل عنده — القناتين معاً، مو بديل عن بعض.
//
// ⚠️ هذا المسار "غير حرج" عمداً: أي فشل هنا (خطأ شبكة، VAPID غير مضبوط،
// العميل ما فعّل الإشعارات) يُبتلَع بهدوء ويرجّع 200 دائماً — تغيير حالة
// الطلب نفسه صار بالفعل بنجاح بـ Firestore من المتصفح قبل ما توصل هذي
// الدالة، فلا نريد أي خطأ هنا يظهر للأدمن وكأن تحديث الطلب فشل.
//
// POST { orderId, email, newStatus, productName }
// ═══════════════════════════════════════════════════════════════
const fb = require('./firebase-admin-helper');
const pushEngine = require('./push-engine');
const { requireAdmin, corsHeaders } = require('./auth-helper');

const { withSentry } = require('./sentry-init');
const STATUS_LABELS_AR = {
  pending:        'قيد المعالجة',
  processing:     'جارٍ التجهيز',
  delivered:      'تم تسليم طلبك ✅',
  completed:      'تم تسليم طلبك ✅',
  partial_refund: 'تم استرداد جزئي من طلبك',
  refunded:       'تم استرداد مبلغ طلبك',
  cancelled:      'تم إلغاء طلبك',
};

async function handleRequest(event) {
  const h = corsHeaders(event.headers?.origin || event.headers?.Origin, 'POST, OPTIONS');
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: h, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers: h, body: JSON.stringify({ error: 'Method not allowed' }) };

  // محمي بنفس صلاحيات الأدمن — هذا مسار إشعار يُستدعى من لوحة الإدارة فقط،
  // مو من العميل، فلا داعي يكون عاماً. أي دور أدمن صالح يكفي (مصفوفة فارغة).
  const auth = await requireAdmin(event, []);
  if (!auth.ok) return { statusCode: auth.error === 'insufficient_role' ? 403 : 401, headers: h, body: JSON.stringify({ error: auth.error || 'غير مصرّح' }) };

  let body = {};
  try { body = JSON.parse(event.body || '{}'); } catch { /* تجاهل */ }
  const { orderId, email, newStatus, productName } = body;
  if (!email || !newStatus) {
    return { statusCode: 200, headers: h, body: JSON.stringify({ notified: false, reason: 'missing_fields' }) };
  }

  const label = STATUS_LABELS_AR[newStatus] || `تحديث حالة الطلب: ${newStatus}`;
  const title = 'تحديث على طلبك 📦';
  const message = `${productName ? productName + ' — ' : ''}${label}${orderId ? ' (رقم الطلب: ' + orderId + ')' : ''}`;

  const results = { inApp: false, push: { sent: 0, failed: 0 } };
  try {
    results.inApp = await fb.pushInAppNotification(email, {
      type: newStatus === 'cancelled' ? 'warning' : 'success',
      icon: newStatus === 'cancelled' ? '❌' : '📦',
      title,
      message,
      link: orderId ? `/login.html?track=${encodeURIComponent(orderId)}` : null,
    });
  } catch (e) { console.warn('[order-status-notify] in-app failed:', e.message); }

  try {
    results.push = await pushEngine.sendPushToEmail(email, {
      title,
      body: message,
      url: orderId ? `/?order=${encodeURIComponent(orderId)}` : '/',
      tag: orderId ? `order-${orderId}` : undefined, // يستبدل إشعار سابق لنفس الطلب بدل التكديس
    });
  } catch (e) { console.warn('[order-status-notify] push failed:', e.message); }

  return { statusCode: 200, headers: h, body: JSON.stringify({ notified: true, results }) };
};

exports.handler = withSentry(handleRequest, 'order-status-notify');
