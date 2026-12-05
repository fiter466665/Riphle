// Netlify Function: AI proxy — Groq (مجاني وسريع جداً)
// احصل على مفتاح مجاني من: console.groq.com
// متغير البيئة: GROQ_API_KEY
//
// ═══════════════════════════════════════════════════════════════
// 🤖 AI Agent Layer — تحويل الشات من "يجاوب بس" إلى "ينفّذ أفعال فعلية"
// ───────────────────────────────────────────────────────────────
// نستخدم tool calling (نفس معيار OpenAI، وGroq/llama-3.3-70b يدعمه فعلياً).
// كل أداة (tool) إما:
//   1) "أداة خادم" (SERVER_TOOL_NAMES) — تُنفَّذ هنا مباشرة (قراءة فقط،
//      آمنة 100%: تتبع طلب، اقتراح منتجات) ثم نطلب من الموديل صياغة رد
//      نهائي بناءً على النتيجة.
//   2) "أداة عميل" (CLIENT_TOOL_NAMES) — تغيّر حالة السلة/المفضلة، فما
//      ننفذها هنا أبداً. نرجّعها للواجهة الأمامية كـ "actions" تحتاج
//      تأكيد صريح من المستخدم قبل التنفيذ (زر تأكيد بالشات) — حماية من
//      أي تعديل غير مقصود على السلة أو الطلب.
// ═══════════════════════════════════════════════════════════════

const fb = require('./firebase-admin-helper');
const { getClientIp, isValidOrderId } = require('./request-helper');
const { findFaqAnswer } = require('./faq-knowledge');

const { withSentry } = require('./sentry-init');

// حالات الطلب المعروضة للعميل — نسخة مختصرة مطابقة لـ track-order.js
const STATUS_MAP = {
  pending: 'قيد المعالجة', processing: 'جارٍ التجهيز', paid: 'تم تأكيد الدفع',
  review: 'قيد المراجعة', delivered: 'تم التسليم ✅', completed: 'تم التسليم ✅',
  paid_no_codes: 'تم الدفع — التسليم قيد المتابعة', refunded: 'تم الاسترداد',
  partial_refund: 'تم استرداد جزئي', cancelled: 'ملغى', abandoned: 'منتهي الصلاحية',
  subscription_active: 'اشتراك نشط', subscription_cancelled: 'اشتراك ملغى',
  subscription_suspended: 'اشتراك موقوف', subscription_payment_failed: 'فشل تجديد الاشتراك',
};

// ── تعريف الأدوات المتاحة للموديل (OpenAI-compatible function schema) ──
const TOOLS = [
  {
    type: 'function',
    function: {
      name: 'add_to_cart',
      description: 'يضيف منتجاً لسلة مشتريات العميل. استخدمها فقط عندما يطلب العميل صراحة إضافة منتج محدد من القائمة.',
      parameters: {
        type: 'object',
        properties: {
          product_id: { type: 'string', description: 'قيمة id للمنتج كما تظهر بالضبط في قائمة المنتجات المتاحة' },
          qty: { type: 'integer', description: 'الكمية، افتراضياً 1' },
        },
        required: ['product_id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'remove_from_cart',
      description: 'يحذف منتجاً موجوداً بالفعل بسلة العميل الحالية.',
      parameters: {
        type: 'object',
        properties: { product_id: { type: 'string' } },
        required: ['product_id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'change_quantity',
      description: 'يزيد أو ينقص كمية منتج موجود بالسلة.',
      parameters: {
        type: 'object',
        properties: {
          product_id: { type: 'string' },
          delta: { type: 'integer', description: 'موجب للزيادة، سالب للنقصان (مثال: 1 أو -1)' },
        },
        required: ['product_id', 'delta'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'add_to_wishlist',
      description: 'يضيف منتجاً لقائمة المفضلة عند العميل.',
      parameters: {
        type: 'object',
        properties: { product_id: { type: 'string' } },
        required: ['product_id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'apply_coupon',
      description: 'يطبّق كود خصم على طلب العميل. لو العميل بصفحة الدفع يتطبق فوراً، ولو ما زال يتصفح يُحفظ ويتطبق تلقائياً عند وصوله للدفع.',
      parameters: {
        type: 'object',
        properties: { code: { type: 'string', description: 'كود الخصم كما ذكره العميل' } },
        required: ['code'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'go_to_checkout',
      description: 'ينقل العميل لصفحة إتمام الدفع بمحتوى سلته الحالية. استخدمها فقط لو طلب العميل إتمام الطلب أو الدفع صراحة.',
      parameters: { type: 'object', properties: {} },
    },
  },
  {
    type: 'function',
    function: {
      name: 'track_order',
      description: 'يتحقق من حالة طلب سابق باستخدام رقم الطلب.',
      parameters: {
        type: 'object',
        properties: { order_id: { type: 'string', description: 'رقم الطلب كما ذكره العميل، مثال NXT-xxxx أو BNF-xxxx' } },
        required: ['order_id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'recommend_products',
      description: 'يقترح منتجات من القائمة المتاحة تناسب فئة أو رغبة ذكرها العميل (ألعاب، أفلام، موسيقى، أدوات ذكاء اصطناعي، IPTV...)، مع إمكانية تحديد سقف سعر بالدينار البحريني لو العميل ذكر ميزانية.',
      parameters: {
        type: 'object',
        properties: {
          category: { type: 'string', description: 'الفئة أو الكلمة المفتاحية المطلوبة' },
          max_price_bhd: { type: 'number', description: 'أعلى سعر بالدينار البحريني يقبله العميل (اختياري، فقط لو ذكر ميزانية محددة)' },
        },
        required: ['category'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'compare_products',
      description: 'يقارن بين منتجين محددين (السعر والوصف) عشان يساعد العميل يختار الأنسب له.',
      parameters: {
        type: 'object',
        properties: {
          product_id_1: { type: 'string', description: 'id المنتج الأول' },
          product_id_2: { type: 'string', description: 'id المنتج الثاني' },
        },
        required: ['product_id_1', 'product_id_2'],
      },
    },
  },
];

// أدوات تُنفَّذ هنا مباشرة (قراءة فقط، بدون أي تأثير على بيانات العميل)
const SERVER_TOOL_NAMES = new Set(['track_order', 'recommend_products', 'compare_products']);
// أدوات تُرجَّع كـ "إجراء يحتاج تأكيد" للواجهة الأمامية فقط
const CLIENT_TOOL_NAMES = new Set(['add_to_cart', 'remove_from_cart', 'change_quantity', 'add_to_wishlist', 'go_to_checkout', 'apply_coupon']);

function safeParseArgs(raw) {
  try { return JSON.parse(raw || '{}'); } catch (e) { return {}; }
}

function findProduct(products, productId) {
  const pid = String(productId).trim();
  // 1) تطابق تام على id
  const byId = products.find(function (p) { return String(p.id) === pid; });
  if (byId) return byId;
  // 2) fallback: الموديل أحياناً يرجّع اسم المنتج بدل id رغم التعليمات —
  // نطابق بالاسم عشان نص التأكيد يطلع صحيح من أول مرة (نفس منطق الفرونت اند)
  const pidLower = pid.toLowerCase();
  const byName = products.find(function (p) {
    return (p.name && p.name.trim().toLowerCase() === pidLower) ||
           (p.nameEn && p.nameEn.trim().toLowerCase() === pidLower);
  });
  if (byName) return byName;
  return products.find(function (p) {
    return (p.name && (p.name.toLowerCase().includes(pidLower) || pidLower.includes(p.name.toLowerCase()))) ||
           (p.nameEn && (p.nameEn.toLowerCase().includes(pidLower) || pidLower.includes(p.nameEn.toLowerCase())));
  }) || null;
}

// ينفّذ أداة خادم واحدة ويرجع نتيجة نصية مختصرة (تُغذّى للموديل ليصيغ الرد النهائي)
async function runServerTool(name, args, products) {
  if (name === 'track_order') {
    const orderId = String(args.order_id || '').trim();
    if (!orderId) return { error: 'رقم الطلب مفقود' };
    if (!isValidOrderId(orderId)) return { found: false };
    try {
      const order = await fb.getOrder(orderId);
      if (!order) return { found: false };
      return {
        found: true,
        status: STATUS_MAP[order.status] || order.status || 'غير معروف',
        productName: order.productName || '',
        amountBHD: order.amountBHD || order.totalBHD || '',
      };
    } catch (e) {
      return { error: 'تعذّر الوصول لبيانات الطلب حالياً' };
    }
  }

  if (name === 'recommend_products') {
    const cat = String(args.category || '').toLowerCase();
    const maxBHD = args.max_price_bhd != null ? Number(args.max_price_bhd) : null;
    let matches = products.filter(function (p) {
      const hay = [p.name, p.nameEn, p.cat].filter(Boolean).join(' ').toLowerCase();
      const catOk = cat ? hay.includes(cat) : true;
      const priceOk = maxBHD != null ? (Number(p.priceUSD || 0) * 0.377) <= maxBHD : true;
      return catOk && priceOk;
    });
    matches = matches.sort(function (a, b) { return Number(a.priceUSD || 0) - Number(b.priceUSD || 0); }).slice(0, 5);
    return {
      matches: matches.map(function (p) {
        return { id: p.id, name: p.name, priceUSD: p.priceUSD || null, priceBHD: p.priceUSD ? +(p.priceUSD * 0.377).toFixed(3) : null };
      }),
    };
  }

  if (name === 'compare_products') {
    const p1 = findProduct(products, args.product_id_1);
    const p2 = findProduct(products, args.product_id_2);
    if (!p1 || !p2) return { error: 'ما لقيت أحد المنتجين أو الاثنين بالقائمة' };
    const toInfo = function (p) {
      return { id: p.id, name: p.name, priceUSD: p.priceUSD || null, priceBHD: p.priceUSD ? +(p.priceUSD * 0.377).toFixed(3) : null, cat: p.cat || '', desc: p.desc || '' };
    };
    return { product1: toInfo(p1), product2: toInfo(p2) };
  }

  return { error: 'أداة غير معروفة' };
}

// يبني نص تأكيد افتراضي بالعربي لكل أداة عميل (يُستخدم لو الموديل ما رجّع نصاً مرافقاً)
function buildClientActionLabel(name, args, products) {
  const prod = args.product_id ? findProduct(products, args.product_id) : null;
  const prodName = prod ? prod.name : ('منتج #' + args.product_id);
  switch (name) {
    case 'add_to_cart':
      return 'أضيف ' + prodName + (args.qty && args.qty > 1 ? ' (×' + args.qty + ')' : '') + ' للسلة؟';
    case 'remove_from_cart':
      return 'أحذف ' + prodName + ' من السلة؟';
    case 'change_quantity':
      return (args.delta > 0 ? 'أزيد' : 'أنقص') + ' كمية ' + prodName + ' بالسلة؟';
    case 'add_to_wishlist':
      return 'أضيف ' + prodName + ' لمفضلتك؟';
    case 'go_to_checkout':
      return 'أنقلك لصفحة إتمام الدفع بسلتك الحالية؟';
    case 'apply_coupon':
      return 'أطبّق كود الخصم "' + (args.code || '') + '"؟';
    default:
      return 'أنفّذ هذا الإجراء؟';
  }
}

async function handleRequest(event) {
  const origin = (event.headers && (event.headers.origin || event.headers.Origin)) || '*';
  const corsH = {
    'Access-Control-Allow-Origin': fb.safeOrigin(origin),
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: corsH, body: '' };
  if (event.httpMethod === 'GET') return { statusCode: 200, headers: corsH, body: JSON.stringify({ status: 'ok', message: 'AI function is available' }) };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers: corsH, body: JSON.stringify({ error: 'Method not allowed' }) };

  // ⚠️ كانت هذي النقطة مفتوحة بالكامل بدون أي حد — أي شخص يقدر يستدعيها آلاف
  // المرات بالدقيقة ويستنزف حصة Groq المجانية/المدفوعة ويوقف الخدمة عن
  // العملاء الحقيقيين. حد معتدل هنا (20 رسالة كل 5 دقائق لكل IP).
  const clientIP = getClientIp(event);
  const rl = await fb.checkRateLimit('ai-chat', clientIP, 20, 300, { failClosed: true });
  if (!rl.allowed) {
    return { statusCode: 200, headers: corsH, body: JSON.stringify({ answer: 'وصلت للحد الأقصى من الرسائل مؤقتاً، جرّب بعد لحظات 🙏', model: 'rate_limited' }) };
  }

  const GROQ_KEY = process.env.GROQ_API_KEY;

  let payload;
  try { payload = JSON.parse(event.body || '{}'); } catch (e) {
    return { statusCode: 400, headers: corsH, body: JSON.stringify({ error: 'Invalid JSON' }) };
  }

  const message = String(payload.message || '').trim();
  if (!message) return { statusCode: 400, headers: corsH, body: JSON.stringify({ error: 'Missing message' }) };

  // 💡 تحقق أولاً من الأسئلة الشائعة قبل أي شي ثاني — لو تطابق سؤال شائع
  // معروف (معلومات عامة، مو طلب تنفيذ فعل)، نرد فوراً ومجاناً بدون أي
  // استدعاء LLM أو أدوات. طلبات الأفعال ("ضيف نتفلكس للسلة") لا تطابق
  // كلمات الأسئلة الشائعة فتكمل مباشرة لمسار الأدوات بالأسفل.
  const faqMatch = findFaqAnswer(message);
  if (faqMatch) {
    return { statusCode: 200, headers: corsH, body: JSON.stringify({ answer: faqMatch.a, model: 'faq' }) };
  }

  if (!GROQ_KEY) {
    return {
      statusCode: 200,
      headers: corsH,
      body: JSON.stringify({ answer: 'مرحباً! أنا مساعد نكستور. كيف أقدر أساعدك؟ 😊', model: 'fallback' }),
    };
  }

  // بناء قائمة المنتجات (نحتفظ بـ id هنا عشان الأدوات تقدر تشير لمنتج محدد)
  const context = payload.context || {};
  const products = Array.isArray(context.products) ? context.products.slice(0, 40) : [];
  const productList = products.map(function (p) {
    var price = p.priceUSD ? ((p.priceUSD * 0.377).toFixed(3) + ' د.ب') : '';
    return ['id:' + p.id, p.name, price ? 'السعر: ' + price : '', p.cat ? 'القسم: ' + p.cat : '', p.desc ? 'الوصف: ' + p.desc : ''].filter(Boolean).join(' | ');
  }).filter(Boolean).join('\n');

  // سياق العميل الشخصي (اختياري) — يساعد على ردود أكثر تخصيصاً وذكاءً
  const customer = context.customer || {};
  const customerLines = [
    (customer.recentlyViewed && customer.recentlyViewed.length) ? 'شاهد العميل مؤخراً: ' + customer.recentlyViewed.join('، ') : '',
    (customer.cartItems && customer.cartItems.length) ? 'في سلته حالياً: ' + customer.cartItems.join('، ') : '',
    (customer.wishlist && customer.wishlist.length) ? 'في مفضلته: ' + customer.wishlist.join('، ') : '',
    (customer.xpProfile) ? 'مستوى العميل: ' + (customer.xpProfile.level || 1) + ' | نقاط XP: ' + (customer.xpProfile.xp || 0) + ' | عدد مشترياته السابقة: ' + (customer.xpProfile.purchaseCount || 0) : '',
  ].filter(Boolean).join('\n');

  // سجل المحادثة
  const history = Array.isArray(payload.history) ? payload.history.slice(-10) : [];
  const baseMessages = [
    {
      role: 'system',
      content: 'أنت مساعد متجر نكستور الرقمي في البحرين. أجب بالعربية دائماً. كن مختصراً وودوداً واستخدم الإيموجي باعتدال. ' +
        'لا تخترع أسعاراً أو أرقام معرّفات (id) غير موجودة بالقائمة المعطاة لك. مزايا المتجر: تسليم فوري، ضمان ذهبي 7 أيام، دفع آمن، دعم 24/7. ' +
        'عندك أدوات (tools) تقدر تستدعيها لتنفيذ أفعال فعلية مثل إضافة منتج للسلة، تطبيق كود خصم، تتبع طلب، مقارنة منتجين، أو اقتراح ضمن ميزانية محددة — استخدمها فقط عندما يطلب العميل فعلاً واضحاً. ' +
        'مهم جداً: عند استدعاء أي أداة فيها product_id، انسخ الرقم الظاهر تماماً بعد "id:" بقائمة المنتجات (مثال: لو رأيت "id:2 | PS5 - GTA V"، مرّر product_id="2")، ولا تمرّر اسم المنتج نصاً أبداً. ' +
        'لو عندك معلومات عن مستوى العميل أو مشترياته السابقة استخدمها بذكاء لتخصيص نبرتك وتوصياتك (مثلاً رحّب بعميل متكرر أو اقترح له باقة أكبر)، لكن لا تذكر أرقام XP الخام حرفياً للعميل. ' +
        'لا تستدعِ أكثر من أداة واحدة إلا لو الطلب يحتاج فعلاً أكثر من خطوة.',
    },
  ];

  history.forEach(function (h) {
    if (h && h.content) {
      baseMessages.push({ role: h.role === 'assistant' ? 'assistant' : 'user', content: String(h.content) });
    }
  });

  baseMessages.push({
    role: 'user',
    content: 'المنتجات المتاحة (id | الاسم | السعر | القسم):\n' + (productList || '—') +
      (customerLines ? '\n\nمعلومات عن هذا العميل تحديداً (استخدمها لتخصيص الرد إن كانت مفيدة، ولا تذكرها حرفياً):\n' + customerLines : '') +
      '\n\nسؤال العميل: ' + message,
  });

  const ctrl = new AbortController();
  const timer = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 15000);

  async function callGroq(messages, withTools) {
    const body = {
      model: 'llama-3.3-70b-versatile',
      messages: messages,
      max_tokens: 500,
      temperature: 0.5,
    };
    if (withTools) { body.tools = TOOLS; body.tool_choice = 'auto'; }
    const resp = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + GROQ_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    return resp;
  }

  try {
    let resp;
    try {
      resp = await callGroq(baseMessages, true);
      if (!resp.ok && resp.status >= 500) throw new Error('Groq 5xx: ' + resp.status);
    } catch (firstErr) {
      resp = await callGroq(baseMessages, true); // محاولة ثانية عند خطأ شبكة/خادم مؤقت
    }

    const data = await resp.json().catch(function () { return {}; });

    if (!resp.ok) {
      var errMsg = (data && data.error && data.error.message) ? data.error.message : ('Groq HTTP ' + resp.status);
      return {
        statusCode: 200,
        headers: corsH,
        body: JSON.stringify({ answer: 'عذراً، واجهت مشكلة مؤقتة. كيف أقدر أساعدك؟\n(' + errMsg + ')', model: 'error' }),
      };
    }

    const msg = (data.choices && data.choices[0] && data.choices[0].message) || {};
    const toolCalls = Array.isArray(msg.tool_calls) ? msg.tool_calls : [];

    // ── لا استدعاءات أدوات — رد نصي عادي (نفس السلوك القديم) ──
    if (!toolCalls.length) {
      var answer = String(msg.content || '').trim();
      if (!answer) return { statusCode: 200, headers: corsH, body: JSON.stringify({ answer: 'حدث خطأ، حاول مجدداً.', model: 'error' }) };
      return { statusCode: 200, headers: corsH, body: JSON.stringify({ answer: answer, model: 'llama-3.3-70b' }) };
    }

    const clientCalls = toolCalls.filter(function (tc) { return CLIENT_TOOL_NAMES.has(tc.function && tc.function.name); });
    const serverCalls = toolCalls.filter(function (tc) { return SERVER_TOOL_NAMES.has(tc.function && tc.function.name); });

    // ── فيه أفعال تحتاج تأكيد من المستخدم (سلة/مفضلة/دفع) ──
    // نبني actions ونص تأكيد، وما ننفّذ أي شي هنا إطلاقاً.
    if (clientCalls.length) {
      const actions = clientCalls.map(function (tc) {
        const name = tc.function.name;
        const args = safeParseArgs(tc.function.arguments);
        return {
          type: name,
          productId: args.product_id || null,
          qty: args.qty || 1,
          delta: args.delta || 0,
          code: args.code || null,
          label: buildClientActionLabel(name, args, products),
        };
      });
      const answerText = String(msg.content || '').trim() || actions.map(function (a) { return a.label; }).join(' و');
      return { statusCode: 200, headers: corsH, body: JSON.stringify({ answer: answerText, model: 'agent', actions: actions }) };
    }

    // ── أدوات خادم فقط (قراءة) — ننفذها ونطلب من الموديل صياغة رد نهائي ──
    const toolResultMsgs = [];
    for (const tc of serverCalls) {
      const args = safeParseArgs(tc.function.arguments);
      const result = await runServerTool(tc.function.name, args, products);
      toolResultMsgs.push({ role: 'tool', tool_call_id: tc.id, content: JSON.stringify(result) });
    }

    const followupMessages = baseMessages.concat([
      { role: 'assistant', content: msg.content || null, tool_calls: toolCalls },
    ], toolResultMsgs);

    const followupResp = await callGroq(followupMessages, false);
    const followupData = await followupResp.json().catch(function () { return {}; });
    const finalAnswer = (followupResp.ok && followupData.choices && followupData.choices[0] && followupData.choices[0].message && followupData.choices[0].message.content) ?
      followupData.choices[0].message.content.trim() : 'تم! هل تحتاج شي ثاني؟ 😊';

    return { statusCode: 200, headers: corsH, body: JSON.stringify({ answer: finalAnswer, model: 'llama-3.3-70b-agent' }) };

  } catch (e) {
    return { statusCode: 200, headers: corsH, body: JSON.stringify({ answer: 'مرحباً! كيف أقدر أساعدك اليوم؟ 😊', model: 'fallback' }) };
  } finally {
    clearTimeout(timer);
  }
};

exports.handler = withSentry(handleRequest, 'ai');
