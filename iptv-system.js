// ═══════════════════════════════════════════════════════════════════════════════
// 📺 IPTV — أدوات مساعدة خفيفة لصفحات الدفع (تعبئة بيانات العميل تلقائياً فقط)
// ─────────────────────────────────────────────────────────────────────────────
// ⚠️ تنبيه مهم (فحص شامل لنظام IPTV):
// هذا الملف كان يحتوي سابقاً على نظام اشتراكات IPTV كامل بديل — تفعيل اشتراك،
// حساب سعر بضريبة 15% وخصم 10% مختلقين، تتبع انتهاء الصلاحية، وتذكيرات عبر
// setInterval بالمتصفح — بالكامل عبر NxStore المحلي بدون أي مزامنة Firestore.
//
// فحصنا كل استدعاء لـ window.IPTVSystem.* بكل صفحات الموقع، ولقينا إن الدالة
// الوحيدة المُستخدمة فعلياً بأي مكان هي saveUserInfo (لتعبئة بيانات العميل
// تلقائياً بالمرة القادمة). البقية (تفعيل الاشتراك، حساب السعر، التذكيرات...)
// كانت كلها كوداً ميتاً غير مستدعى إطلاقاً — والأخطر إنها كانت تحسب بأسعار
// وضريبة لا علاقة لها بالكتالوج الحقيقي، لدرجة إنها لو استُدعيت بالغلط بأي
// تطوير مستقبلي كانت راح تنشئ "اشتراكاً" وهمياً محلياً بسعر خاطئ تماماً.
//
// النظام الحقيقي والوحيد المعتمد لاشتراكات IPTV الآن:
//   • netlify/functions/iptv-engine.js  — Firestore حقيقي، مربوط بتأكيد
//     الدفع الفعلي (paypal-capture-order.js)، يحسب تاريخ الانتهاء والتجديد.
//   • netlify/functions/iptv-status.js  — فحص حالة الاشتراك بالبريد.
//   • أسعار المنتجات: data.js (DEFAULT_PRODUCTS) + product-prices-fallback.json
//     — نفس كتالوج الأسعار المُتحقَّق منه سيرفر-سايد لبقية المتجر.
//
// أبقينا هنا فقط أدوات تعبئة بيانات العميل (غير حساسة، لا علاقة لها بالسعر
// أو حالة الاشتراك) لتسريع تعبئة نموذج الدفع بالمرة القادمة.
// ═══════════════════════════════════════════════════════════════════════════════

const IPTV_USER_INFO_KEY = 'nx_user_info';

function saveUserInfo(name, email, phone) {
  try {
    const userInfo = {
      name: (name || '').trim(),
      email: (email || '').trim().toLowerCase(),
      phone: (phone || '').trim(),
      savedAt: new Date().toISOString()
    };
    NxStore.setItem(IPTV_USER_INFO_KEY, JSON.stringify(userInfo));
  } catch (e) {
    console.warn('[IPTV] ⚠️ خطأ في حفظ معلومات المستخدم:', e);
  }
}

function getUserInfo() {
  try {
    const data = NxStore.getItem(IPTV_USER_INFO_KEY);
    return data ? JSON.parse(data) : null;
  } catch (e) {
    return null;
  }
}

function autoFillUserInfo() {
  const saved = getUserInfo();
  if (!saved) return;

  if (document.getElementById('customer-name')) {
    document.getElementById('customer-name').value = saved.name || '';
  }
  if (document.getElementById('customer-email')) {
    document.getElementById('customer-email').value = saved.email || '';
  }
  if (document.getElementById('customer-phone')) {
    document.getElementById('customer-phone').value = saved.phone || '';
  }
}

// ──────────────────────────────────────────────────────────────────────────────
// EXPORT
// ──────────────────────────────────────────────────────────────────────────────

window.IPTVSystem = {
  saveUserInfo,
  getUserInfo,
  autoFillUserInfo
};

// Auto-fill on page load if form fields exist
document.addEventListener('DOMContentLoaded', function () {
  autoFillUserInfo();
});
