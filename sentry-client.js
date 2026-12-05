// ═══════════════════════════════════════════════════════════════
// sentry-client.js — مراقبة أخطاء حقيقية بجهة المتصفح (Sentry Browser SDK)
// ───────────────────────────────────────────────────────────────
// ⚠️ قبل هذا الملف: أخطاء المتصفح (زي "is not a function"، "Missing
// permissions"، إلخ) كانت تُكتشف فقط لو فتح أحد أدوات المطوّر بالمتصفح
// وشاف الخطأ بنفسه بالصدفة — كل الأخطاء اللي صُلّحت هذي الجلسة كانت
// موجودة فعلياً بالإنتاج لفترة قبل ما نكتشفها بلقطات شاشة يدوية. هذا
// الملف يرسل نفس الأخطاء تلقائياً لـ Sentry بلحظة حدوثها لأي زائر حقيقي.
//
// ⚠️ يتطلب SENTRY_CLIENT_DSN — DSN مخصص لمشروع "Browser/JavaScript" على
// sentry.io (مختلف عن SENTRY_DSN المستخدم بجهة السيرفر، وهو نفسه، عادةً
// نفس المشروع بس DSN مختلف لكل نوع "platform" تسجّله بـ Sentry).
// بدون DSN، هذا الملف لا يفعل شيئاً إطلاقاً — آمن تماماً حتى لو نُشر
// بدون إعداد لاحقاً.
// ═══════════════════════════════════════════════════════════════
(function(){
  'use strict';

  // 🔧 ضع DSN مشروع Sentry (Browser/JavaScript) هنا بعد إنشائه من sentry.io
  var SENTRY_CLIENT_DSN = '';

  if (!SENTRY_CLIENT_DSN) return; // غير مفعّل بعد — لا نحمّل أي شي، صفر تأثير على الأداء

  var script = document.createElement('script');
  script.src = 'https://browser.sentry-cdn.com/7.120.3/bundle.tracing.min.js';
  script.crossOrigin = 'anonymous';
  script.onload = function(){
    try {
      Sentry.init({
        dsn: SENTRY_CLIENT_DSN,
        environment: (location.hostname === 'nextorstore.netlify.app') ? 'production' : 'preview',
        tracesSampleRate: 0.05, // عيّنة صغيرة من تتبع الأداء — يوفر حصة Sentry المجانية
        // 🔒 تنقية دفاعية — نفس مبدأ النسخة بجهة السيرفر: لا نرسل أي شي يشبه
        // سر/توكن حتى لو تسرّب بالخطأ لرسالة خطأ بمكان ما بالكود
        beforeSend: function(event){
          try {
            var scrub = function(s){
              return typeof s === 'string'
                ? s.replace(/([A-Za-z0-9_-]*(secret|token|api[_-]?key|password)[A-Za-z0-9_-]*\s*[:=]\s*)([^\s,'"]+)/gi, '$1[REDACTED]')
                : s;
            };
            if (event.message) event.message = scrub(event.message);
            if (event.exception && event.exception.values) {
              event.exception.values.forEach(function(v){ if (v.value) v.value = scrub(v.value); });
            }
          } catch(e) { /* التنقية نفسها ما لازم تمنع إرسال الخطأ الأصلي */ }
          return event;
        },
        // نتجاهل ضجيج معروف غير مفيد (امتدادات متصفح، إلغاء طلبات fetch طبيعي، إلخ)
        ignoreErrors: [
          'ResizeObserver loop limit exceeded',
          'Non-Error promise rejection captured',
          /extension\//i,
          /^Network request failed$/,
        ],
      });
      // ربط الصفحة الحالية + الجهاز (بدون أي بيانات شخصية) — يساعد بتتبع أي
      // صفحة تحديداً صار فيها الخطأ
      Sentry.setTag('page', location.pathname);
    } catch(e) { console.warn('[sentry-client] فشل التهيئة:', e.message); }
  };
  script.onerror = function(){ /* فشل تحميل CDN — نتجاهل بهدوء، الموقع يشتغل عادي بدونه */ };
  document.head.appendChild(script);
})();
