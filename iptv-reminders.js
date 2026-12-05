// ═══════════════════════════════════════════════════════════════
// iptv-reminders.js — وظيفة مجدولة (Netlify Scheduled Function)
// ───────────────────────────────────────────────────────────────
// تشتغل يومياً وتستدعي iptvEngine.checkAndSendReminders() اللي:
//   • ترسل تذكير بريدي لكل عميل قبل 7 أيام / 3 أيام / يوم واحد من انتهاء
//     اشتراك IPTV النشط (مرة وحدة لكل حد، عبر remindersSent).
//   • تحوّل حالة أي اشتراك تجاوز تاريخ انتهائه فعلياً من 'active' إلى
//     'expired' بـ Firestore (كانت تبقى 'active' للأبد بدون هذا).
//
// ⚠️ السياق: schema التذكيرات (remindersSent: d7/d3/d1/expired) كان جاهزاً
// بـ iptv-engine.js من البداية، لكن ولا شي كان يستدعيه فعلياً — يعني ولا
// عميل وصله تنبيه قبل انتهاء اشتراكه، فرصة تجديد حقيقية كانت تضيع بصمت.
//
// انشر — Netlify يكتشف exports.config.schedule تلقائياً ويفعّل الجدولة.
// يعتمد على نفس متغيرات البيئة المستخدمة بباقي دوال IPTV/الإيميل:
// FIREBASE_SERVICE_ACCOUNT (أو REST fallback)، RESEND_API_KEY.
// ═══════════════════════════════════════════════════════════════

const iptvEngine = require('./iptv-engine');
const { withSentry } = require('./sentry-init');

async function handleRequest(event) {
  try {
    const result = await iptvEngine.checkAndSendReminders();
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ success: true, ...result }),
    };
  } catch (e) {
    console.error('[iptv-reminders] فشل:', e.message);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ success: false, error: e.message }),
    };
  }
};

// كل يوم الساعة 9 صباحاً UTC (~12 ظهراً بتوقيت البحرين) — وقت مناسب
// ما هو مبكر جداً ولا متأخر، بعيد عن ساعات الذروة الليلية للطلبات.
exports.config = { schedule: '0 9 * * *' };
exports.handler = withSentry(handleRequest, 'iptv-reminders');
