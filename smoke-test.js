/**
 * scripts/smoke-test.js
 *
 * فحص "دخان" بسيط بعد كل نشر (deploy) على Netlify — يتأكد إن دوال الدفع
 * الأساسية شغّالة (مو 500 أو timeout) بدون ما ينشئ أي طلب حقيقي أو يلمس
 * بيانات فعلية. الهدف: يكتشف كسر صامت بمسار الدفع خلال ثوانٍ بدل ما
 * تكتشفه من شكوى عميل.
 *
 * الاستخدام:
 *   SITE_URL=https://nextorstore.netlify.app npm run smoke-test
 *
 * لأتمتة هذا بعد كل نشر تلقائياً على Netlify:
 *   Site settings > Build & deploy > Deploy notifications > Outgoing webhook
 *   (Deploy succeeded) → أو أضف Netlify Build Plugin / GitHub Action يشغّل
 *   هذا السكربت بعد كل push لـ main (شوف .github/workflows/smoke-test.yml
 *   المرفق كمثال جاهز).
 *
 * لو أي فحص فشل، السكربت يخرج بـ exit code 1 (يفشل الـ CI/الـ webhook).
 */

const SITE_URL = (process.env.SITE_URL || 'https://nextorstore.netlify.app').replace(/\/$/, '');
const BASE = `${SITE_URL}/.netlify/functions`;

// دالة GET بسيطة وبدون آثار جانبية — ترجع فقط clientId + العملات المدعومة
const GET_CHECKS = [
  { name: 'paypal-create-order (GET)', path: '/paypal-create-order', method: 'GET' },
];

// دوال تُفحص عبر OPTIONS (CORS preflight) — لا تنشئ أي طلب أو تعالج بيانات حقيقية،
// فقط تتأكد إن الدالة منشورة وترد (وليست 500/timeout)
const OPTIONS_CHECKS = [
  '/paypal-create-order',
  '/paypal-capture-order',
  '/paypal-webhook',
  '/verify-payment',
  '/contact-form',
  '/verify-captcha',
  '/recaptcha-verify',
  '/paypal-return',
  '/admin-login',
];

const TIMEOUT_MS = 10000;

async function fetchWithTimeout(url, opts) {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...opts, signal: controller.signal });
  } finally {
    clearTimeout(t);
  }
}

async function checkGet({ name, path, method }) {
  const url = `${BASE}${path}`;
  try {
    const res = await fetchWithTimeout(url, { method });
    if (res.status >= 500) {
      return { name, ok: false, detail: `HTTP ${res.status}` };
    }
    let json = null;
    try { json = await res.json(); } catch { /* not JSON, fine */ }
    if (path.includes('paypal-create-order') && res.status === 200 && !json?.clientId) {
      return { name, ok: false, detail: 'رد 200 لكن بدون clientId — شكل الاستجابة تغيّر؟' };
    }
    // العملات المفعّلة للدفع يجب أن تحوي USD دائماً (PAYPAL_ENABLED_CURRENCIES الافتراضي)
    if (path.includes('paypal-create-order') && res.status === 200 && !(Array.isArray(json?.currencies) && json.currencies.includes('USD'))) {
      return { name, ok: false, detail: 'قائمة currencies لا تحوي USD — فحص PAYPAL_ENABLED_CURRENCIES' };
    }
    return { name, ok: true, detail: `HTTP ${res.status}` };
  } catch (err) {
    return { name, ok: false, detail: err.name === 'AbortError' ? 'انتهت المهلة (timeout)' : err.message };
  }
}

async function checkOptions(path) {
  const url = `${BASE}${path}`;
  try {
    const res = await fetchWithTimeout(url, { method: 'OPTIONS' });
    // أي رد غير 500/network error/timeout يعني الدالة حية وتعالج الطلبات
    if (res.status >= 500) {
      return { name: `${path} (OPTIONS)`, ok: false, detail: `HTTP ${res.status}` };
    }
    return { name: `${path} (OPTIONS)`, ok: true, detail: `HTTP ${res.status}` };
  } catch (err) {
    return { name: `${path} (OPTIONS)`, ok: false, detail: err.name === 'AbortError' ? 'انتهت المهلة (timeout)' : err.message };
  }
}

async function main() {
  console.log(`🔎 فحص الدخان على: ${SITE_URL}\n`);

  const results = [];
  for (const c of GET_CHECKS) results.push(await checkGet(c));
  for (const p of OPTIONS_CHECKS) results.push(await checkOptions(p));

  let failed = 0;
  for (const r of results) {
    const icon = r.ok ? '✅' : '❌';
    if (!r.ok) failed++;
    console.log(`${icon} ${r.name} — ${r.detail}`);
  }

  console.log(`\n${results.length - failed}/${results.length} فحص ناجح`);

  if (failed > 0) {
    console.error(`\n🚨 فيه ${failed} فحص فاشل — راجع مسار الدفع قبل ما تثق بهذا النشر.`);
    process.exit(1);
  }
  console.log('\n🎉 كل الفحوصات ناجحة.');
  process.exit(0);
}

main().catch((err) => {
  console.error('❌ السكربت نفسه فشل:', err);
  process.exit(1);
});
