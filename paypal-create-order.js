// ═══════════════════════════════════════════════════════════════
// paypal-create-order.js  v5.0 — مع رسوم + احتيال + عملات متعددة
// GET  → clientId للـ SDK
// POST → ينشئ PayPal Order + يحفظ pending في Firebase
// ═══════════════════════════════════════════════════════════════

const fb = require('./firebase-admin-helper');
const { getClientIp, isValidOrderId } = require('./request-helper');

const { withSentry } = require('./sentry-init');
const PAYPAL_BASE = process.env.PAYPAL_ENV === 'production'
  ? 'https://api-m.paypal.com'
  : 'https://api-m.sandbox.paypal.com';

// ── كتالوج أسعار احتياطي (نسخة من data.js) — يُستخدم فقط إذا المنتج غير موجود في Firestore ──
// ⚠️ حدّث هذا الملف يدوياً كل ما تضيف منتج جديد بـ data.js حتى يبقى التحقق شغال لكل المنتجات
let FALLBACK_CATALOG = {};
try { FALLBACK_CATALOG = require('./product-prices-fallback.json'); } catch(e) { console.warn('[create-order] fallback catalog missing'); }

// ── التحقق من السعر والاسم الحقيقيين لمنتج معيّن: Firestore أولاً، ثم fallback ──
// الاسم أيضاً يُؤخذ من الكتالوج: اسم العنصر كان يأتي من العميل ويُخزَّن بالطلب ثم يُعرض
// بلوحة الإدارة (innerHTML) وبالبريد — مدخل لحقن HTML/سكربت (Stored XSS) ولانتحال اسم منتج.
async function resolveRealProduct(fb, productId) {
  try {
    const prod = await fb.getProduct(productId);
    if (prod && prod.priceUSD != null) {
      return { priceUSD: Number(prod.priceUSD), name: typeof prod.name === 'string' ? prod.name : '' };
    }
  } catch(e) { /* تجاهل وانتقل للـ fallback */ }
  const fb2 = FALLBACK_CATALOG[String(productId)];
  if (fb2 && fb2.priceUSD != null) return { priceUSD: Number(fb2.priceUSD), name: typeof fb2.name === 'string' ? fb2.name : '' };
  return null; // منتج غير معروف — لا نثق بأي سعر يرسله العميل
}
async function resolveRealPriceUSD(fb, productId) {
  const p = await resolveRealProduct(fb, productId);
  return p ? p.priceUSD : null;
}

const SITE_URL = (process.env.SITE_URL || 'https://nextorstore.netlify.app').replace(/\/$/, '');

// ── العملات وأسعار الصرف: المصدر الوحيد currency-helper.js ──────────
// ⚠️ المعدّل = "كم وحدة من العملة تساوي 1 دولار" → USD→عملة ضرب، عملة→USD قسمة.
// (كان هذا الملف يعكس الاتجاهين فيُسعَّر العميل بـ BHD/KWD/OMR بزيادة ~7–10×
// وبـ SAR/AED بنقص ~93%. وكانت EUR/GBP/CAD/AUD مسموحة بلا سعر صرف فتُحسب بسعر USD
// نفسه — أي دفع بـ AUD بالـ API المباشر كان يعطي خصماً ~35%.)
const {
  usdToCurrency, currencyToUsd, usdToBhd, decimalsOf, enabledPayPalCurrencies,
} = require('./currency-helper');
// العملات المفعّلة للدفع: الافتراضي USD فقط، وتُفعَّل غيرها بمتغير البيئة
// PAYPAL_ENABLED_CURRENCIES (مثال "USD,SAR,AED") بعد التأكد من دعم حساب PayPal لها.
// أي عملة بلا سعر صرف معرَّف بالمساعد تُستبعد تلقائياً.
const PAYPAL_SUPPORTED = new Set(enabledPayPalCurrencies());

// ── رسوم PayPal حسب المنطقة ──────────────────────────────────
const PAYPAL_FEES = {
  BHD: { pct: 0.0349, fixed: 0.184 },  // 3.49% + 0.49 USD → BHD
  USD: { pct: 0.0349, fixed: 0.49  },
  SAR: { pct: 0.0349, fixed: 1.84  },
  KWD: { pct: 0.0349, fixed: 0.15  },
  AED: { pct: 0.0349, fixed: 1.80  },
  QAR: { pct: 0.0349, fixed: 1.78  },
  OMR: { pct: 0.0349, fixed: 0.189 },
  default: { pct: 0.0349, fixed: 0.49 },
};

function calcPayPalFee(amount, currency) {
  const fee = PAYPAL_FEES[currency] || PAYPAL_FEES.default;
  return +(amount * fee.pct + fee.fixed).toFixed(3);
}

// ── جدول الخصم حسب XP (نسخة مطابقة لـ xp-professional-system.js) ──
// ⚠️ نحتفظ بنسخة هنا لأن الملف الأصلي مصمم للمتصفح (يعتمد على window/class)،
// والقيمة الوحيدة المهمة أمنياً هنا هي عتبات XP ونسبة الخصم لكل مستوى —
// حدّث هذا الجدول يدوياً لو غيّرت المستويات أو نسب الخصم بـ xp-professional-system.js
const XP_DISCOUNT_TIERS = [
  { xp: 10000, disc: 30 }, { xp: 6500, disc: 28 }, { xp: 4500, disc: 25 },
  { xp: 3000, disc: 22 },  { xp: 2000, disc: 18 }, { xp: 1300, disc: 15 },
  { xp: 800,  disc: 12 },  { xp: 400,  disc: 8  }, { xp: 150,  disc: 5  },
  { xp: 0,    disc: 0  },
];
function getVerifiedXPDiscount(totalXP) {
  const xp = Number(totalXP) || 0;
  for (const tier of XP_DISCOUNT_TIERS) {
    if (xp >= tier.xp) return tier.disc;
  }
  return 0;
}

function cors(origin) {
  return {
    'Access-Control-Allow-Origin':  fb.safeOrigin(origin),
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Content-Type': 'application/json; charset=utf-8',
  };
}

async function getAccessToken() {
  const ID  = process.env.PAYPAL_CLIENT_ID     || '';
  const SEC = process.env.PAYPAL_CLIENT_SECRET || '';
  if (!ID || !SEC) throw new Error('PayPal credentials not configured');
  const res = await fetch(`${PAYPAL_BASE}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      'Authorization': 'Basic ' + Buffer.from(`${ID}:${SEC}`).toString('base64'),
      'Content-Type':  'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });
  const d = await res.json();
  if (!res.ok) throw new Error(d.error_description || 'PayPal auth failed');
  return d.access_token;
}

// ══ كشف الاحتيال ══════════════════════════════════════════════
function fraudScore(body, event) {
  let score = 0;
  const flags = [];
  const clientIP = getClientIp(event);

  // قيمة مرتفعة جداً
  const totalUSD = (body.items || []).reduce((s,i) => s + (Number(i.priceUSD||0)*Number(i.quantity||1)), 0);
  if (totalUSD > 100)  { score += 20; flags.push('HIGH_VALUE'); }
  if (totalUSD > 300)  { score += 30; flags.push('VERY_HIGH_VALUE'); }

  // بريد مشبوه
  const email = (body.email || '').toLowerCase();
  if (/test|fake|spam|temp|trash/.test(email)) { score += 25; flags.push('SUSPICIOUS_EMAIL'); }
  if (!/@[a-z0-9.-]+\.[a-z]{2,}$/.test(email)) { score += 40; flags.push('INVALID_EMAIL'); }

  // كمية عالية
  const totalQty = (body.items || []).reduce((s,i) => s + Number(i.quantity||1), 0);
  if (totalQty > 5)  { score += 15; flags.push('HIGH_QUANTITY'); }
  if (totalQty > 20) { score += 35; flags.push('BULK_ORDER'); }

  // دولة غير البحرين/الخليج مع BHD
  if (body.currency === 'BHD' && body.country && !['BH','SA','KW','AE','QA','OM'].includes(body.country)) {
    score += 20; flags.push('CURRENCY_MISMATCH');
  }

  return { score, flags, clientIP, requiresReview: score >= 50 };
}

async function handleRequest(event) {
  const origin = event.headers?.origin || '*';
  const h = cors(origin);

  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: h, body: '' };

  // ── GET: إرجاع clientId + عملات مدعومة ──
  if (event.httpMethod === 'GET') {
    return {
      statusCode: 200, headers: h,
      body: JSON.stringify({
        clientId:    process.env.PAYPAL_CLIENT_ID || 'sb',
        currencies:  Array.from(PAYPAL_SUPPORTED),
        feeRates:    Object.fromEntries(Array.from(PAYPAL_SUPPORTED).map(c => [c, PAYPAL_FEES[c] || PAYPAL_FEES.default])),
      }),
    };
  }

  if (event.httpMethod !== 'POST') return { statusCode: 405, headers: h, body: '{}' };

  // ── حد المعدل: يمنع إغراق نقطة إنشاء الطلب ──
  const clientIP = getClientIp(event);
  // (فحص أمني 1 أغسطس 2026) fail-open مقصود هنا: عطل الحد لا يجب أن يمنع دفعاً حقيقياً — نفس منطق نص السطر بـ firebase-admin-helper.js
  const rl = await fb.checkRateLimit('paypal-create-order', clientIP, 10, 60);
  if (!rl.allowed) {
    console.warn(`[create-order] Rate limit exceeded for IP ${clientIP}`);
    return { statusCode: 429, headers: h, body: JSON.stringify({ error: 'Too many requests, please try again shortly', code: 'RATE_LIMITED' }) };
  }

  let body = {};
  try { body = event.body ? JSON.parse(event.body) : {}; }
  catch { return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Bad JSON' }) }; }

  const {
    items, email, phone, orderId,
    currency = 'USD', discount = 0, xpDiscount = 0, couponCode = '',
    includeFees = false,  // هل يريد العميل تضمين رسوم PayPal؟
    country = '',
  } = body;

  if (!items?.length || !orderId || !email) {
    return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Missing: items, orderId, email' }) };
  }
  if (!isValidOrderId(String(orderId))) {
    return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Invalid orderId format', code: 'INVALID_ORDER_ID' }) };
  }

  // ── تحقق من العملة ──
  const cur = PAYPAL_SUPPORTED.has(currency) ? currency : 'USD';

  // ── حدود/صيغة العناصر (الكمية كانت بلا أي قيد: سالبة/كسرية/ضخمة تُربك الإجمالي والكوبون) ──
  if (!Array.isArray(items) || items.length > 20) {
    return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Invalid items', code: 'INVALID_ITEMS' }) };
  }
  for (const item of items) {
    const q = Number(item && item.quantity == null ? 1 : item && item.quantity);
    if (!item || typeof item !== 'object' || !Number.isInteger(q) || q < 1 || q > 50) {
      return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Invalid quantity', code: 'INVALID_QUANTITY' }) };
    }
    item.quantity = q;
  }
  // البريد بصيغة موحّدة (حروف صغيرة): قواعد Firestore تقارنه حرفياً ببريد حساب العميل
  const emailNorm = String(email).trim().toLowerCase();

  // ── التحقق من السعر الحقيقي لكل منتج (لا نثق بـ priceUSD القادم من العميل) ──
  const priceMismatches = [];
  for (const item of items) {
    const real = await resolveRealProduct(fb, item.id);
    const realPrice = real ? real.priceUSD : null;
    if (realPrice === null) {
      console.error(`[create-order] ❌ منتج غير معروف: ${item.id} — تم رفض الطلب`);
      return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Unknown product', code: 'PRODUCT_NOT_FOUND', productId: item.id }) };
    }
    if (Math.abs(realPrice - Number(item.priceUSD || 0)) > 0.01) {
      priceMismatches.push({ id: item.id, clientPrice: item.priceUSD, realPrice });
    }
    item.priceUSD = realPrice; // ← نستبدل سعر العميل بالسعر الحقيقي دائماً
    // الاسم: من الكتالوج إن وُجد، وإلا نعقّم اسم العميل (بلا وسوم/محارف تحكم) ونقصّه
    item.name = (real.name || String(item.name || 'Product')).replace(/[\u0000-\u001f\u007f<>]/g, ' ').trim().slice(0, 120) || 'Product';
  }
  if (priceMismatches.length > 0) {
    console.error(`[create-order] 🚨 محاولة تلاعب بالسعر! orderId:${orderId} IP:${getClientIp(event)}`, JSON.stringify(priceMismatches));
  }

  // ── التحقق من خصم XP: لا نثق بالقيمة القادمة من العميل إطلاقاً ──
  // نجيب إجمالي XP الحقيقي المخزّن للمستخدم ونحسب الخصم المستحق فعلياً منه،
  // ونتجاهل تماماً أي xpDiscount أُرسل بالطلب (كان بالإمكان إرسال أي رقم
  // والحصول على خصم مجاني بدون كسب أي XP فعلياً — هذا يمنع ذلك نهائياً).
  const realUserXP = email ? await fb.getUserXPTotal(email) : 0;
  const verifiedXpDiscount = getVerifiedXPDiscount(realUserXP);
  const xpDiscountTampered = Math.abs(Number(xpDiscount||0) - verifiedXpDiscount) > 0.01;
  if (xpDiscountTampered) {
    console.error(`[create-order] 🚨 محاولة تلاعب بخصم XP! orderId:${orderId} email:${email} claimed:${xpDiscount} real:${verifiedXpDiscount} IP:${getClientIp(event)}`);
  }

  // ── التحقق من كود الخصم: لا نثق بنسبة discount القادمة من العميل إطلاقاً ──
  // قبل هذا التعديل كانت أي قيمة discount يرسلها المتصفح تُقبل مباشرة بدون
  // أي تحقق من وجود كوبون حقيقي — يعني أي شخص يفتح DevTools ويرسل discount:90
  // ويشتري بخصم وهمي 100%. الآن: نتحقق من couponCode مقابل القائمة الحقيقية
  // المخزّنة بـ Firestore (coupons/data — نفس اللي تديره من لوحة الإدارة)
  // ونحسب نسبة الخصم المستحقة فعلياً بأنفسنا، بغض النظر عمّا يدّعيه العميل.
  const subTotalForCoupon = items.reduce((s,i) => s + Number(i.priceUSD||0) * Number(i.quantity||1), 0);
  const couponResult = couponCode ? await fb.validateCouponServerSide(couponCode, email, subTotalForCoupon) : { valid: false, discountPercent: 0 };
  const verifiedCouponDiscount = couponResult.valid ? couponResult.discountPercent : 0;
  const couponTampered = Math.abs(Number(discount||0) - verifiedCouponDiscount) > 0.5;
  if (couponCode && !couponResult.valid) {
    console.warn(`[create-order] كوبون غير صالح (${couponResult.reason}): orderId:${orderId} code:${couponCode} email:${email}`);
  }
  if (couponTampered) {
    console.error(`[create-order] 🚨 محاولة تلاعب بكود الخصم! orderId:${orderId} email:${email} claimed:${discount}% code:${couponCode||'—'} real:${verifiedCouponDiscount}% IP:${getClientIp(event)}`);
  }

  // ── حساب الإجمالي (الآن بالأسعار الحقيقية وخصم الكوبون المُتحقَّق منه فقط) ──
  const totalDiscount = Math.min(100, verifiedCouponDiscount + verifiedXpDiscount);
  const subTotal = subTotalForCoupon;
  let itemTotal = Math.max(0.01, +(subTotal * (1 - totalDiscount/100)).toFixed(2));

  // تحويل لعملة العميل إذا ليست USD
  let totalInCurrency = usdToCurrency(itemTotal, cur);

  // ── رسوم PayPal ──
  const feeAmount = calcPayPalFee(totalInCurrency, cur);
  const totalWithFees = includeFees
    ? +(totalInCurrency + feeAmount).toFixed(3)
    : totalInCurrency;

  const finalUSD = currencyToUsd(totalWithFees, cur);
  const finalBHD = usdToBhd(finalUSD);

  // ── كشف الاحتيال ──
  const fraud = fraudScore({ ...body, currency: cur }, event);
  const orderStatus = fraud.requiresReview ? 'review' : 'pending';

  if (fraud.score >= 90) {
    console.warn(`[fraud-block] Order ${orderId} blocked. Score:${fraud.score} IP:${fraud.clientIP}`);
    return {
      statusCode: 403, headers: h,
      body: JSON.stringify({ error: 'Order blocked for security review', code: 'FRAUD_BLOCKED' }),
    };
  }

  // 🔒 حماية ملكية/حالة الطلب: orderId يأتي من العميل، وكان الحفظ دمجاً (merge) بلا أي فحص —
  // فكل من يعرف رقم طلب موجود (يظهر بروابط وواتساب) يقدر يكتب فوقه بريده وبنوده وحالته
  // 'pending' فيفسد سجل صاحبه. نسمح فقط بإعادة إنشاء طلب *معلّق غير مدفوع* لنفس البريد.
  {
    const prior = await fb.getOrder(String(orderId));
    if (prior) {
      const sameOwner = prior.email && String(prior.email).toLowerCase() === String(email).toLowerCase().trim();
      const unpaid = (!prior.status || ['pending', 'abandoned'].includes(prior.status))
        && !prior.paidAt && !prior.paypalCaptureId && !prior.captureId;
      if (!(sameOwner && unpaid)) {
        console.error(`[create-order] 🚨 محاولة الكتابة فوق طلب موجود! orderId:${orderId} status:${prior.status} IP:${clientIP}`);
        return { statusCode: 409, headers: h, body: JSON.stringify({ error: 'Order already exists', code: 'ORDER_EXISTS' }) };
      }
    }
  }

  try {
    // ── حفظ الطلب في Firebase ──
    await fb.updateOrder(orderId, {
      id:            orderId,
      email:         emailNorm,
      phone:         String(phone || '').replace(/[^0-9+\s()-]/g, '').slice(0, 24),
      status:        orderStatus,
      payMethod:     'paypal',
      currency:      cur,
      discount:      totalDiscount,
      couponCode:    couponResult.valid ? couponResult.coupon.code : '',
      totalUSD:      finalUSD,
      totalBHD:      finalBHD,
      totalInCurrency: totalWithFees,
      paypalFeeAmt:  feeAmount,
      includedFees:  includeFees,
      country:       country || '',
      items:         JSON.stringify(items),
      fraudScore:    fraud.score,
      fraudFlags:    fraud.flags.join(','),
      clientIP:      fraud.clientIP,
      priceTamperAttempt: priceMismatches.length > 0,
      priceTamperDetails: priceMismatches.length > 0 ? JSON.stringify(priceMismatches) : '',
      xpDiscountTampered: xpDiscountTampered,
      xpDiscountVerified: verifiedXpDiscount,
      createdAt:     new Date().toISOString(),
      updatedAt:     new Date().toISOString(),
      source:        items.length > 1 ? 'cart' : 'single',
    }).catch(e => console.warn('[create-order] Firebase pre-save failed:', e.message));

    // ── إنشاء PayPal Order ──
    const token = await getAccessToken();

    const ppItems = items.map(i => {
      const qty       = Math.max(1, Number(i.quantity||1));
      const rawUSD    = Number(i.priceUSD||0);
      const unitUSD   = Math.max(0.01, +(rawUSD * (1 - totalDiscount/100)).toFixed(2));
      const unitInCur = usdToCurrency(unitUSD, cur);
      const displayName = String(i.name || 'Nextor Digital Product').replace(/[^\u0000-~\u0600-\u06FF\s]/g,'').substring(0,127).trim() || 'Digital Product';
      return {
        name:        displayName,
        description: String(i.desc || 'Nextor Store — Digital Delivery').substring(0,127),
        unit_amount: { currency_code: cur, value: unitInCur.toFixed(decimalsOf(cur)) },
        quantity:    String(qty),
        category:    'DIGITAL_GOODS',
        sku:         String(i.id || 'NXT').substring(0,127),
      };
    });

    // تصحيح تقريب items
    const ppItemsTotal = ppItems.reduce((s,i) => s + parseFloat(i.unit_amount.value) * parseInt(i.quantity), 0);
    const decimals     = decimalsOf(cur);
    const itemsSubtotal = +ppItemsTotal.toFixed(decimals);
    const feeInPayPal  = includeFees ? +feeAmount.toFixed(decimals) : 0;
    const grandTotal   = +(itemsSubtotal + feeInPayPal).toFixed(decimals);

    const breakdownAmount = {
      currency_code: cur,
      value: itemsSubtotal.toFixed(decimals),
    };

    const orderBody = {
      intent: 'CAPTURE',
      purchase_units: [{
        reference_id: orderId,
        custom_id:    orderId,
        description:  `Nextor Store — ${items.map(i => i.name).join(', ')}`.substring(0,127),
        amount: {
          currency_code: cur,
          value: grandTotal.toFixed(decimals),
          breakdown: {
            item_total: breakdownAmount,
            ...(feeInPayPal > 0 ? { handling: { currency_code: cur, value: feeInPayPal.toFixed(decimals) } } : {}),
          },
        },
        items: ppItems,
      }],
      application_context: {
        brand_name:          'Nextor Store',
        locale:              'ar-BH',
        landing_page:        'BILLING',
        shipping_preference: 'NO_SHIPPING',
        user_action:         'PAY_NOW',
        return_url:  `${SITE_URL}/.netlify/functions/paypal-return?order=${orderId}`,
        cancel_url:  `${SITE_URL}/checkout.html?cancelled=1&order=${orderId}`,
      },
    };

    const res = await fetch(`${PAYPAL_BASE}/v2/checkout/orders`, {
      method: 'POST',
      headers: {
        'Authorization':     `Bearer ${token}`,
        'Content-Type':      'application/json',
        'PayPal-Request-Id': orderId,
        'Prefer':            'return=representation',
      },
      body: JSON.stringify(orderBody),
    });

    const order = await res.json();
    if (!res.ok) {
      console.error('[create-order] PayPal error:', JSON.stringify(order));
      return { statusCode: 502, headers: h, body: JSON.stringify({ error: order.message || 'PayPal create failed', details: order.details }) };
    }

    const approveUrl = order.links?.find(l => l.rel === 'approve')?.href || '';
    console.log(`[create-order] ✅ ${orderId} | ${grandTotal.toFixed(decimals)} ${cur} | fraud:${fraud.score} | status:${orderStatus}`);

    // نحفظ رقم طلب PayPal الحقيقي + المبلغ الفعلي المتوقع بالطلب — لازم لمطابقة
    // الدفعة بـ paypal-capture-order.js (يمنع التقاط paypalOrderId مختلف عن
    // اللي أُنشئ فعلاً لهذا orderId) ولأي تسوية لاحقة (reconciliation).
    // ⚠️ التحقق الأساسي بـ capture-order.js يعتمد أصلاً على reference_id من
    // استجابة PayPal نفسها (لا يعتمد على نجاح هذي الكتابة)، فلو فشلت هذي
    // الكتابة لسبب مؤقت ما نوقف تجربة العميل — لكن نسجّل تحذير واضح بدل
    // فشل صامت تماماً.
    const paypalMetaSaved = await fb.updateOrder(orderId, {
      paypalOrderId:         order.id,
      paypalChargeAmount:    grandTotal,
      paypalChargeCurrency:  cur,
    });
    if (!paypalMetaSaved) {
      console.error(`[create-order] ⚠️ فشل حفظ paypalOrderId/المبلغ المتوقع لطلب ${orderId} — سيعتمد التحقق اللاحق حصراً على reference_id من PayPal.`);
    }

    return {
      statusCode: 200, headers: h,
      body: JSON.stringify({
        id:             order.id,
        status:         order.status,
        approveUrl,
        orderId,
        currency:       cur,
        totalUSD:       finalUSD.toFixed(2),
        totalBHD:       finalBHD.toFixed(3),
        totalInCurrency: grandTotal.toFixed(decimals),
        feeAmount:      feeAmount.toFixed(decimals),
        fraudFlags:     fraud.flags,
        requiresReview: fraud.requiresReview,
      }),
    };

  } catch(e) {
    console.error('[create-order] Fatal:', e.message);
    return { statusCode: 500, headers: h, body: JSON.stringify({ error: e.message }) };
  }
};

exports.handler = withSentry(handleRequest, 'paypal-create-order');
