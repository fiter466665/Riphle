const crypto = require('crypto');
const { withSentry } = require('./sentry-init');
// ═══════════════════════════════════════════════════════
// instagram-webhook.js — ردود ذكية تلقائية على Instagram DM
// ENV: INSTAGRAM_VERIFY_TOKEN, INSTAGRAM_ACCESS_TOKEN, INSTAGRAM_APP_SECRET, GROQ_API_KEY
//
// 🚨 (فحص أمني 1 أغسطس 2026):
// 1) VERIFY_TOKEN كان له قيمة افتراضية مكتوبة صراحة ('nextor2024') لو
//    المتغير غير مضبوط بالبيئة — أُزيلت، الآن fail-closed بالكامل.
// 2) ما كان فيه أي تحقق من توقيع الطلبات الواردة (X-Hub-Signature-256) —
//    يعني أي شخص بالعالم يقدر يرسل POST مباشر لهذا الرابط يدّعي فيه إنه
//    رسالة Instagram حقيقية بـ sender.id ونص يختارهم هو، والدالة كانت
//    تستدعي Groq (تكلفة/حصة) وترسل رد فعلياً لذاك الـ sender.id عبر حساب
//    المتجر الحقيقي على Instagram — انتحال صفة واستنزاف حصة API. الآن
//    نتحقق من التوقيع بنفس آلية Meta الرسمية (HMAC-SHA256 بالـ App Secret)
//    قبل معالجة أي طلب.
// ═══════════════════════════════════════════════════════

const VERIFY_TOKEN = process.env.INSTAGRAM_VERIFY_TOKEN || '';
const APP_SECRET    = process.env.INSTAGRAM_APP_SECRET || '';
const ACCESS_TOKEN = process.env.INSTAGRAM_ACCESS_TOKEN || '';
const GROQ_KEY     = process.env.GROQ_API_KEY || '';

// يتحقق من توقيع Meta الرسمي (X-Hub-Signature-256: sha256=<hex>) — fail-closed
// لو APP_SECRET غير مضبوط، عشان ما نقبل طلبات مزوّرة بصمت.
function verifySignature(event) {
  if (!APP_SECRET) {
    console.error('[IG webhook] 🚨 INSTAGRAM_APP_SECRET غير مضبوط — رفض كل الطلبات (fail-closed)');
    return false;
  }
  const sig = event.headers?.['x-hub-signature-256'] || event.headers?.['X-Hub-Signature-256'] || '';
  if (!sig.startsWith('sha256=')) return false;
  const expected = 'sha256=' + crypto.createHmac('sha256', APP_SECRET).update(event.body || '', 'utf8').digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  } catch (e) { return false; } // أطوال مختلفة → توقيع غير صالح
}

const SYSTEM = `أنت مساعد متجر نكستور الرقمي في البحرين على إنستقرام.
أجب بالعربية دائماً. كن ودوداً ومختصراً (3-4 جمل).
المتجر يبيع: ألعاب بلايستيشن، ستيم، نتفليكس، سبوتيفاي، ChatGPT، Midjourney وغيرها.
تسليم فوري بعد الدفع. ضمان ذهبي 7 أيام.
الموقع: https://nextorstore.netlify.app
واتساب: 97333507769
الدفع: PayPal أو Benefit Pay.
إذا سأل عن سعر محدد: وجّهه للموقع أو الواتساب. لا تخترع أسعاراً.`;

async function getAIReply(msg) {
  if (!GROQ_KEY) return fallback(msg);
  try {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${GROQ_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: msg }],
        max_tokens: 180, temperature: 0.6
      })
    });
    const d = await r.json();
    return d?.choices?.[0]?.message?.content?.trim() || fallback(msg);
  } catch(e) { return fallback(msg); }
}

function fallback(msg) {
  const m = msg.toLowerCase();
  if (/سعر|بكم|كم|price/.test(m))
    return '💰 للأسعار الحالية زور موقعنا:\nhttps://nextorstore.netlify.app\nأو واتساب: 97333507769 ✅';
  if (/نتفليكس|netflix/.test(m))
    return '🎬 نعم لدينا Netflix! زور موقعنا للسعر أو تواصل معنا:\nواتساب: 97333507769';
  if (/سبوتيفاي|spotify/.test(m))
    return '🎵 Spotify Premium متاح!\nللتفاصيل: https://nextorstore.netlify.app';
  if (/chatgpt|gpt/.test(m))
    return '🤖 ChatGPT Plus وأدوات AI متوفرة!\nhttps://nextorstore.netlify.app';
  if (/ps5|ps4|بلايستيشن|playstation/.test(m))
    return '🎮 ألعاب PS وPS Plus متوفرة!\nتواصل معنا: 97333507769';
  if (/ستيم|steam/.test(m))
    return '🎮 ألعاب Steam متوفرة!\nhttps://nextorstore.netlify.app';
  if (/هلا|مرحب|هاي|hi|hello|السلام/.test(m))
    return '👋 أهلاً في نكستور! كيف أقدر أساعدك؟\n🌐 https://nextorstore.netlify.app\n📱 واتساب: 97333507769';
  if (/vpn/.test(m))
    return '🔒 VPN Premium متاح بأفضل الأسعار!\nاطلب الآن: https://nextorstore.netlify.app';
  if (/واتساب|whatsapp/.test(m))
    return '📱 تواصل معنا على الواتساب:\nhttps://wa.me/97333507769';
  if (/ضمان|رجوع|استرداد/.test(m))
    return '🛡️ ضمان ذهبي 7 أيام على جميع منتجاتنا!\nواتساب: 97333507769';
  if (/دفع|اشتر|شراء/.test(m))
    return '💳 ندعم PayPal و Benefit Pay\nللشراء: https://nextorstore.netlify.app';
  return '😊 شكراً لتواصلك مع نكستور!\n🌐 https://nextorstore.netlify.app\n📱 واتساب: 97333507769';
}

async function sendReply(recipientId, text) {
  if (!ACCESS_TOKEN) return;
  try {
    await fetch(`https://graph.facebook.com/v18.0/me/messages?access_token=${ACCESS_TOKEN}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ recipient: { id: recipientId }, message: { text: text.slice(0, 1000) } })
    });
  } catch(e) { console.error('[IG] Send failed:', e.message); }
}

async function handleRequest(event) {
  const { httpMethod, queryStringParameters: qs, body } = event;

  // Webhook Verification
  if (httpMethod === 'GET') {
    if (!VERIFY_TOKEN) {
      console.error('[IG webhook] 🚨 INSTAGRAM_VERIFY_TOKEN غير مضبوط — رفض التحقق');
      return { statusCode: 403, body: 'Forbidden' };
    }
    if (qs?.['hub.mode'] === 'subscribe' && qs?.['hub.verify_token'] === VERIFY_TOKEN) {
      return { statusCode: 200, body: qs['hub.challenge'] };
    }
    return { statusCode: 403, body: 'Forbidden' };
  }

  // Receive Messages
  if (httpMethod === 'POST') {
    if (!verifySignature(event)) {
      console.error('[IG webhook] 🚨 توقيع غير صالح — طلب مرفوض (قد يكون محاولة انتحال)');
      return { statusCode: 401, body: 'Invalid signature' };
    }
    let payload;
    try { payload = JSON.parse(body || '{}'); } catch { return { statusCode: 400, body: 'Bad JSON' }; }

    for (const entry of (payload.entry || [])) {
      for (const msg of (entry.messaging || [])) {
        if (!msg.message?.text || msg.message?.is_echo) continue;
        const senderId = msg.sender?.id;
        if (!senderId) continue;
        console.log(`[IG] From ${senderId}: ${msg.message.text}`);
        const reply = await getAIReply(msg.message.text);
        await sendReply(senderId, reply);
      }
    }
    return { statusCode: 200, body: 'EVENT_RECEIVED' };
  }

  return { statusCode: 405, body: 'Method Not Allowed' };
};

exports.handler = withSentry(handleRequest, 'instagram-webhook');
