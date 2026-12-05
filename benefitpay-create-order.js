/*
 benefitpay-create-order.js
 ------------------------------------------------------------
 ⚠️ هذا الملف "سقالة" (scaffold) جاهزة، مو تكامل فعلي شغّال بعد.

 ليش؟ لأني ما عندي وثائق API الرسمية لشركة Benefit (البحرين) — endpoints
 الدفع الحقيقية، شكل الطلب (request body) المطلوب، شكل الرد، وطريقة
 التحقق من الويب هوك تختلف من بوابة لثانية ولازم تُؤخذ من:
   https://www.benefit.bh  (تواصل مع فريق Benefit التجاري لطلب Merchant API docs)

 بدل ما "أخمّن" رابط API وأشكال بيانات قد تكون غلط تماماً (وتفشل بصمت أو
 أسوأ توصل بيانات غلط لشركة دفع حقيقية)، بنيت لك الجزء اللي فعلاً مضمون
 وآمن 100% (التحقق من السعر الحقيقي + كشف الاحتيال — نفس نمط PayPal)،
 وتركت مكان الاستدعاء الفعلي لـ Benefit API بتعليق TODO واضح.

 خطوات التفعيل الحقيقي:
   1. تواصل مع Benefit واطلب Merchant/API onboarding لمتجرك
   2. بعد ما توصلك الوثائق، عبّي القسم المحدد بـ "TODO: استدعاء Benefit API"
   3. أنشئ ملف benefitpay-webhook.js بنفس نمط paypal-webhook.js
      (توقيع إلزامي، fail-closed، استخدام claimCodesAtomic وclaimOrderForDelivery)
   4. أضف زر "ادفع عبر Benefit" بصفحة checkout.html بجانب أزرار PayPal
 ═══════════════════════════════════════════════════════
*/

// ── نفس نمط التحقق من السعر الحقيقي المستخدم بمسار PayPal ──
const fb = require('./firebase-admin-helper');
const { withSentry } = require('./sentry-init');
let FALLBACK_CATALOG = {};
try { FALLBACK_CATALOG = require('./product-prices-fallback.json'); } catch(e) {}

async function resolveRealPriceUSD(fb, productId) {
  try {
    const prod = await fb.getProduct(productId);
    if (prod && prod.priceUSD != null) return Number(prod.priceUSD);
  } catch(e) {}
  const fb2 = FALLBACK_CATALOG[String(productId)];
  if (fb2 && fb2.priceUSD != null) return Number(fb2.priceUSD);
  return null;
}

const RATE_USD_BHD = 0.377;

function cors(o) {
  return { 'Access-Control-Allow-Origin': fb.safeOrigin(o), 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Content-Type': 'application/json; charset=utf-8' };
}

function genOrderId() {
  return 'NXT-' + Date.now().toString(36).toUpperCase() + '-' + require('crypto').randomBytes(5).toString('hex').toUpperCase();
}

async function handleRequest(event) {
  const origin = event.headers?.origin || '*';
  const h = cors(origin);
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: h, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers: h, body: JSON.stringify({ error: 'Method not allowed' }) };

  let body;
  try { body = JSON.parse(event.body || '{}'); } catch { return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Invalid JSON' }) }; }

  const { email, productId, productName, quantity = 1 } = body;
  if (!email || !productId) {
    return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Missing required fields: email, productId' }) };
  }

  // ── ✅ هذا الجزء حقيقي وجاهز — نفس حماية مسار PayPal ──
  const realPriceUSD = await resolveRealPriceUSD(fb, productId);
  if (realPriceUSD === null) {
    return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Unknown product', code: 'PRODUCT_NOT_FOUND', productId }) };
  }
  const qty = Math.max(1, Number(quantity) || 1);
  const realTotalUSD = +(realPriceUSD * qty).toFixed(2);
  const realTotalBHD = +(realTotalUSD * RATE_USD_BHD).toFixed(3);
  const orderId = genOrderId();

  // ═══════════════════════════════════════════════════════
  // 🚧 TODO: استدعاء Benefit API الحقيقي هنا
  // ═══════════════════════════════════════════════════════
  // مثال توضيحي فقط (استبدله بالرابط/الحقول الحقيقية من وثائق Benefit):
  //
  // const bpResp = await fetch(process.env.BENEFITPAY_API_URL, {
  //   method: 'POST',
  //   headers: {
  //     'Authorization': `Bearer ${process.env.BENEFITPAY_API_KEY}`,
  //     'Content-Type': 'application/json',
  //   },
  //   body: JSON.stringify({
  //     merchant_order_id: orderId,
  //     amount: realTotalBHD,
  //     currency: 'BHD',
  //     return_url: `${process.env.SITE_URL}/thankyou.html?order=${orderId}`,
  //     webhook_url: `${process.env.SITE_URL}/.netlify/functions/benefitpay-webhook`,
  //   }),
  // });
  // const bpData = await bpResp.json();
  // if (!bpResp.ok || !bpData.payment_url) {
  //   return { statusCode: 502, headers: h, body: JSON.stringify({ error: 'Benefit Pay error', details: bpData }) };
  // }

  return {
    statusCode: 501,
    headers: h,
    body: JSON.stringify({
      error: 'Benefit Pay integration not yet configured',
      code: 'NOT_IMPLEMENTED',
      note: 'هذا الملف سقالة جاهزة — يحتاج ربط API الحقيقي من Benefit قبل الاستخدام. راجع التعليقات أعلى الملف.',
      wouldChargeUSD: realTotalUSD,
      wouldChargeBHD: realTotalBHD,
      orderId,
    }),
  };
};

exports.handler = withSentry(handleRequest, 'benefitpay-create-order');
