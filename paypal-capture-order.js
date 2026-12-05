// ═══════════════════════════════════════════════════════════════
// paypal-capture-order.js  v5.0
// POST — يُسجّل الطلب ويُسلّم المنتج فورياً بعد الدفع
//
// 🔒 v5.0: يتحقق الآن إن paypalOrderId المُرسَل من العميل هو فعلاً نفس
// PayPal Order اللي أُنشئ لأجل orderId هذا (وليس أي paypalOrderId آخر
// دفعه العميل لطلب مختلف) — قبل الالتقاط (لو محفوظ) وبعده (من استجابة
// PayPal نفسها عبر reference_id/custom_id، بلا اعتماد على نجاح أي كتابة
// سابقة بقاعدة البيانات)، + يتحقق من مطابقة المبلغ الفعلي المُلتقَط.
// ═══════════════════════════════════════════════════════════════
const fb       = require('./firebase-admin-helper');
const xpEngine = require('./xp-engine');
const email    = require('./email-service');
const iptvEngine = require('./iptv-engine');
const { withSentry } = require('./sentry-init');

const PAYPAL_BASE = process.env.PAYPAL_ENV === 'production'
  ? 'https://api-m.paypal.com'
  : 'https://api-m.sandbox.paypal.com';

// تحويل العملات: المصدر الوحيد currency-helper.js (المعدّل = وحدات العملة لكل 1$:
// عملة→USD قسمة، USD→BHD ضرب). كان حساب paidBHD أدناه يضرب المبلغ المدفوع بـ 0.377
// مهما كانت عملة الدفع، فيُسجَّل مبلغ خاطئ بإيميل التأكيد/الاستجابة لأي دفع غير USD.
const { currencyToUsd, usdToBhd } = require('./currency-helper');
const { getClientIp } = require('./request-helper');

function cors(o) {
  return {
    'Access-Control-Allow-Origin':  fb.safeOrigin(o),
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json; charset=utf-8',
  };
}

async function getToken() {
  const ID  = process.env.PAYPAL_CLIENT_ID     || '';
  const SEC = process.env.PAYPAL_CLIENT_SECRET || '';
  if (!ID || !SEC) throw new Error('Missing PayPal credentials');
  const r = await fetch(`${PAYPAL_BASE}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      'Authorization': 'Basic ' + Buffer.from(`${ID}:${SEC}`).toString('base64'),
      'Content-Type':  'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error_description || 'Auth failed');
  return d.access_token;
}

async function handleRequest(event) {
  const origin = event.headers?.origin || '*';
  const h = cors(origin);
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: h, body: '' };
  if (event.httpMethod !== 'POST')    return { statusCode: 405, headers: h, body: '{}' };

  // ── حد المعدل: أعلى شوي من create-order لأن العميل الشرعي ممكن يعيد المحاولة تلقائياً عدة مرات ──
  const clientIP = getClientIp(event);
  // (فحص أمني 1 أغسطس 2026) fail-open مقصود هنا: عطل الحد لا يجب أن يمنع دفعاً حقيقياً — نفس منطق نص السطر بـ firebase-admin-helper.js
  const rl = await fb.checkRateLimit('paypal-capture-order', clientIP, 20, 60);
  if (!rl.allowed) {
    console.warn(`[capture-order] Rate limit exceeded for IP ${clientIP}`);
    return { statusCode: 429, headers: h, body: JSON.stringify({ error: 'Too many requests, please try again shortly', code: 'RATE_LIMITED' }) };
  }

  let body = {};
  try { body = JSON.parse(event.body || '{}'); }
  catch { return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Bad JSON' }) }; }

  const {
    paypalOrderId, orderId, email, phone,
    productName, amountBHD, currency = 'USD',
  } = body;

  if (!paypalOrderId || !orderId || !email) {
    return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Missing: paypalOrderId, orderId, email' }) };
  }

  // ── تحقق من تكرار المعالجة + قفل تسليم ذري ──
  // claimOrderForDelivery يمنع تسابق طلبين متزامنين (مثلاً نقرة مزدوجة، أو
  // تعارض مع الويب هوك الاحتياطي/وظيفة التسوية الدورية) على نفس الطلب.
  const claim = await fb.claimOrderForDelivery(orderId);

  if (!claim.claimed && claim.reason === 'not_found') {
    console.error(`[capture] 🚨 لا يوجد طلب محفوظ بهذا orderId: ${orderId} — رفض التسليم`);
    return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Order not found — cannot verify items', code: 'ORDER_NOT_FOUND' }) };
  }
  if (!claim.claimed && claim.reason === 'already_processed') {
    console.log(`[capture] Already processed: ${orderId}`);
    return {
      statusCode: 200, headers: h,
      body: JSON.stringify({ success: true, orderId, status: claim.status, alreadyProcessed: true }),
    };
  }
  if (!claim.claimed && claim.reason === 'locked') {
    console.warn(`[capture] ${orderId} قيد المعالجة حالياً بمسار آخر — نطلب من العميل إعادة المحاولة بعد لحظات`);
    return { statusCode: 409, headers: h, body: JSON.stringify({ error: 'Order is being processed, please retry shortly', code: 'ORDER_LOCKED' }) };
  }

  const existing = claim.order;

  // ⚠️ أمان: لا نثق أبداً بـ items القادمة من جسم طلب الـ capture (يقدر أي شخص يرسل
  // منتجات مختلفة عن اللي دُفع فعلاً). نستخدم فقط items المحفوظة بـ Firestore وقت
  // إنشاء الطلب (paypal-create-order.js)، واللي تم التحقق من أسعارها الحقيقية هناك.
  let items = [];
  try { items = JSON.parse(existing.items || '[]'); } catch(e) { items = []; }
  if (!Array.isArray(items) || !items.length) {
    console.error(`[capture] 🚨 الطلب المحفوظ ${orderId} بدون items صالحة — رفض التسليم`);
    return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'No verified items on this order', code: 'NO_VERIFIED_ITEMS' }) };
  }

  // 🔒 التحقق الأول (سريع، قبل أي استدعاء PayPal فعلي): لو orderId هذا عنده
  // paypalOrderId محفوظ مسبقاً وقت الإنشاء، لازم يطابق بالضبط اللي أرسله
  // العميل الآن. هذا يمنع محاولة "التقاط دفعة حقيقية لطلب رخيص + تسليم
  // أكواد طلب غالٍ مختلف" — بدون حتى إضاعة استدعاء PayPal لو الفرق واضح
  // من البداية.
  if (existing.paypalOrderId && existing.paypalOrderId !== paypalOrderId) {
    console.error(`[capture] 🚨 عدم تطابق paypalOrderId! orderId:${orderId} المتوقع:${existing.paypalOrderId} المُرسَل:${paypalOrderId} IP:${clientIP}`);
    return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Order/payment mismatch', code: 'ORDER_PAYMENT_MISMATCH' }) };
  }

  try {
    // ── 1. Capture the PayPal order ──────────────────────────────
    const token = await getToken();
    const capRes = await fetch(`${PAYPAL_BASE}/v2/checkout/orders/${paypalOrderId}/capture`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type':  'application/json',
        'Prefer':        'return=representation',
      },
      body: '{}',
    });
    const capData = await capRes.json();

    if (!capRes.ok || capData.status !== 'COMPLETED') {
      console.error('[capture] PayPal capture failed:', JSON.stringify(capData));
      return {
        statusCode: 502, headers: h,
        body: JSON.stringify({ error: 'PayPal capture failed', details: capData.details }),
      };
    }

    const capture   = capData.purchase_units?.[0]?.payments?.captures?.[0];
    const captureId = capture?.id || '';
    const payerName = [capData.payer?.name?.given_name, capData.payer?.name?.surname].filter(Boolean).join(' ');
    const payerEmail= capData.payer?.email_address || email;
    const paidAmt   = capture?.amount?.value || '';
    const paidCur   = capture?.amount?.currency_code || currency;
    // المبلغ المدفوع بالدينار البحريني: نحوّل من عملة الدفع الفعلية (USD أو غيرها المفعّلة)
    let paidBHD;
    try {
      paidBHD = usdToBhd(currencyToUsd(parseFloat(paidAmt || 0), paidCur));
    } catch (_) {
      // عملة بلا سعر صرف معرَّف: نعتمد القيمة المحفوظة وقت الإنشاء بدل تخمين تحويل خاطئ
      paidBHD = Number(existing && existing.totalBHD) || 0;
    }

    // 🔒 التحقق الجوهري (المصدر الأقوى — لا يعتمد على أي كتابة سابقة بقاعدتنا،
    // فقط على استجابة PayPal الموقّعة نفسها): reference_id/custom_id المُرجَع
    // مع نتيجة الالتقاط لازم يطابق orderId المطلوب تسليمه. لو اختلف، فهذا يعني
    // إن paypalOrderId المُرسَل يعود لطلب آخر فعلاً — الدفعة حقيقية لكنها ليست
    // لهذا الطلب، فنرفض التسليم هنا تماماً (الطلب الحقيقي المرتبط بهذي الدفعة
    // سيُسلَّم من مساره الصحيح عبر paypal-webhook.js الذي يعتمد custom_id
    // القادم من PayPal مباشرة، لا من مدخلات العميل).
    const capturedRef = capData.purchase_units?.[0]?.reference_id
      || capData.purchase_units?.[0]?.custom_id
      || capture?.custom_id || '';
    if (capturedRef && capturedRef !== orderId) {
      console.error(`[capture] 🚨🚨 محاولة تلاعب مؤكدة! دُفعة حقيقية (captureId:${captureId}) لطلب ${capturedRef} استُخدمت لمحاولة تسليم طلب مختلف ${orderId}. IP:${clientIP}`);
      return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Order/payment mismatch', code: 'ORDER_PAYMENT_MISMATCH' }) };
    }

    // 🔒 تحقق إضافي دفاعي: مطابقة المبلغ الفعلي المُلتقَط مع المبلغ المتوقع
    // لهذا الطلب (لو محفوظ وقت الإنشاء) — يكشف أي حالة غير متوقعة حتى لو
    // مرّ التحقق أعلاه بطريقة ما.
    if (existing.paypalChargeAmount != null) {
      const expected = parseFloat(existing.paypalChargeAmount);
      const got      = parseFloat(paidAmt || 0);
      const expCur   = existing.paypalChargeCurrency || paidCur;
      if (expCur !== paidCur || !isFinite(got) || Math.abs(got - expected) > 0.02) {
        console.error(`[capture] 🚨 المبلغ المُلتقَط لا يطابق المتوقع! orderId:${orderId} متوقع:${expected} ${expCur} مُلتقَط:${paidAmt} ${paidCur} captureId:${captureId}`);
        return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Captured amount mismatch', code: 'AMOUNT_MISMATCH' }) };
      }
    }

    // ── 2. فحص حالة الاحتيال المحفوظة (من نفس الطلب المُتحقَّق منه أعلاه) ──
    const fraudScore   = parseInt(existing.fraudScore || 0);
    const requiresReview = fraudScore >= 50 || existing.status === 'review';

    // ── 3. تسليم فوري إذا لا يوجد احتيال ─────────────────────
    let deliveredCodes = [];
    let deliveryStatus = requiresReview ? 'review' : 'paid';

    let iptvActivated = false;
    if (!requiresReview && items.length > 0) {
      try {
        const productIds = [...new Set(items.map(i => i.id).filter(Boolean))];
        for (const pid of productIds) {
          const qty = items.filter(i => i.id === pid).reduce((s,i) => s + (Number(i.quantity)||1), 0);

          // 📺 منتجات IPTV مو أكواد — تفعيل اشتراك حقيقي بـ Firestore
          // (كان هذا المسار بالكامل عبر localStorage فقط قبل هذا التعديل،
          // وأصلاً كان الدفع نفسه يُرفض بـ "Unknown product" قبل ما نضيف
          // خطط IPTV لكتالوج الأسعار — انظر iptv-engine.js للتفاصيل).
          if (iptvEngine.isIptvProduct(pid)) {
            const sub = await iptvEngine.createOrRenewSubscriptionFromOrder({ orderId, email: payerEmail, productId: pid });
            if (sub) iptvActivated = true;
            continue;
          }

          const codes = await fb.claimCodesAtomic(pid, qty, orderId, payerEmail);
          if (codes.length >= qty) {
            deliveredCodes.push(...codes.map(c => c.code));
          } else if (codes.length > 0) {
            // حجزنا جزء بس مو كامل الكمية (مخزون غير كافٍ) — نسجّل تحذير للمتابعة اليدوية
            console.warn(`[capture] Partial stock for ${pid}: claimed ${codes.length}/${qty}`);
            deliveredCodes.push(...codes.map(c => c.code));
          }
        }
        if (deliveredCodes.length > 0 || iptvActivated) deliveryStatus = 'delivered';
      } catch(delivErr) {
        console.warn('[capture] Code delivery error:', delivErr.message);
        // لا نعيد error — الدفع نجح، التسليم يدوي
      }
    }

    // ── 4. حفظ الطلب في Firebase ────────────────────────────────
    await fb.updateOrder(orderId, {
      status:       deliveryStatus,
      captureId,
      paypalOrderId,
      payerName,
      payerEmail,
      amountPaid:   paidAmt,
      currency:     paidCur,
      amountBHD:    String(paidBHD),
      product:      productName || items.map(i=>i.name).join(', ') || '',
      items:        JSON.stringify(items),
      paidAt:       new Date().toISOString(),
      deliveredAt:  deliveredCodes.length > 0 ? new Date().toISOString() : '',
      codes:        deliveredCodes.join(','),
      codesCount:   deliveredCodes.length,
      fraudScore,
      requiresReview,
      updatedAt:    new Date().toISOString(),
    });

    console.log(`[capture] ✅ ${orderId} | ${paidAmt} ${paidCur} | codes:${deliveredCodes.length} | status:${deliveryStatus}`);

    // ── 4.5. منح XP للمشتري — موثوق وعابر لطريقة تسجيل الدخول ──
    // ⚠️ هذي هي النقطة الوحيدة الموثوقة لمنح XP المشتريات: نستخدم المبلغ
    // الحقيقي المؤكَّد من PayPal نفسه (paidAmt بعملة USD تقريبية) والإيميل
    // المؤكَّد من الدفع (payerEmail)، عبر Admin SDK — يشتغل حتى لو المشتري
    // مسجّل دخول بكلمة سر (بدون جلسة Firebase Auth حقيقية) لأن هذا المسار
    // سيرفري بالكامل ولا يعتمد على صلاحيات المتصفح إطلاقاً. لا نوقف الدفع
    // أو التسليم أبداً بسبب أي خطأ هنا (XP ميزة إضافية، مو جزء من الدفع).
    if (!requiresReview) {
      try {
        // نفضّل السعر الحقيقي المخزّن وقت الإنشاء (totalUSD) لو متوفر — أدق من
        // إعادة الاشتقاق من عملة الدفع، ويتوحّد مع باقي مسارات التسليم.
        let amountUSD = Number(existing.totalUSD);
        if (!(amountUSD > 0)) {
          try { amountUSD = currencyToUsd(parseFloat(paidAmt || 0), paidCur); }
          catch (_) { amountUSD = 0; }
        }
        const xpResult = await xpEngine.awardPurchaseXPForOrder(fb, orderId, payerEmail, amountUSD);
        if (xpResult) console.log(`[capture] 🎮 XP awarded: +${xpResult.earnedXP} (total ${xpResult.totalXP}) to ${payerEmail}`);
      } catch (xpErr) {
        console.warn('[capture] XP award failed (non-blocking):', xpErr.message);
      }
    }

    // ── 4.6. زيادة عداد استخدام الكوبون — فقط بعد تأكيد الدفع فعلياً ──
    // ⚠️ نزيد العداد هنا (مو وقت إنشاء الطلب بـ paypal-create-order.js) حتى لا
    // تُستهلك محاولات دفع ملغاة/مهجورة من رصيد الكود. غير حاجب — فشل هذا لا
    // يوقف تسليم المنتج أبداً (نفس فلسفة منح XP أعلاه).
    if (!requiresReview && existing.couponCode) {
      try {
        await fb.incrementCouponUsage(existing.couponCode, payerEmail);
      } catch (cpnErr) {
        console.warn('[capture] Coupon usage increment failed (non-blocking):', cpnErr.message);
      }
    }

    // ── 5. إرسال إيميل التأكيد (النظام الموحّد — نفس القالب المستخدم بكل مسارات التسليم) ──
    email.sendCodesDeliveredEmail({
      to: payerEmail, orderId,
      product: productName || items.map(i=>i.name).join(', '),
      amountBHD: paidBHD,
      codes: deliveredCodes, status: deliveryStatus,
    }).catch(e => console.warn('[capture] Email error:', e.message));

    return {
      statusCode: 200, headers: h,
      body: JSON.stringify({
        success:     true,
        orderId,
        captureId,
        status:      deliveryStatus,
        codes:       deliveredCodes,
        codesCount:  deliveredCodes.length,
        requiresReview,
        payerName,
        amountBHD:   String(paidBHD),
        currency:    paidCur,
      }),
    };

  } catch(e) {
    console.error('[capture] Fatal:', e.message);
    return { statusCode: 500, headers: h, body: JSON.stringify({ error: e.message }) };
  }
};

exports.handler = withSentry(handleRequest, 'paypal-capture-order');
